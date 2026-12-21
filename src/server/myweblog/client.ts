import { env } from "@/env";

/**
 * Client for the MyWebLog Main API v5 (https://api.myweblog.se/main/v5/).
 *
 * Authentication is OAuth 2.0 client credentials: the API token created on the
 * MyWebLog website (Integrations, API) is the client secret, and its "Client
 * ID" is the client id. They are exchanged for an access token that is valid
 * for about an hour and sent as `Authorization: Bearer <access token>`. The
 * token itself only ever travels to the token endpoint.
 *
 * The site uses two API keys, each with its own access token and its own
 * rate limit:
 * - `clubData` (MY_WEBLOG_CLIENT_ID/SECRET): aircraft, statuses and members.
 * - `memberLogin` (MY_WEBLOG_LOGIN_CLIENT_ID/SECRET): only POST /login-checks,
 *   so failed logins on the admin page never eat into the club data key.
 */
export const MYWEBLOG_API_BASE_URL = "https://api.myweblog.se/main/v5";
const MYWEBLOG_TOKEN_URL = `${MYWEBLOG_API_BASE_URL}/oauth/token`;

/** Renew the access token this long before MyWebLog says it expires. */
const ACCESS_TOKEN_RENEWAL_MARGIN_MS = 60_000;
const REQUEST_TIMEOUT_MS = 15_000;
/** Largest page MyWebLog allows; keeps the number of calls (120/min) low. */
export const MYWEBLOG_MAX_PAGE_SIZE = 500;
const MAX_PAGES_PER_LIST = 20;

export class MyWebLogApiError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number | null,
    readonly myweblogErrorCode: number | null = null,
    readonly requestId: string | null = null,
  ) {
    super(message);
    this.name = "MyWebLogApiError";
  }
}

export type MyWebLogApiKey = "clubData" | "memberLogin";

type MyWebLogClientCredentials = { clientId: string; clientSecret: string };

const API_KEY_ENV_NAMES: Record<MyWebLogApiKey, string> = {
  clubData: "MY_WEBLOG_CLIENT_ID og MY_WEBLOG_CLIENT_SECRET",
  memberLogin: "MY_WEBLOG_LOGIN_CLIENT_ID og MY_WEBLOG_LOGIN_CLIENT_SECRET",
};

function readClientCredentials(
  apiKey: MyWebLogApiKey,
): MyWebLogClientCredentials | null {
  const [clientId, clientSecret] =
    apiKey === "memberLogin"
      ? [env.MY_WEBLOG_LOGIN_CLIENT_ID, env.MY_WEBLOG_LOGIN_CLIENT_SECRET]
      : [env.MY_WEBLOG_CLIENT_ID, env.MY_WEBLOG_CLIENT_SECRET];
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function isMyWebLogConfigured(
  apiKey: MyWebLogApiKey = "clubData",
): boolean {
  return readClientCredentials(apiKey) !== null;
}

type CachedAccessToken = { accessToken: string; renewAfterMs: number };

const accessTokenStore = globalThis as unknown as {
  myweblogAccessTokens?: Partial<Record<MyWebLogApiKey, CachedAccessToken>>;
  myweblogAccessTokenRequests?: Partial<
    Record<MyWebLogApiKey, Promise<CachedAccessToken>>
  >;
};
const cachedAccessTokens = (accessTokenStore.myweblogAccessTokens ??= {});
const pendingAccessTokenRequests =
  (accessTokenStore.myweblogAccessTokenRequests ??= {});

function forgetAccessToken(apiKey: MyWebLogApiKey) {
  cachedAccessTokens[apiKey] = undefined;
}

async function requestAccessToken(
  credentials: MyWebLogClientCredentials,
): Promise<CachedAccessToken> {
  const basicCredentials = Buffer.from(
    `${credentials.clientId}:${credentials.clientSecret}`,
  ).toString("base64");

  const response = await fetch(MYWEBLOG_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicCredentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const tokenReply = (await response.json().catch(() => null)) as {
    access_token?: unknown;
    expires_in?: unknown;
    error?: unknown;
    error_description?: unknown;
  } | null;

  if (!response.ok || typeof tokenReply?.access_token !== "string") {
    // invalid_client means a wrong client id/secret, a deleted token or a
    // blocked IP address. Retrying would only trip MyWebLog's rate limit.
    const oauthError =
      typeof tokenReply?.error === "string" ? tokenReply.error : null;
    const oauthErrorDescription =
      typeof tokenReply?.error_description === "string"
        ? tokenReply.error_description
        : null;
    throw new MyWebLogApiError(
      `Kunne ikke hente tilgangstoken fra MyWebLog (${response.status}${
        oauthError ? ` ${oauthError}` : ""
      })${oauthErrorDescription ? `: ${oauthErrorDescription}` : "."}`,
      response.status,
    );
  }

  const expiresInSeconds =
    typeof tokenReply.expires_in === "number" ? tokenReply.expires_in : 3600;
  return {
    accessToken: tokenReply.access_token,
    renewAfterMs:
      Date.now() + expiresInSeconds * 1000 - ACCESS_TOKEN_RENEWAL_MARGIN_MS,
  };
}

/**
 * A valid access token, fetched only when there is none or it is about to
 * expire. Concurrent callers share one token request.
 */
async function getAccessToken(apiKey: MyWebLogApiKey): Promise<string> {
  const credentials = readClientCredentials(apiKey);
  if (!credentials) {
    throw new MyWebLogApiError(
      `MyWebLog er ikke konfigurert (${API_KEY_ENV_NAMES[apiKey]}).`,
      null,
    );
  }

  const cachedAccessToken = cachedAccessTokens[apiKey];
  if (cachedAccessToken && cachedAccessToken.renewAfterMs > Date.now()) {
    return cachedAccessToken.accessToken;
  }

  pendingAccessTokenRequests[apiKey] ??= requestAccessToken(
    credentials,
  ).finally(() => {
    pendingAccessTokenRequests[apiKey] = undefined;
  });
  const freshAccessToken = await pendingAccessTokenRequests[apiKey];
  cachedAccessTokens[apiKey] = freshAccessToken;
  return freshAccessToken.accessToken;
}

/** Reads a v5 Problem Details error body into a readable message. */
async function toApiError(response: Response): Promise<MyWebLogApiError> {
  const problem = (await response.json().catch(() => null)) as {
    title?: unknown;
    code?: unknown;
    request_id?: unknown;
    errors?: unknown;
  } | null;
  const title = typeof problem?.title === "string" ? problem.title : null;
  const fieldMessages = Array.isArray(problem?.errors)
    ? problem.errors
        .map((fieldError: { field?: unknown; message?: unknown }) =>
          typeof fieldError?.message === "string"
            ? `${typeof fieldError.field === "string" ? `${fieldError.field}: ` : ""}${fieldError.message}`
            : null,
        )
        .filter(Boolean)
    : [];
  const requestId =
    typeof problem?.request_id === "string"
      ? problem.request_id
      : response.headers.get("Request-Id");

  return new MyWebLogApiError(
    [
      `MyWebLog svarte med status ${response.status}`,
      title,
      fieldMessages.length ? fieldMessages.join("; ") : null,
    ]
      .filter(Boolean)
      .join(": "),
    response.status,
    typeof problem?.code === "number" ? problem.code : null,
    requestId,
  );
}

function isExpiredAccessToken(response: Response): boolean {
  return (
    response.status === 401 &&
    (response.headers.get("WWW-Authenticate") ?? "").includes("invalid_token")
  );
}

type MyWebLogRequest = {
  apiKey: MyWebLogApiKey;
  url: string;
  /** Sent as JSON with POST; without it the request is a GET. */
  jsonBody?: unknown;
};

/**
 * A request to the v5 API with a valid access token. An expired access token
 * is renewed and the request retried once. Responses are never put in the
 * Next.js data cache here: the Authorization header changes every hour, and
 * callers that want caching wrap the result themselves.
 */
async function sendToMyWebLog({
  apiKey,
  url,
  jsonBody,
}: MyWebLogRequest): Promise<unknown> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, {
      method: jsonBody === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${await getAccessToken(apiKey)}`,
        Accept: "application/json",
        ...(jsonBody === undefined
          ? {}
          : { "Content-Type": "application/json" }),
      },
      body: jsonBody === undefined ? undefined : JSON.stringify(jsonBody),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (attempt === 0 && isExpiredAccessToken(response)) {
      forgetAccessToken(apiKey);
      continue;
    }
    if (!response.ok) throw await toApiError(response);
    return response.json();
  }
  throw new MyWebLogApiError("MyWebLog godtok ikke tilgangstokenet.", 401);
}

export type MyWebLogQuery = Record<string, string | number | boolean>;

function toResourceUrl(resourcePath: string, query: MyWebLogQuery = {}) {
  const resourceUrl = new URL(`${MYWEBLOG_API_BASE_URL}${resourcePath}`);
  for (const [name, value] of Object.entries(query)) {
    resourceUrl.searchParams.set(name, String(value));
  }
  return resourceUrl.toString();
}

function dataOfReply(reply: unknown, resourcePath: string): unknown {
  if (!reply || typeof reply !== "object" || !("data" in reply)) {
    throw new MyWebLogApiError(
      `Uventet svar fra MyWebLog (${resourcePath} mangler data).`,
      null,
    );
  }
  return reply.data;
}

/** One item, such as GET /organization: the `data` of the reply. */
export async function getMyWebLogItem(
  resourcePath: string,
  query?: MyWebLogQuery,
): Promise<unknown> {
  const reply = await sendToMyWebLog({
    apiKey: "clubData",
    url: toResourceUrl(resourcePath, query),
  });
  return dataOfReply(reply, resourcePath);
}

/** A POST, such as POST /login-checks: the `data` of the reply. */
export async function postToMyWebLog(
  apiKey: MyWebLogApiKey,
  resourcePath: string,
  jsonBody: unknown,
): Promise<unknown> {
  const reply = await sendToMyWebLog({
    apiKey,
    url: toResourceUrl(resourcePath),
    jsonBody,
  });
  return dataOfReply(reply, resourcePath);
}

/**
 * Every item of a list, such as GET /objects, following `links.next` until
 * it is null.
 */
export async function getAllMyWebLogListItems(
  resourcePath: string,
  query: MyWebLogQuery = {},
): Promise<unknown[]> {
  const listItems: unknown[] = [];
  let nextPageUrl: string | null = toResourceUrl(resourcePath, {
    limit: MYWEBLOG_MAX_PAGE_SIZE,
    ...query,
  });

  for (let page = 0; nextPageUrl && page < MAX_PAGES_PER_LIST; page++) {
    // links.next is ready-made by MyWebLog; never follow it off the API host.
    if (!nextPageUrl.startsWith(`${MYWEBLOG_API_BASE_URL}/`)) {
      throw new MyWebLogApiError(
        `Uventet neste side fra MyWebLog: ${nextPageUrl}`,
        null,
      );
    }
    const listPage = (await sendToMyWebLog({
      apiKey: "clubData",
      url: nextPageUrl,
    })) as {
      data?: unknown;
      links?: { next?: unknown };
    } | null;
    if (!Array.isArray(listPage?.data)) {
      throw new MyWebLogApiError(
        `Uventet svar fra MyWebLog (${resourcePath} mangler data).`,
        null,
      );
    }
    listItems.push(...(listPage.data as unknown[]));
    nextPageUrl =
      typeof listPage.links?.next === "string" ? listPage.links.next : null;
  }
  return listItems;
}
