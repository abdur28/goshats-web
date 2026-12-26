import Link from "next/link";

export const metadata = { title: "Page not found | GoShats" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        We can&apos;t find that page
      </h1>
      <p className="mt-4 max-w-sm text-gray-600 leading-relaxed">
        The link may be old or mistyped. Everything else is still one tap away.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        Go to the home page
      </Link>
    </main>
  );
}
