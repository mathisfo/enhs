import {
  getMyWebLogItem,
  MyWebLogApiError,
  postToMyWebLog,
} from "@/server/myweblog/client";

/** Problem codes from POST /login-checks that mean "wait and try again". */
const LOGIN_RATE_LIMIT_CODES = new Set([
  10012, // too many failed logins for the username
  10013, // too many calls with the token
  10016, // too many failed login checks with the token
]);

export type MyWebLogMember = {
  myweblogUserId: string;
  memberNumber: string | null;
  name: string | null;
};

export type MemberLoginCheck =
  | { outcome: "valid"; member: MyWebLogMember }
  | { outcome: "invalid" }
  | { outcome: "rateLimited" };

type LoginCheckReply = {
  valid?: unknown;
  user?: { id?: unknown; name?: unknown } | null;
};

function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/**
 * The member number of a MyWebLog user. The login check only returns the user
 * id, so it is read from GET /users/{id} with the club data key (Users, read).
 */
async function fetchMemberNumber(
  myweblogUserId: string,
): Promise<string | null> {
  const myweblogUser = (await getMyWebLogItem(`/users/${myweblogUserId}`)) as {
    member_number?: unknown;
  } | null;
  return textOrNull(myweblogUser?.member_number);
}

/**
 * Checks a MyWebLog username and password with POST /login-checks, using the
 * separate login key. Only active members of the club are valid. Network and
 * configuration problems throw MyWebLogApiError.
 */
export async function checkMemberLogin(
  username: string,
  password: string,
): Promise<MemberLoginCheck> {
  let loginCheckReply: LoginCheckReply;
  try {
    loginCheckReply = (await postToMyWebLog("memberLogin", "/login-checks", {
      username,
      password,
    })) as LoginCheckReply;
  } catch (error) {
    if (
      error instanceof MyWebLogApiError &&
      error.httpStatus === 429 &&
      (error.myweblogErrorCode === null ||
        LOGIN_RATE_LIMIT_CODES.has(error.myweblogErrorCode))
    ) {
      return { outcome: "rateLimited" };
    }
    throw error;
  }

  const loggedInUserId = loginCheckReply.user?.id;
  if (loginCheckReply.valid !== true || typeof loggedInUserId !== "number") {
    return { outcome: "invalid" };
  }

  const myweblogUserId = String(loggedInUserId);
  return {
    outcome: "valid",
    member: {
      myweblogUserId,
      memberNumber: await fetchMemberNumber(myweblogUserId),
      name: textOrNull(loginCheckReply.user?.name),
    },
  };
}
