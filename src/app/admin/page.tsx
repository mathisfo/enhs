import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { AdminNews } from "./_components/admin-news";
import { SignOutButton } from "./_components/sign-out-button";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/signin");
  }

  if (session.user.role !== "ADMIN") {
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

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <header className="border-b border-black/10 bg-[#f7f4ee]/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#6f7d72] uppercase">
              Administrasjon
            </p>
            <h1 className="mt-1 text-2xl font-semibold">Nyheter – Seilfly</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-[#4f5a54]">
              {session.user.name ?? session.user.email}
            </span>
            <Link
              href="/seilfly/nyheter"
              className="rounded-full border border-[#13251f]/20 px-4 py-2 font-semibold transition hover:border-[#13251f]/50"
            >
              Se feed
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <AdminNews />
      </div>
    </main>
  );
}
