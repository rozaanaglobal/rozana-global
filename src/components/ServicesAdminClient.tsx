"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import SimSwapFormBuilder from "./SimSwapFormBuilder";
import JioFormBuilder from "./JioFormBuilder";
import ClientTrackerWorkspace from "./ClientTrackerWorkspace";

interface ServicesSession {
  authenticated: boolean;
  accountType: "MASTER" | "RETAILER";
  username: string;
  displayName: string;
}

interface RetailerAccount {
  id: string;
  name: string;
  username: string;
  phone: string;
  notes: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

type WorkspaceTab = "feature1" | "feature2" | "feature3";
type AccessModalTab = "retailers" | "master";

const EMPTY_RETAILER_FORM = {
  id: "",
  name: "",
  username: "",
  password: "",
  phone: "",
  notes: "",
  isActive: true,
};

export default function ServicesAdminClient({
  session,
}: {
  session: ServicesSession;
}) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("feature1");
  const [loggingOut, setLoggingOut] = useState(false);

  // Retailers & Credentials Modal (Master Admin only)
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [accessTab, setAccessTab] = useState<AccessModalTab>("retailers");
  const [retailers, setRetailers] = useState<RetailerAccount[]>([]);
  const [loadingRetailers, setLoadingRetailers] = useState(false);
  const [retailerForm, setRetailerForm] = useState(EMPTY_RETAILER_FORM);
  const [showRetailerPass, setShowRetailerPass] = useState(false);
  const [savingRetailer, setSavingRetailer] = useState(false);

  // Master credentials state
  const [masterUsername, setMasterUsername] = useState(
    session.username || "servicesadmin"
  );
  const [masterPassword, setMasterPassword] = useState("");
  const [showMasterPass, setShowMasterPass] = useState(false);
  const [savingMaster, setSavingMaster] = useState(false);

  const [modalMsg, setModalMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const accessDialogRef = useRef<HTMLDialogElement | null>(null);

  const isMaster = session.accountType === "MASTER";

  useEffect(() => {
    const d = accessDialogRef.current;
    if (!d) return;
    if (accessModalOpen && !d.open) d.showModal();
    else if (!accessModalOpen && d.open) d.close();
  }, [accessModalOpen]);

  useEffect(() => {
    const d = accessDialogRef.current;
    if (!d) return;
    const onClose = () => {
      d.returnValue = "";
      setAccessModalOpen(false);
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const loadRetailers = async () => {
    if (!isMaster) return;
    setLoadingRetailers(true);
    try {
      const res = await fetch("/api/services/admin/retailers");
      const data = await res.json();
      if (res.ok && Array.isArray(data.retailers)) {
        setRetailers(data.retailers);
      }
    } catch {
      setModalError("Failed to load retailers.");
    } finally {
      setLoadingRetailers(false);
    }
  };

  const openAccessModal = () => {
    setModalError(null);
    setModalMsg(null);
    setRetailerForm(EMPTY_RETAILER_FORM);
    setAccessModalOpen(true);
    void loadRetailers();
  };

  const handleSaveRetailer = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setModalMsg(null);

    const isEdit = Boolean(retailerForm.id);
    if (!retailerForm.name.trim() || !retailerForm.username.trim()) {
      setModalError("Retailer name and username are required.");
      return;
    }
    if (!isEdit && retailerForm.password.length < 4) {
      setModalError("Password must be at least 4 characters.");
      return;
    }

    setSavingRetailer(true);
    try {
      const res = await fetch("/api/services/admin/retailers", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: retailerForm.id || undefined,
          name: retailerForm.name.trim(),
          username: retailerForm.username.trim(),
          ...(retailerForm.password ? { password: retailerForm.password } : {}),
          phone: retailerForm.phone.trim(),
          notes: retailerForm.notes.trim(),
          isActive: retailerForm.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.retailer) {
        setModalError(data.error || "Failed to save retailer");
        return;
      }

      if (isEdit) {
        setRetailers((prev) =>
          prev.map((r) => (r.id === data.retailer.id ? data.retailer : r))
        );
        setModalMsg(`Updated credentials for ${data.retailer.name}.`);
      } else {
        setRetailers((prev) => [data.retailer, ...prev]);
        setModalMsg(`Added retailer ${data.retailer.name}.`);
      }
      setRetailerForm(EMPTY_RETAILER_FORM);
    } catch {
      setModalError("Network error saving retailer");
    } finally {
      setSavingRetailer(false);
    }
  };

  const handleToggleRetailerActive = async (r: RetailerAccount) => {
    setModalError(null);
    try {
      const res = await fetch("/api/services/admin/retailers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r.id, isActive: !r.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.retailer) {
        setRetailers((prev) =>
          prev.map((item) => (item.id === r.id ? data.retailer : item))
        );
        setModalMsg(
          `${data.retailer.name} marked ${data.retailer.isActive ? "Active" : "Disabled"}.`
        );
      }
    } catch {
      setModalError("Failed to toggle retailer status");
    }
  };

  const handleDeleteRetailer = async (r: RetailerAccount) => {
    if (
      !window.confirm(
        `Delete retailer "${r.name}" (@${r.username})? They will immediately lose access.`
      )
    ) {
      return;
    }
    setModalError(null);
    try {
      const res = await fetch(
        `/api/services/admin/retailers?id=${encodeURIComponent(r.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setRetailers((prev) => prev.filter((item) => item.id !== r.id));
        if (retailerForm.id === r.id) setRetailerForm(EMPTY_RETAILER_FORM);
        setModalMsg(`Deleted retailer ${r.name}.`);
      } else {
        setModalError("Failed to delete retailer.");
      }
    } catch {
      setModalError("Network error deleting retailer.");
    }
  };

  const handleSaveMasterCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setModalMsg(null);
    setSavingMaster(true);
    try {
      const res = await fetch("/api/services/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: masterUsername,
          newPassword: masterPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to update master credentials");
        return;
      }
      setModalMsg("Master admin username & password updated.");
      setMasterPassword("");
    } catch {
      setModalError("Network error updating master credentials");
    } finally {
      setSavingMaster(false);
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
              <span className="hidden sm:inline">Public Services</span>
            </Link>

            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 text-[#7A1C26] shrink-0" />
              <h1 className="text-xs sm:text-base font-bold text-neutral-950 truncate">
                Services Admin
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0 truncate max-w-[140px]">
                {isMaster ? "Master Admin" : `Retailer: ${session.displayName}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isMaster && (
              <>
                <Link
                  href="/admin/services"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700"
                >
                  <span>Catalog &amp; Bookings</span>
                  <ExternalLink className="h-3 w-3 text-neutral-400" />
                </Link>

                <button
                  type="button"
                  onClick={openAccessModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5 text-[#7A1C26]" />
                  <span>Retailers &amp; Creds</span>
                </button>
              </>
            )}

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

      {/* Retailers & Credentials Management Modal */}
      {isMaster && (
        <dialog
          ref={accessDialogRef}
          aria-labelledby="access-dialog-title"
          className="m-auto w-[95vw] max-w-2xl rounded-2xl bg-white p-0 text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden"
        >
          <div className="flex flex-col max-h-[90dvh]">
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <div>
                <h1 id="access-dialog-title" className="text-base font-bold">
                  Retailers &amp; Access Credentials
                </h1>
                <p className="text-xs text-neutral-500">
                  Add retailer logins for the 3 workspace features, edit
                  credentials, or remove access anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccessModalOpen(false)}
                aria-label="Close modal"
                className="h-8 w-8 rounded-full border border-neutral-200 text-neutral-500 hover:text-neutral-900 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="px-5 pt-3 pb-2 border-b border-neutral-100 flex items-center gap-2 shrink-0 bg-neutral-50/60">
              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setModalMsg(null);
                  setAccessTab("retailers");
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  accessTab === "retailers"
                    ? "bg-[#7A1C26] text-white border-[#7A1C26]"
                    : "bg-white text-neutral-700 border-neutral-200"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Retailer Accounts ({retailers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setModalMsg(null);
                  setAccessTab("master");
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  accessTab === "master"
                    ? "bg-[#7A1C26] text-white border-[#7A1C26]"
                    : "bg-white text-neutral-700 border-neutral-200"
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Master Admin Login</span>
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {modalError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700"
                >
                  {modalError}
                </div>
              )}

              {modalMsg && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-2"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{modalMsg}</span>
                </div>
              )}

              {accessTab === "retailers" ? (
                <div className="space-y-5">
                  {/* Add / Edit Retailer Form */}
                  <form
                    onSubmit={handleSaveRetailer}
                    className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-900">
                        <UserPlus className="h-4 w-4 text-[#7A1C26]" />
                        {retailerForm.id
                          ? `Edit Retailer Credentials`
                          : "Add New Retailer"}
                      </span>
                      {retailerForm.id && (
                        <button
                          type="button"
                          onClick={() => setRetailerForm(EMPTY_RETAILER_FORM)}
                          className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="ret-name"
                          className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                        >
                          Retailer / Desk Name{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="ret-name"
                          type="text"
                          required
                          value={retailerForm.name}
                          onChange={(e) =>
                            setRetailerForm({
                              ...retailerForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="e.g. Naveen Desk"
                          className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base sm:text-xs text-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="ret-username"
                          className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                        >
                          Login Username <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="ret-username"
                          type="text"
                          required
                          value={retailerForm.username}
                          onChange={(e) =>
                            setRetailerForm({
                              ...retailerForm,
                              username: e.target.value,
                            })
                          }
                          placeholder="e.g. naveen"
                          className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base sm:text-xs text-neutral-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="ret-password"
                          className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                        >
                          {retailerForm.id
                            ? "New Password (leave blank to keep current)"
                            : "Password *"}
                        </label>
                        <div className="relative">
                          <input
                            id="ret-password"
                            type={showRetailerPass ? "text" : "password"}
                            required={!retailerForm.id}
                            minLength={retailerForm.id ? undefined : 4}
                            value={retailerForm.password}
                            onChange={(e) =>
                              setRetailerForm({
                                ...retailerForm,
                                password: e.target.value,
                              })
                            }
                            placeholder={
                              retailerForm.id
                                ? "Optional new password"
                                : "Min 4 characters"
                            }
                            className="w-full rounded-xl border border-neutral-200 bg-white px-3 pr-9 py-2 text-base sm:text-xs text-neutral-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRetailerPass((v) => !v)}
                            aria-label="Toggle password visibility"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                          >
                            {showRetailerPass ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="ret-phone"
                          className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                        >
                          Phone / WhatsApp (Optional)
                        </label>
                        <input
                          id="ret-phone"
                          type="text"
                          value={retailerForm.phone}
                          onChange={(e) =>
                            setRetailerForm({
                              ...retailerForm,
                              phone: e.target.value,
                            })
                          }
                          placeholder="+91 98..."
                          className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base sm:text-xs text-neutral-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="ret-notes"
                          className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                        >
                          Notes / Branch (Optional)
                        </label>
                        <input
                          id="ret-notes"
                          type="text"
                          value={retailerForm.notes}
                          onChange={(e) =>
                            setRetailerForm({
                              ...retailerForm,
                              notes: e.target.value,
                            })
                          }
                          placeholder="e.g. Kuwait desk retailer"
                          className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base sm:text-xs text-neutral-900"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={retailerForm.isActive}
                          onChange={(e) =>
                            setRetailerForm({
                              ...retailerForm,
                              isActive: e.target.checked,
                            })
                          }
                          className="accent-[#7A1C26]"
                        />
                        <span>Active (can sign in to 3 features)</span>
                      </label>

                      <button
                        type="submit"
                        disabled={savingRetailer}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {savingRetailer
                            ? "Saving..."
                            : retailerForm.id
                              ? "Update Retailer"
                              : "Add Retailer"}
                        </span>
                      </button>
                    </div>
                  </form>

                  {/* Existing Retailers List */}
                  <div className="space-y-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Existing Retailers
                    </h2>

                    {loadingRetailers ? (
                      <div className="py-6 flex items-center justify-center gap-2 text-xs text-neutral-500">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Loading retailers...</span>
                      </div>
                    ) : retailers.length === 0 ? (
                      <div className="p-6 rounded-xl border border-dashed border-neutral-200 text-center text-xs text-neutral-500">
                        No retailer logins added yet. Use the form above to
                        create one.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {retailers.map((r) => (
                          <div
                            key={r.id}
                            className="p-3.5 rounded-xl border border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-neutral-950">
                                  {r.name}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-neutral-100 border border-neutral-200 font-mono text-[11px] font-semibold text-neutral-700">
                                  @{r.username}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleRetailerActive(r)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                                    r.isActive
                                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                      : "bg-neutral-100 border-neutral-200 text-neutral-500"
                                  }`}
                                >
                                  {r.isActive ? "Active" : "Disabled"}
                                </button>
                              </div>
                              {(r.phone || r.notes) && (
                                <p className="text-[11px] text-neutral-500 truncate">
                                  {[r.phone, r.notes].filter(Boolean).join(" · ")}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setRetailerForm({
                                    id: r.id,
                                    name: r.name,
                                    username: r.username,
                                    password: "",
                                    phone: r.phone,
                                    notes: r.notes,
                                    isActive: r.isActive,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit Creds</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteRetailer(r)}
                                aria-label={`Delete ${r.name}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[11px] font-semibold text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSaveMasterCredentials}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="update-cred-user"
                      className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                    >
                      Master Admin Username
                    </label>
                    <input
                      id="update-cred-user"
                      type="text"
                      required
                      value={masterUsername}
                      onChange={(e) => setMasterUsername(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-base sm:text-sm text-neutral-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="update-cred-pass"
                      className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                    >
                      New Master Password (min 6 characters)
                    </label>
                    <div className="relative">
                      <input
                        id="update-cred-pass"
                        type={showMasterPass ? "text" : "password"}
                        required
                        minLength={6}
                        value={masterPassword}
                        onChange={(e) => setMasterPassword(e.target.value)}
                        className="w-full rounded-xl border border-neutral-200 px-3.5 pr-10 py-2 text-base sm:text-sm text-neutral-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowMasterPass((v) => !v)}
                        aria-label="Toggle master password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                      >
                        {showMasterPass ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingMaster}
                      className="px-5 py-2.5 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {savingMaster ? "Saving..." : "Update Master Credentials"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
