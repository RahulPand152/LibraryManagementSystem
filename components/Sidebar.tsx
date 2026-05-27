/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LayoutDashboard, BookOpen, Users, Repeat, ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenAddBook?: () => void;
  onOpenAddStudent?: () => void;
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  onOpenAddBook,
  onOpenAddStudent
}: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const menuItems = [
    { id: "/", label: "Dashboard", icon: LayoutDashboard },
    { id: "/books", label: "Books", icon: BookOpen },
    { id: "/users", label: "Library Users", icon: Users },
    { id: "/circulation", label: "Issue & Return", icon: Repeat },
  ];

  return (
    <aside
      id="side-bar"
      className={`h-screen ${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 fixed left-0 top-0 bg-primary text-on-primary flex flex-col p-4 border-r border-outline-variant/20 z-30`}
    >



      {/* Brand Header */}
      <div className={`mb-8 flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-2'} transition-all duration-300`}>
        <div className="w-8 h-8 bg-surface rounded flex items-center justify-center shrink-0">
          <span className="text-primary font-bold text-lg select-none">SVS</span>
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden whitespace-nowrap animate-in fade-in duration-300">
            <h1 className="font-headline-sm font-bold tracking-tight text-on-primary leading-tight">
              SVS School Library
            </h1>
            <p className="text-[10px] uppercase font-bold text-inverse-primary tracking-wider">
              Admin Panel
            </p>
          </div>
        )}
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
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-2.5 rounded transition-all text-left group cursor-pointer ${isActive
                ? "bg-secondary-container text-on-secondary-container font-semibold"
                : "text-inverse-primary hover:bg-white/5 hover:text-on-primary"
                }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${isActive ? "text-on-secondary-container" : "text-inverse-primary group-hover:text-on-primary"
                  }`}
              />
              {!isCollapsed && (
                <span className="font-body-md whitespace-nowrap animate-in fade-in duration-300">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile */}
      <Separator className="mt-auto bg-outline-variant/20 mb-4" />
      <div className="space-y-1">
        <Link
          href="/profile"
          className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-2'} py-2 hover:bg-white/5 rounded transition-all cursor-pointer group`}
          title={isCollapsed ? "Admin Profile" : undefined}
        >
          <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 font-bold text-xs uppercase">
            {session?.user?.name?.[0] || 'A'}
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden whitespace-nowrap animate-in fade-in duration-300">
              <p className="font-label-caps text-on-primary truncate group-hover:text-white transition-colors">
                {session?.user?.name || 'Admin Profile'}
              </p>
              <p className="font-body-sm text-inverse-primary truncate">
                {(session?.user as any)?.role || 'System Overseer'}
              </p>
            </div>
          )}
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-2 rounded transition-all text-left group cursor-pointer text-error hover:bg-error/10 border-0 bg-transparent`}
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
          {!isCollapsed && (
            <span className="font-body-md whitespace-nowrap animate-in fade-in duration-300">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
