import { PrismaAdapter } from "@auth/prisma-adapter";
import {
  CredentialsSignin,
  type DefaultSession,
  type NextAuthConfig,
} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { type MyWebLogSignInRefusal } from "@/lib/auth/myweblog-sign-in-refusal";
import { hasAdminAccess } from "@/server/auth/admin-access";
import { db } from "@/server/db";
import { MyWebLogApiError } from "@/server/myweblog/client";
import { checkMemberLogin } from "@/server/myweblog/member-login";
import { type Role } from "../../../generated/prisma";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

class MyWebLogSignInRefused extends CredentialsSignin {
  constructor(refusal: MyWebLogSignInRefusal) {
    super();
    this.code = refusal;
  }
}

const myweblogLoginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

/** Signed-in sessions last at most this long; MyWebLog is asked again after. */
const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;

type SignedInMember = {
  id: string;
  name: string | null;
  email: string | null;
  role: Role;
  memberNumber: string | null;
};

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
  providers: [
    Credentials({
      id: "myweblog",
      name: "MyWebLog",
      credentials: {
        username: { label: "Brukernavn i MyWebLog", type: "text" },
        password: { label: "Passord", type: "password" },
      },
      authorize: async (credentials): Promise<SignedInMember> => {
        const myweblogLogin = myweblogLoginSchema.safeParse(credentials);
        if (!myweblogLogin.success) {
          throw new MyWebLogSignInRefused("invalid_login");
        }

        let loginCheck: Awaited<ReturnType<typeof checkMemberLogin>>;
        try {
          loginCheck = await checkMemberLogin(
            myweblogLogin.data.username,
            myweblogLogin.data.password,
          );
        } catch (error) {
          console.error(
            "MyWebLog-innlogging feilet:",
            error instanceof MyWebLogApiError
              ? `${error.message} (request id ${error.requestId ?? "ukjent"})`
              : error,
          );
          throw new MyWebLogSignInRefused("myweblog_unavailable");
        }

        if (loginCheck.outcome === "rateLimited") {
          throw new MyWebLogSignInRefused("rate_limited");
        }
        if (loginCheck.outcome === "invalid") {
          throw new MyWebLogSignInRefused("invalid_login");
        }

        // Only members on the admin list get a user row at all.
        const { member } = loginCheck;
        if (!hasAdminAccess(member.memberNumber)) {
          throw new MyWebLogSignInRefused("no_admin_access");
        }

        const adminUser = await db.user.upsert({
          where: { myweblogUserId: member.myweblogUserId },
          update: {
            name: member.name,
            memberNumber: member.memberNumber,
            role: "ADMIN",
          },
          create: {
            myweblogUserId: member.myweblogUserId,
            name: member.name,
            memberNumber: member.memberNumber,
            role: "ADMIN",
          },
        });

        return {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
          memberNumber: adminUser.memberNumber,
        };
      },
    }),
  ],
  adapter: PrismaAdapter(db),
  pages: { signIn: "/admin/signin" },
  // The Credentials provider only works with JWT sessions (not database sessions).
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        const signedInMember = user as SignedInMember;
        token.id = signedInMember.id;
        token.memberNumber = signedInMember.memberNumber;
      }
      // Derived from the admin list every time, so access follows the list
      // and not the role a token was given when it was issued.
      token.role = hasAdminAccess(token.memberNumber as string | null)
        ? "ADMIN"
        : "USER";
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.id as string,
        role: token.role as Role,
      },
    }),
  },
} satisfies NextAuthConfig;
