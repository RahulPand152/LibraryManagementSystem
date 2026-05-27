"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Library, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(process.env.NEXT_PUBLIC_SEED_EMAIL || "");
  const [password, setPassword] = useState(process.env.NEXT_PUBLIC_SEED_PASSWORD || "");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-fit p-8 bg-surface border border-outline-variant rounded-2xl shadow-sm">
      <div className="flex flex-col items-center mb-8 ">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
          <Library className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-on-surface">Welcome Back</h1>
        <p className="text-secondary text-sm mt-1">Sign in to Library Administration</p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3 bg-error-container text-error rounded-md flex items-center gap-2 text-sm font-medium"
        >
          <AlertCircle className="w-4 h-4" />
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondary uppercase tracking-wider">Email Address</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@svslibrary.edu"
            required
            className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-secondary uppercase tracking-wider">Password</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full bg-surface-variant/30 border-outline-variant focus-visible:border-primary"
          />
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary text-white font-bold py-2.5 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all h-auto mt-2"
        >
          {isLoading ? "Authenticating..." : "Sign In"}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-outline-variant text-center">
        <p className="text-xs text-secondary/70">
          Secure Access System • Unauthorized access is prohibited.
        </p>
      </div>
    </div>
  );
}
