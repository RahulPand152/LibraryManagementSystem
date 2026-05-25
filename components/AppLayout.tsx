"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Bell } from "lucide-react";
import { usePathname } from "next/navigation";
import { LibraryProvider } from "@/context/LibraryContext";
import { AddBookModal } from "./AddBookModal";
import { AddStudentModal } from "./AddStudentModal";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Modals for adding from anywhere (if needed)
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const getPageTitle = () => {
    switch (pathname) {
      case "/": return "Dashboard Overview";
      case "/books": return "Book Management";
      case "/users": return "Library Users";
      case "/circulation": return "Circulation Control";
      default: return "Library Management";
    }
  };

  return (
    <LibraryProvider>
      <div className="flex h-screen bg-background font-sans text-on-background">
        <Sidebar 
          onOpenAddBook={() => setIsAddBookOpen(true)}
          onOpenAddStudent={() => setIsAddStudentOpen(true)}
        />
        
        <main className="flex-1 ml-64 overflow-y-auto flex flex-col relative bg-surface">
          {/* Top Navbar */}
          <header className="sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur-sm border-b border-outline-variant flex items-center justify-between px-8 shrink-0">
            <h1 className="font-headline-sm font-bold text-primary">
              {getPageTitle()}
            </h1>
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
