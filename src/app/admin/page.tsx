import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { AdminHeader } from "./_components/admin-header";
import { AdminNews } from "./_components/admin-news";
import { NoAccess } from "./_components/no-access";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/signin");
  }

  if (session.user.role !== "ADMIN") {
    return <NoAccess />;
  }

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#19201d]">
      <AdminHeader
        active="news"
        title="Nyheter – Seilfly"
        userName={session.user.name ?? session.user.email ?? ""}
        actions={
          <Link
            href="/seilfly/nyheter"
            className="rounded-full border border-[#13251f]/20 px-4 py-2 font-semibold transition hover:border-[#13251f]/50"
          >
            Se feed
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <AdminNews />
      </div>
    </main>
  );
}
