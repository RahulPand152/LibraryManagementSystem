/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { Student } from "@/types";
import { X, UserPlus } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddStudentModalProps {
  onClose: () => void;
  onSaveStudent: (studentData: Partial<Student>) => void;
}

export function AddStudentModal({
  onClose,
  onSaveStudent,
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
    "English Literature",
  ];

  const handleFormSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !customId || !email) {
      alert("Please ensure all critical fields (*) are accurately populated.");
      return;
    }

    const nameParts = name.trim().split(" ");
    const initials =
      nameParts.length > 1
        ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
        : nameParts[0].slice(0, 2).toUpperCase();

    onSaveStudent({ id: customId, name, email, department, status, initials });
  };

  return (
    <DialogPrimitive.Root
      open={true}
      onOpenChange={(open) => { if (!open) onClose(); }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-inverse-surface/40 backdrop-blur-[2px]" />
        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-surface-container-lowest w-fit rounded border border-outline-variant shadow-2xl overflow-hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-200 font-sans outline-none">

          {/* Header container */}
          <div className="bg-primary px-6 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <UserPlus className="w-5 h-5 text-secondary-container" />
              <h2 className="text-md font-bold text-white tracking-tight">
                Register New Library User
              </h2>
            </div>
            <Button
              type="button"
              onClick={onClose}
              className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto w-auto"
            >
              <X className="w-5 h-5 text-white" />
            </Button>
          </div>

          {/* Form elements body */}
          <form onSubmit={handleFormSave} className="space-y-4 p-6 text-sm">

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                Student Full Name <span className="text-error">*</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. Ramesh Kumar Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  User ID <span className="text-error">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="STU-1087"
                  value={customId}
                  onChange={(e) => setCustomId(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent font-mono"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  Email Address <span className="text-error">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="ramesh@uni.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 p-2.5 rounded h-auto bg-transparent"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  Academic Department
                </label>
                <Select value={department} onValueChange={(v) => setDepartment(v ?? "Computer Science")}>
                  <SelectTrigger className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 rounded h-auto py-2.5 pl-3 pr-3 text-sm font-semibold text-secondary data-[size=default]:h-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {depts.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider">
                  System Access Status
                </label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus((v ?? "Active") as "Active" | "Suspended" | "Graduated")}
                >
                  <SelectTrigger className="w-full border-outline-variant focus-visible:border-primary focus-visible:ring-0 rounded h-auto py-2.5 pl-3 pr-3 text-sm font-semibold text-secondary data-[size=default]:h-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Suspended">Suspended</SelectItem>
                    <SelectItem value="Graduated">Graduated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Footer controls */}
            <div className="bg-surface -mx-6 -mb-6 mt-6 px-6 py-4 flex justify-end gap-3 border-t border-outline-variant select-none">
              <Button
                type="button"
                onClick={onClose}
                className="px-5 py-2 font-semibold text-secondary hover:text-on-surface text-xs transition-colors cursor-pointer bg-transparent border-0 shadow-none h-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary text-white px-8 py-2 rounded text-xs font-bold hover:brightness-110 shadow-sm transition-all cursor-pointer h-auto border-0"
              >
                Register Student User
              </Button>
            </div>

          </form>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
