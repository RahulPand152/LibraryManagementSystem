"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserCircle, Shield, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [email, setEmail] = useState(session?.user?.email || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    if (!oldPassword) {
      setStatus("error");
      setMessage("Current password is required to make changes.");
      return;
    }

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, oldPassword, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setStatus("success");
      setMessage("Profile updated successfully!");
      setOldPassword("");
      setNewPassword("");
      
      // Update NextAuth session data
      if (name !== session?.user?.name || email !== session?.user?.email) {
        await update({ name, email });
      }

    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary">Administrator Profile</h2>
        <p className="text-secondary text-sm">Manage your account settings and credentials.</p>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-secondary-container text-primary rounded-full flex items-center justify-center">
            <UserCircle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{session?.user?.name}</h3>
            <span className="text-xs font-semibold bg-tertiary-container text-on-tertiary-container px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 w-max mt-1">
              <Shield className="w-3 h-3" />
              {(session?.user as any)?.role || "LIBRARIAN"}
            </span>
          </div>
        </div>

        {status === "success" && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-3 bg-tertiary-container/30 text-primary border border-primary/20 rounded-md flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            {message}
          </motion.div>
        )}
        
        {status === "error" && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-3 bg-error-container text-error rounded-md flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="w-4 h-4" />
            {message}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider">Full Name</label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider">Email Address</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
              />
            </div>
          </div>

          <hr className="border-outline-variant my-6" />

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
                Current Password <span className="text-error">*</span>
              </label>
              <Input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Required for changes"
                required
                className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary uppercase tracking-wider">New Password (Optional)</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button 
              type="submit" 
              disabled={status === "loading"}
              className="bg-primary text-white font-bold px-8 py-2.5 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all h-auto border-0 shadow-sm"
            >
              {status === "loading" ? "Saving Changes..." : "Save Profile Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
