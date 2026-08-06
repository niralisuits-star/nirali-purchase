"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { COMPANY } from "@/lib/company";

const links = [
  { href: "/", label: "Home" },
  { href: "/orders/new", label: "New order" },
  { href: "/orders", label: "History" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/orders?archived=1", label: "Archive" },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login" || pathname?.includes("/print")) return null;

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="no-print border-b border-[#e6ddd2] bg-[#fffaf5]/95 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Nirali" className="h-10 w-10 object-contain" />
          <div className="min-w-0">
            <div className="font-semibold text-[#2b2118] truncate">{COMPANY.appName}</div>
            <div className="text-xs text-[#8a7360]">Purchase records</div>
          </div>
        </Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname?.startsWith(link.href.split("?")[0] + "/") ||
                  (link.href.includes("archived") && pathname === "/orders");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 ${
                  active
                    ? "bg-[#2b2118] text-[#fffaf5]"
                    : "text-[#5c4a3a] hover:bg-[#f3e8dc]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            onClick={logout}
            className="ml-2 rounded-md px-3 py-1.5 text-[#8a7360] hover:bg-[#f3e8dc]"
          >
            Lock
          </button>
        </nav>
      </div>
      <nav className="sm:hidden flex gap-1 overflow-x-auto px-4 pb-3 text-sm">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="whitespace-nowrap rounded-md bg-[#f3e8dc] px-3 py-1.5 text-[#5c4a3a]"
          >
            {link.label}
          </Link>
        ))}
        <button
          onClick={logout}
          className="whitespace-nowrap rounded-md px-3 py-1.5 text-[#8a7360]"
        >
          Lock
        </button>
      </nav>
    </header>
  );
}
