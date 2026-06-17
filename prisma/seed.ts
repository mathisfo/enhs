import { PrismaClient } from "../generated/prisma";
import { hashPassword } from "../src/server/auth/password";

/**
 * Bootstraps the first ADMIN user from the ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 * Run with `npm run db:seed` (loads .env via the Prisma CLI). Safe to re-run:
 * it upserts the user and re-applies the password/role each time.
 */
const db = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Administrator";

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL og ADMIN_PASSWORD må være satt i .env for å opprette admin-bruker.",
    );
  }

  const passwordHash = hashPassword(password);

  const user = await db.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash, name },
    create: { email, name, role: "ADMIN", passwordHash },
  });

  console.log(`✔ Admin-bruker klar: ${user.email}`);
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
