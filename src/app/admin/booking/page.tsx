import { type Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { AdminHeader } from "../_components/admin-header";
import { NoAccess } from "../_components/no-access";
import { BookingDashboard } from "./_components/booking-dashboard";

export const metadata: Metadata = {
  title: "Booking – Administrasjon",
};

export default async function AdminBookingPage() {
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
        active="booking"
        title="Booking – Opplevelsesturer"
        userName={session.user.name ?? session.user.email ?? ""}
        maxWidthClass="max-w-7xl"
      />
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <BookingDashboard />
      </div>
    </main>
  );
}
