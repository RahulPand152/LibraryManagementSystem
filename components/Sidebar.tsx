/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Users, Repeat } from "lucide-react";

interface SidebarProps {
  onOpenAddBook?: () => void;
  onOpenAddStudent?: () => void;
}

export function Sidebar({
  onOpenAddBook,
  onOpenAddStudent
}: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { id: "/", label: "Dashboard", icon: LayoutDashboard },
    { id: "/books", label: "Books", icon: BookOpen },
    { id: "/users", label: "Library Users", icon: Users },
    { id: "/circulation", label: "Issue & Return", icon: Repeat },
  ];

  return (
    <aside
      id="side-bar"
      className="h-screen w-64 fixed left-0 top-0 bg-primary text-on-primary flex flex-col p-4 border-r border-outline-variant/20 z-30"
    >
      {/* Brand Header */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="w-8 h-8 bg-surface rounded flex items-center justify-center">
          <span className="text-primary font-bold text-lg select-none">SVS</span>
        </div>
        <div>
          <h1 className="font-headline-sm font-bold tracking-tight text-on-primary leading-tight">
            SVS School Library
          </h1>
          <p className="text-[10px] uppercase font-bold text-inverse-primary tracking-wider">
            Admin Panel
          </p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-grow space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.id;

          return (
            <Link
              key={item.id}
              href={item.id}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-all text-left group cursor-pointer ${isActive
                ? "bg-secondary-container text-on-secondary-container font-semibold"
                : "text-inverse-primary hover:bg-white/5 hover:text-on-primary"
                }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${isActive ? "text-on-secondary-container" : "text-inverse-primary group-hover:text-on-primary"
                  }`}
              />
              <span className="font-body-md">{item.label}</span>
            </Link>
          );
        })}
      </nav>



      {/* Footer Profile */}
      <div className="mt-auto pt-4 border-t border-outline-variant/20">
        <div className="flex items-center gap-3 px-2 py-1.5 hover:bg-white/5 rounded transition-all cursor-pointer">
          <img
            alt="Library Admin Profile Headshot"
            className="w-9 h-9 rounded-full object-cover border border-outline-variant/30"

          />
          <div className="overflow-hidden">
            <p className="font-label-caps text-on-primary truncate">
              Admin Profile
            </p>
            <p className="font-body-sm text-inverse-primary truncate">
              System Overseer
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
