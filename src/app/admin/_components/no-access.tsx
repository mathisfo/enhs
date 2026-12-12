import Link from "next/link";

import { SignOutButton } from "./sign-out-button";

export function NoAccess() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f4ee] px-5 text-[#19201d]">
      <div className="w-full max-w-md rounded-lg border border-black/10 bg-white/70 p-8 text-center">
        <h1 className="text-2xl font-semibold">Ingen tilgang</h1>
        <p className="mt-3 text-[#4f5a54]">
          Brukeren din har ikke administratortilgang.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <SignOutButton />
          <Link
            href="/"
            className="rounded-full border border-[#13251f]/20 px-5 py-2.5 text-sm font-semibold transition hover:border-[#13251f]/50"
          >
            Til forsiden
          </Link>
        </div>
      </div>
    </main>
  );
}
