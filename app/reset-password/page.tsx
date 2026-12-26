import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ResetPasswordForm from "./reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password | GoShats",
  robots: { index: false, follow: false },
  // The address holds the one-time code, so it is never passed on.
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ oobCode?: string | string[] }>;
}) {
  const { oobCode } = await searchParams;

  return (
    <div className="min-h-screen bg-[#FAFBFC]">
      <header className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 flex items-center h-18">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative w-9 h-9 rounded-full bg-primary flex items-center justify-center overflow-hidden">
              <Image src="/icon.png" alt="" width={28} height={28} className="object-contain" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Go<span className="text-gold">.</span>Shats
            </span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-md px-6 py-12 lg:py-20">
        <ResetPasswordForm code={typeof oobCode === "string" ? oobCode : ""} />
      </main>
    </div>
  );
}
