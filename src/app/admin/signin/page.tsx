"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function AdminSignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setIsPending(false);

    if (res?.error) {
      setError("Feil e-post eller passord.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f4ee] px-5 text-[#19201d]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-semibold tracking-[0.18em] text-[#6f7d72] uppercase transition hover:text-[#19201d]"
        >
          ← Drammen Flyklubb
        </Link>

        <div className="mt-6 rounded-lg border border-black/10 bg-white/70 p-6 sm:p-8">
          <h1 className="text-3xl font-semibold">Admin innlogging</h1>
          <p className="mt-2 text-sm text-[#4f5a54]">
            Logg inn for å publisere nyheter.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              E-post
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-md border border-black/15 bg-white px-4 py-2.5 font-normal outline-none focus:border-[#13251f]"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold">
              Passord
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-md border border-black/15 bg-white px-4 py-2.5 font-normal outline-none focus:border-[#13251f]"
              />
            </label>

            {error && (
              <p className="rounded-md bg-[#c55f3b]/10 px-4 py-2.5 text-sm text-[#9c3f1f]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 rounded-full bg-[#13251f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#273a33] disabled:opacity-60"
            >
              {isPending ? "Logger inn …" : "Logg inn"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
