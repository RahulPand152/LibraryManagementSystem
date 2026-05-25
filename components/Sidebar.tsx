/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, BookOpen, Users, ArrowLeftRight, Settings } from "lucide-react";
import { ViewType } from "../types";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  onOpenAddBook: () => void;
  onOpenAddStudent: () => void;
}

export function Sidebar({ 
  currentView, 
  onViewChange, 
  onOpenAddBook, 
  onOpenAddStudent 
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard },
    { id: "books" as ViewType, label: "Books", icon: BookOpen },
    { id: "users" as ViewType, label: "Library Users", icon: Users },
    { id: "circulation" as ViewType, label: "Issue/Return", icon: ArrowLeftRight },
  ];

  return (
    <aside 
      id="side-bar"
      className="h-screen w-64 fixed left-0 top-0 bg-primary-container text-white flex flex-col p-4 border-r border-[#c6c6cd]/20 z-30"
    >
      {/* Brand Header */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center">
          <span className="text-primary-container font-black text-lg select-none">A</span>
        </div>
        <div>
          <h1 className="font-headline-sm font-bold tracking-tight text-white leading-tight">
            Archival LMS
          </h1>
          <p className="text-[10px] uppercase font-bold text-on-primary-container tracking-wider">
            Admin Terminal
          </p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-grow space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm transition-all text-left group cursor-pointer ${
                isActive
                  ? "bg-secondary-container text-[#0d1c2e] font-semibold"
                  : "text-on-primary-container hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon 
                className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                  isActive ? "text-[#0d1c2e]" : "text-on-primary-container group-hover:text-white"
                }`} 
              />
              <span className="font-body-md text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Practical Action Facilitators */}
      <div className="px-2 mb-4 space-y-2">
        <button 
          onClick={onOpenAddBook}
          className="w-full py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer rounded-sm"
        >
          + Quick Catalog Book
        </button>
        <button 
          onClick={onOpenAddStudent}
          className="w-full py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer rounded-sm"
        >
          + Quick Register User
        </button>
      </div>

      {/* Footer Profile */}
      <div className="mt-auto pt-4 border-t border-[#7c839b]/20">
        <div className="flex items-center gap-3 px-2 py-1.5 hover:bg-white/5 rounded-sm transition-all">
          <img 
            alt="Library Admin Profile Headshot" 
            className="w-9 h-9 rounded-full object-cover border border-[#7c839b]/30"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4daJi_xX1nZo8KdR7UtTACdDtJCnXNHVd-tL4jZC-544HrJvltkD9dFSmszKMS_l18bMX3jgfr5hxrhyqd7nw-NseJkV6tatlsp8eWxQj30xTkeA8rBzoL1FQX2hJy0QoYOed-fxHjqg0tiTGQ6F-paEOnPUUT6DrEk45-hyZeg4oyi1hCHRd8pdsRaUTjrn4zS-UHK_AjH45Xvpw90mKk7T60647bJJHt6PyI2Hp5YQhv-tOAqshnuJsqx898TuM1fN5NuqShGU" 
          />
          <div className="overflow-hidden">
            <p className="font-label-lg text-white font-semibold truncate leading-none">
              Admin Profile
            </p>
            <p className="text-[10px] text-on-primary-container truncate mt-1">
              System Overseer
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
