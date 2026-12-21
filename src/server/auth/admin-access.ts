import { env } from "@/env";

/**
 * MyWebLog member numbers with admin access (news and booking) when
 * MY_WEBLOG_ADMIN_MEMBER_NUMBERS is not set.
 */
const DEFAULT_ADMIN_MEMBER_NUMBERS = ["135290", "132420"];

/** Reads a comma-separated list such as "135290, 132420". */
export function parseMemberNumberList(memberNumberList: string): string[] {
  return memberNumberList
    .split(",")
    .map((memberNumber) => memberNumber.trim())
    .filter(Boolean);
}

function adminMemberNumbers(): string[] {
  const configuredMemberNumbers = env.MY_WEBLOG_ADMIN_MEMBER_NUMBERS;
  return configuredMemberNumbers === undefined
    ? DEFAULT_ADMIN_MEMBER_NUMBERS
    : parseMemberNumberList(configuredMemberNumbers);
}

/**
 * Whether the member with this MyWebLog member number may use /admin. It is
 * checked when signing in and again each time the session is read, so a
 * member taken off the list loses access on the next deploy.
 */
export function hasAdminAccess(
  memberNumber: string | null | undefined,
): boolean {
  const trimmedMemberNumber = memberNumber?.trim();
  return Boolean(
    trimmedMemberNumber && adminMemberNumbers().includes(trimmedMemberNumber),
  );
}
