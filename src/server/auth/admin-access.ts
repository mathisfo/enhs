import { env } from "@/env";

/**
 * MyWebLog member numbers with admin access (news and booking) when
 * MY_WEBLOG_ADMIN_MEMBER_NUMBERS is not set.
 */
const DEFAULT_ADMIN_MEMBER_NUMBERS = ["135290", "132420", "121337"];

/**
 * A member number without the club prefix, so "311-121337" (as written in
 * MyWebLog usernames) and "121337" are the same member.
 */
export function normalizeMemberNumber(memberNumber: string): string {
  return memberNumber.trim().replace(/^\d+-/, "");
}

/** Reads a comma-separated list such as "135290, 132420". */
export function parseMemberNumberList(memberNumberList: string): string[] {
  return memberNumberList.split(",").map(normalizeMemberNumber).filter(Boolean);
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
  const normalized = memberNumber ? normalizeMemberNumber(memberNumber) : "";
  return Boolean(
    normalized &&
    adminMemberNumbers().map(normalizeMemberNumber).includes(normalized),
  );
}
