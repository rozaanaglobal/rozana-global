"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  KeyRound,
  Layers,
  LogOut,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import SimSwapFormBuilder from "./SimSwapFormBuilder";
import JioFormBuilder from "./JioFormBuilder";
import ClientTrackerWorkspace from "./ClientTrackerWorkspace";

type WorkspaceTab = "feature1" | "feature2" | "feature3";

export default function ServicesAdminClient() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("feature1");
  const [loggingOut, setLoggingOut] = useState(false);

  // Credentials modal
  const [credOpen, setCredOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("servicesadmin");
  const [newPassword, setNewPassword] = useState("");
  const [savingCred, setSavingCred] = useState(false);
  const [credMsg, setCredMsg] = useState<string | null>(null);
  const [credError, setCredError] = useState<string | null>(null);
  const credDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const d = credDialogRef.current;
    if (!d) return;
    if (credOpen && !d.open) d.showModal();
    else if (!credOpen && d.open) d.close();
  }, [credOpen]);

  useEffect(() => {
    const d = credDialogRef.current;
    if (!d) return;
    const onClose = () => {
      d.returnValue = "";
      setCredOpen(false);
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredError(null);
    setCredMsg(null);
    setSavingCred(true);
    try {
      const res = await fetch("/api/services/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCredError(data.error || "Failed to update credentials");
        return;
      }
      setCredMsg("Username & password updated.");
      setNewPassword("");
      setTimeout(() => {
        setCredOpen(false);
        setCredMsg(null);
      }, 1200);
    } catch {
      setCredError("Network error updating credentials");
    } finally {
      setSavingCred(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/services/admin/logout", { method: "POST" });
    } finally {
      window.location.href = "/services/admin/login";
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 font-sans pb-16">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Public Services</span>
            </Link>

            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 text-[#7A1C26] shrink-0" />
              <h1 className="text-xs sm:text-base font-bold text-neutral-950 truncate">
                Services Admin
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                Authenticated
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/services"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700"
            >
              <span>Catalog &amp; Bookings</span>
              <ExternalLink className="h-3 w-3 text-neutral-400" />
            </Link>

            <button
              type="button"
              onClick={() => {
                setCredError(null);
                setCredMsg(null);
                setCredOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-neutral-500" />
              <span className="hidden sm:inline">Change Password</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Feature Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide sm:flex-wrap pb-1">
          <button
            type="button"
            onClick={() => setActiveTab("feature1")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "feature1"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>1. SIM Swap Request Form</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feature2")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "feature2"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>2. Jio Change Request Form</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feature3")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "feature3"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>3. Client Data Tracker</span>
          </button>
        </div>

        {activeTab === "feature1" && <SimSwapFormBuilder />}

        {activeTab === "feature2" && <JioFormBuilder />}

        {activeTab === "feature3" && <ClientTrackerWorkspace />}
      </main>

      {/* Change Password Dialog */}
      <dialog
        ref={credDialogRef}
        aria-labelledby="cred-dialog-title"
        className="m-auto w-[92vw] max-w-md rounded-2xl bg-white p-0 text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <h1 id="cred-dialog-title" className="text-base font-bold">
            Update Services Admin Login
          </h1>
          <button
            type="button"
            onClick={() => setCredOpen(false)}
            aria-label="Close modal"
            className="h-8 w-8 rounded-full border border-neutral-200 text-neutral-500 hover:text-neutral-900 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSaveCredentials} className="p-5 space-y-4">
          {credError && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700"
            >
              {credError}
            </div>
          )}
          {credMsg && (
            <div
              role="status"
              className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{credMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="update-cred-user"
              className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
            >
              Username
            </label>
            <input
              id="update-cred-user"
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>

          <div>
            <label
              htmlFor="update-cred-pass"
              className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
            >
              New Password (min 6 characters)
            </label>
            <input
              id="update-cred-pass"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCredOpen(false)}
              className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCred}
              className="px-4 py-2 rounded-xl bg-[#7A1C26] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {savingCred ? "Saving..." : "Save Credentials"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
