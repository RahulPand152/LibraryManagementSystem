/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { Student } from "../types";
import { X, UserPlus } from "lucide-react";

interface AddStudentModalProps {
  onClose: () => void;
  onSaveStudent: (studentData: Partial<Student>) => void;
}

export function AddStudentModal({
  onClose,
  onSaveStudent
}: AddStudentModalProps) {
  const [name, setName] = useState("");
  const [customId, setCustomId] = useState(`STU-${Math.floor(1000 + Math.random() * 9000)}`);
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Computer Science");
  const [status, setStatus] = useState<"Active" | "Suspended" | "Graduated">("Active");

  const depts = [
    "Computer Science",
    "Architecture",
    "Biotechnology",
    "Mechanical Eng.",
    "Economics",
    "English Literature"
  ];

  const handleFormSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !customId || !email) {
      alert("Please ensure all critical fields (*) are accurately populated.");
      return;
    }

    // Capture initials
    const nameParts = name.trim().split(" ");
    const initials = nameParts.length > 1 
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : nameParts[0].slice(0, 2).toUpperCase();

    onSaveStudent({
      id: customId,
      name,
      email,
      department,
      status,
      initials
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#001b3c]/40 backdrop-blur-[2px]">
      <div className="bg-white w-full max-w-xl rounded-sm border border-academic-border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 font-sans">
        
        {/* Header container */}
        <div className="bg-academic-navy px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <UserPlus className="w-5 h-5 text-secondary-container" />
            <h2 className="text-md font-bold text-white tracking-tight">
              Register New Library User
            </h2>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Form elements body */}
        <form onSubmit={handleFormSave} className="space-y-4 p-6 text-sm">
          
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
              Student Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Ramesh Kumar Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                User ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="STU-1087"
                value={customId}
                onChange={(e) => setCustomId(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="ramesh@uni.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                Academic Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm font-semibold text-[#545f72]"
              >
                {depts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#545f72] uppercase tracking-wider">
                System Access Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Active" | "Suspended" | "Graduated")}
                className="w-full border border-academic-border focus:border-academic-navy focus:outline-none p-2.5 rounded-sm font-semibold text-[#545f72]"
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>
          </div>

          {/* Footer controls cancel / save */}
          <div className="bg-[#f7f9fb] -mx-6 -mb-6 mt-6 px-6 py-4 flex justify-end gap-3 border-t border-academic-border select-none">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 font-semibold text-[#545f72] hover:text-[#191c1e] text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-academic-navy text-white px-8 py-2 rounded-sm text-xs font-bold hover:brightness-110 shadow-sm transition-all cursor-pointer"
            >
              Register Student User
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
