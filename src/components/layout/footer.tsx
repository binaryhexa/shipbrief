import Link from "next/link";
import { GitBranch } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-zinc-800 font-medium">
          <GitBranch className="h-4 w-4 text-indigo-600" />
          <span>ShipBrief</span>
          <span className="text-zinc-400 font-normal">
            — Client portals &amp; scope protection for developers.
          </span>
        </div>

        <div className="flex items-center gap-5 text-xs">
          <Link href="/#live-demo" className="hover:text-zinc-900">
            Live Demo
          </Link>
          <Link href="/#pricing" className="hover:text-zinc-900">
            Pricing
          </Link>
          <Link href="/dashboard" className="hover:text-zinc-900">
            Dashboard
          </Link>
          <Link href="/p/acme-commerce-revamp" className="hover:text-zinc-900">
            Sample Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
