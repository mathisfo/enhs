"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/signin" })}
      className="rounded-full bg-[#13251f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#273a33]"
    >
      Logg ut
    </button>
  );
}
