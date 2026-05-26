"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Bell, PanelLeft, PanelRight, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { LibraryProvider } from "@/context/LibraryContext";
import { AddBookModal } from "./AddBookModal";
import { AddStudentModal } from "./AddStudentModal";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Modals for adding from anywhere (if needed)
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const getPageTitle = () => {
    switch (pathname) {
      case "/": return "Dashboard";
      case "/books": return "Books";
      case "/users": return "Library Users";
      case "/circulation": return "Circulation";
      default: return "Dashboard";
    }
  };

  return (
    <LibraryProvider>
      <div className="flex h-screen bg-background font-sans text-on-background">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onOpenAddBook={() => setIsAddBookOpen(true)}
          onOpenAddStudent={() => setIsAddStudentOpen(true)}
        />

        <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} transition-all duration-300 overflow-y-auto flex flex-col relative bg-surface`}>
          {/* Top Navbar */}
          <header className="sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur-sm border-b border-outline-variant flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 rounded transition-colors cursor-pointer"
              >
                {isSidebarCollapsed ? (
                  <PanelRight className="w-5 h-5" />
                ) : (
                  <PanelLeft className="w-5 h-5" />
                )}
              </button>

              <div className="w-px h-5 bg-outline-variant/60"></div>

              <div className="flex items-center gap-2 text-sm">


                <span className="font-semibold text-primary">{getPageTitle()}</span>
              </div>
            </div>

            <button className="p-2 text-secondary hover:text-primary hover:bg-surface-variant/50 rounded-full transition-colors cursor-pointer relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full border border-surface"></span>
            </button>
          </header>

          <div className="p-8 max-w-7xl mx-auto min-h-full w-full">
            {children}
          </div>
        </main>

        {/* Global Modals */}
        {/* {isAddBookOpen && (
          <AddBookModal
            onClose={() => setIsAddBookOpen(false)}
            onSaveBook={() => {}} // Handled in respective pages or context
          />
        )} */}
      </div>
    </LibraryProvider>
  );
}
