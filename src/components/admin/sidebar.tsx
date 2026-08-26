"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Building2, PlusCircle, Users, FileText,
  Image as ImageIcon, MessageSquareQuote, Settings, LogOut,
} from "lucide-react";
import { signOut } from "@/lib/actions/auth";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "All Projects", icon: Building2 },
  { href: "/admin/projects/new", label: "Add New Project", icon: PlusCircle },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-5">
        <p className="font-serif text-lg font-semibold text-brand-800">True Homes</p>
        <p className="text-xs text-slate-400">Admin Panel</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.label + item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-100 p-3">
        {userEmail && <p className="truncate px-2 text-xs text-slate-400">{userEmail}</p>}
        <form action={signOut}>
          <button type="submit" className="mt-1 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
