export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-[calc(100vh-65px)]">
      <div className="border-b border-gray-800 bg-gray-900/50">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6 lg:px-8">
          <span className="text-sm font-semibold text-indigo-400">Admin</span>
          <Link
            href="/admin"
            className="text-sm text-gray-300 transition hover:text-white"
          >
            Dashboard
          </Link>
          <div className="ml-auto text-sm text-gray-400">
            {session.user.email}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
