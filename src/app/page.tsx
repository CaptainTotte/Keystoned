import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100vh-65px)] flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center">
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
          Keystoned
        </h1>
        <p className="mb-8 text-lg text-gray-400 sm:text-xl">
          Organisera och delta i Mythic+ turneringar. Anmäl dig, se lagindelningar
          och följ resultaten live.
        </p>
        <Link
          href="/tournaments"
          className="inline-block rounded-lg bg-indigo-600 px-8 py-3 text-lg font-semibold text-white transition hover:bg-indigo-500"
        >
          Se turneringar
        </Link>
      </div>
    </div>
  );
}
