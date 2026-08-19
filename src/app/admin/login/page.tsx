"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert, Lock, Mail, Loader2, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      window.location.href = "/admin";
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid credentials or request error.";
      setErrorMsg(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-brown font-sans flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8">
      {/* Back home */}
      <div className="max-w-md mx-auto w-full">
        <Link href="/" className="text-xs font-bold text-brand-brown/60 hover:text-brand-gold transition-colors inline-flex items-center gap-1.5 mb-8">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
        </Link>
      </div>

      <div className="max-w-md mx-auto w-full bg-brand-cream border border-brand-gold/20 rounded-xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-brand-gold/10 border border-brand-gold/30 rounded-full flex items-center justify-center mx-auto text-brand-gold">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight">Admin Portal</h1>
          <p className="text-xs text-brand-brown/65">Rozana Global Secure Access</p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-950/10 border border-red-700/20 text-red-800 text-xs rounded font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-brown/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rozanaglobal.com"
                className="w-full pl-10 pr-4 py-2.5 bg-brand-cream border border-brand-gold/25 rounded-md text-sm focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-brand-brown/70 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-brown/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-brand-cream border border-brand-gold/25 rounded-md text-sm focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand-brown hover:bg-brand-gold text-brand-cream font-bold tracking-wide rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying Access...
              </>
            ) : (
              "Sign In to Console"
            )}
          </button>
        </form>
      </div>

      <div className="text-center text-[10px] text-brand-brown/40">
        &copy; Rozana Global. Secure verification is logged and monitored.
      </div>
    </div>
  );
}
