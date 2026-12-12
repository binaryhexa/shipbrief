"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, GitBranch, Menu, UserCog, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#live-demo", label: "Live Demo" },
  { href: "/#features", label: "How It Works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/p/acme-commerce-revamp", label: "Sample Client Portal" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDashboard = pathname?.startsWith("/dashboard");
  const isSettings = pathname?.startsWith("/settings");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <GitBranch className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-tight text-zinc-950">
            ShipBrief
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-zinc-950 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isDashboard || isSettings ? (
            <Link
              href={isSettings ? "/dashboard" : "/settings"}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              <UserCog className="h-3.5 w-3.5" />
              {isSettings ? "Dashboard" : "Account Settings"}
            </Link>
          ) : (
            <Link
              href="/p/acme-commerce-revamp"
              className="hidden sm:inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              Client View
            </Link>
          )}

          <Link
            href={isDashboard || isSettings ? "/" : "/dashboard"}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-colors",
              isDashboard || isSettings
                ? "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                : "bg-zinc-900 text-white hover:bg-zinc-800"
            )}
          >
            {isDashboard || isSettings ? "← Back to Home" : "Open Dashboard"}
            {!(isDashboard || isSettings) && <ArrowRight className="h-3.5 w-3.5" />}
          </Link>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Developer Dashboard
            </Link>
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Account Settings
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
