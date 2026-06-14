import "@/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { I18nProvider } from "@/i18n/i18n-provider";
import { TRPCReactProvider } from "@/trpc/react";

export const metadata: Metadata = {
  title: "Drammen Flyklubb",
  description: "Opplev flygleden hos Drammen Flyklubb på Hokksund flyplass.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nb" className={`${geist.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <I18nProvider>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
