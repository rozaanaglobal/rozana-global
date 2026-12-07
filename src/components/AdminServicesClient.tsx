"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ExternalLink,
  Link2,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import {
  SERVICE_CATEGORY_SUGGESTIONS,
  SERVICE_ICON_OPTIONS,
  ServiceBookingItem,
  ServiceContactConfig,
  ServiceItem,
  ServiceLimitation,
} from "@/lib/services-data";
import { ServiceIcon } from "./ServiceIcon";

interface AdminServicesClientProps {
  initialServices: ServiceItem[];
  initialContact: ServiceContactConfig;
  initialLimitations: ServiceLimitation[];
  initialBookings: ServiceBookingItem[];
}

type AdminTab = "catalog" | "contact" | "limitations" | "bookings";

const EMPTY_FORM = {
  id: "",
  title: "",
  category: "Telecom & Connectivity",
  badge: "",
  description: "",
  featuresText: "",
  icon: "Smartphone",
  sortOrder: 1,
  imageUrl: "",
  whatsappMessage: "",
  isActive: true,
};

export default function AdminServicesClient({
  initialServices,
  initialContact,
  initialLimitations,
  initialBookings,
}: AdminServicesClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("catalog");
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [contact, setContact] = useState<ServiceContactConfig>(initialContact);
  const [limitations, setLimitations] =
    useState<ServiceLimitation[]>(initialLimitations);
  const [bookings, setBookings] =
    useState<ServiceBookingItem[]>(initialBookings);

  const [filterText, setFilterText] = useState("");
  const [bookingFilter, setBookingFilter] = useState("ALL");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Add / Edit Service Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingService, setSavingService] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const serviceDialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const dialog = serviceDialogRef.current;
    if (!dialog) return;
    if (isModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isModalOpen && dialog.open) {
      dialog.close();
    }
  }, [isModalOpen]);

  useEffect(() => {
    const dialog = serviceDialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setIsModalOpen(false);
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const filteredServices = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return [...services]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.badge || "").toLowerCase().includes(q)
        );
      });
  }, [services, filterText]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === "ALL") return bookings;
    return bookings.filter((b) => b.status === bookingFilter);
  }, [bookings, bookingFilter]);

  const openCreateModal = () => {
    setForm({
      ...EMPTY_FORM,
      sortOrder: services.length + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (srv: ServiceItem) => {
    setForm({
      id: srv.id,
      title: srv.title,
      category: srv.category,
      badge: srv.badge || "",
      description: srv.description,
      featuresText: srv.features.join("\n"),
      icon: srv.icon || "Globe",
      sortOrder: srv.sortOrder,
      imageUrl: srv.imageUrl || "",
      whatsappMessage: srv.whatsappMessage || "",
      isActive: srv.isActive,
    });
    setIsModalOpen(true);
  };

  const handleUploadImage = async (
    file: File,
    target: "service" | "hero"
  ) => {
    const setBusy = target === "service" ? setUploadingImage : setUploadingHero;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.imageUrl) {
        showToast("error", data.error || "Image upload failed");
        return;
      }
      if (target === "service") {
        setForm((prev) => ({ ...prev, imageUrl: data.imageUrl }));
      } else {
        setContact((prev) => ({ ...prev, heroImageUrl: data.imageUrl }));
      }
      showToast("success", "Image uploaded");
    } catch {
      showToast("error", "Upload request failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category.trim() || !form.description.trim()) {
      showToast("error", "Title, category, and description are required.");
      return;
    }

    setSavingService(true);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch("/api/admin/services", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id || undefined,
          title: form.title.trim(),
          category: form.category.trim(),
          badge: form.badge.trim() || null,
          description: form.description.trim(),
          features: form.featuresText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          icon: form.icon,
          sortOrder: Number(form.sortOrder) || 0,
          imageUrl: form.imageUrl.trim(),
          whatsappMessage: form.whatsappMessage.trim() || null,
          isActive: form.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Failed to save service");
        return;
      }

      if (isEdit) {
        setServices((prev) =>
          prev.map((s) => (s.id === data.service.id ? data.service : s))
        );
        showToast("success", "Service updated");
      } else {
        setServices((prev) => [...prev, data.service]);
        showToast("success", "Service created");
      }
      setIsModalOpen(false);
    } catch {
      showToast("error", "Network error saving service");
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleActive = async (srv: ServiceItem) => {
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: srv.id, isActive: !srv.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.service) {
        setServices((prev) =>
          prev.map((s) => (s.id === srv.id ? data.service : s))
        );
        showToast(
          "success",
          `${srv.title} marked ${!srv.isActive ? "Active" : "Hidden"}`
        );
      }
    } catch {
      showToast("error", "Failed to toggle service status");
    }
  };

  const handleDeleteService = async (srv: ServiceItem) => {
    if (!window.confirm(`Delete "${srv.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(
        `/api/admin/services?id=${encodeURIComponent(srv.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setServices((prev) => prev.filter((s) => s.id !== srv.id));
        showToast("success", "Service deleted");
      } else {
        showToast("error", "Failed to delete service");
      }
    } catch {
      showToast("error", "Network error deleting service");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          contact,
          limitations,
        }),
      });
      if (res.ok) {
        showToast("success", "Saved to Worldwide Desk");
      } else {
        showToast("error", "Failed to save settings");
      }
    } catch {
      showToast("error", "Network error saving settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBookingStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "bookingStatus", id, status }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? data.booking : b))
        );
        showToast("success", `Booking marked ${status}`);
      }
    } catch {
      showToast("error", "Failed to update booking");
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!window.confirm("Remove this booking record?")) return;
    try {
      const res = await fetch(
        `/api/admin/services?id=${encodeURIComponent(id)}&type=booking`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        showToast("success", "Booking removed");
      }
    } catch {
      showToast("error", "Failed to remove booking");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 font-sans pb-16">
      {/* Top Bar */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Admin</span>
            </Link>
            <h1 className="text-sm sm:text-lg font-bold text-neutral-950 truncate">
              Kuwait Services Management
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] sm:text-[11px] font-bold shrink-0">
              Live
            </span>
          </div>

          <Link
            href="/services"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 transition-colors shrink-0"
          >
            <span className="hidden sm:inline">View Public Page</span>
            <span className="sm:hidden">Public</span>
            <ExternalLink className="h-3.5 w-3.5 text-neutral-500" />
          </Link>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-900 text-white"
              : "bg-red-700 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          ) : (
            <XCircle className="h-4 w-4 text-red-200" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide sm:flex-wrap pb-1">
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "catalog"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            Services Catalog ({services.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("contact")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "contact"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Contact &amp; Social Media Links</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("limitations")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              activeTab === "limitations"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <span>Unsupported Limitations (✕)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === "bookings"
                ? "bg-[#7A1C26] text-white border-[#7A1C26] shadow-sm"
                : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Booked Slots &amp; Enquiries ({bookings.length})</span>
          </button>
        </div>

        {/* ═══ TAB 1: SERVICES CATALOG ═══ */}
        {activeTab === "catalog" && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:max-w-xs">
                <label htmlFor="admin-service-filter" className="sr-only">
                  Filter services by name
                </label>
                <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-service-filter"
                  type="search"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filter services by name..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
                />
              </div>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((srv) => (
                <article
                  key={srv.id}
                  className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3"
                >
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="h-9 w-9 rounded-xl bg-rose-50 border border-rose-100 text-[#7A1C26] flex items-center justify-center shrink-0">
                        <ServiceIcon name={srv.icon} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold tracking-wider uppercase text-neutral-400 truncate">
                          {srv.category}
                        </p>
                        <h2 className="text-sm font-bold text-neutral-950 truncate">
                          {srv.title}
                        </h2>
                      </div>
                    </div>

                    {srv.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold shrink-0">
                        {srv.badge}
                      </span>
                    )}
                  </div>

                  {/* Image Preview */}
                  <div className="h-40 w-full rounded-xl overflow-hidden bg-neutral-100 border border-neutral-100">
                    {srv.imageUrl ? (
                      <img
                        src={srv.imageUrl}
                        alt={srv.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <ServiceIcon name={srv.icon} className="h-10 w-10" />
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                    {srv.description}
                  </p>

                  {/* Features Preview */}
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold tracking-wider uppercase text-neutral-400">
                      KEY FEATURES ({srv.features.length})
                    </p>
                    <ul className="space-y-1">
                      {srv.features.slice(0, 2).map((feat, idx) => (
                        <li
                          key={idx}
                          className="text-[11px] text-neutral-600 truncate"
                        >
                          • {feat}
                        </li>
                      ))}
                      {srv.features.length > 2 && (
                        <li className="text-[10px] text-neutral-400 font-medium">
                          +{srv.features.length - 2} more...
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(srv)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        srv.isActive
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-neutral-100 border-neutral-200 text-neutral-500"
                      }`}
                    >
                      <span>{srv.isActive ? "Active" : "Hidden"}</span>
                      {srv.isActive && <Check className="h-3 w-3" />}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(srv)}
                        aria-label={`Edit ${srv.title}`}
                        className="p-2 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv)}
                        aria-label={`Delete ${srv.title}`}
                        className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ═══ TAB 2: CONTACT & SOCIAL MEDIA LINKS ═══ */}
        {activeTab === "contact" && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-neutral-200 rounded-2xl p-6 max-w-2xl space-y-5 shadow-sm"
          >
            <div>
              <h2 className="text-base font-bold text-neutral-950">
                Worldwide Desk Contact &amp; Channel Links
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                These details power the hero buttons, phone chip, and WhatsApp
                appointment routing on `/services`.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cfg-wa-number"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  WhatsApp Routing Number (Digits with Country Code)
                </label>
                <input
                  id="cfg-wa-number"
                  type="text"
                  value={contact.whatsappNumber}
                  onChange={(e) =>
                    setContact({ ...contact, whatsappNumber: e.target.value })
                  }
                  placeholder="96569679787"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label
                  htmlFor="cfg-display-phone"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  Display Phone Number
                </label>
                <input
                  id="cfg-display-phone"
                  type="text"
                  value={contact.displayPhone}
                  onChange={(e) =>
                    setContact({ ...contact, displayPhone: e.target.value })
                  }
                  placeholder="+965 69679787"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cfg-channel-url"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                WhatsApp Channel / Community URL
              </label>
              <input
                id="cfg-channel-url"
                type="url"
                value={contact.channelUrl}
                onChange={(e) =>
                  setContact({ ...contact, channelUrl: e.target.value })
                }
                placeholder="https://whatsapp.com/channel/..."
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cfg-status-label"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  Live Desk Status Label
                </label>
                <input
                  id="cfg-status-label"
                  type="text"
                  value={contact.statusLabel}
                  onChange={(e) =>
                    setContact({ ...contact, statusLabel: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label
                  htmlFor="cfg-desk-hours"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  Desk Hours Label
                </label>
                <input
                  id="cfg-desk-hours"
                  type="text"
                  value={contact.deskHours}
                  onChange={(e) =>
                    setContact({ ...contact, deskHours: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cfg-hero-image"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                Hero Banner Image URL or Upload
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="cfg-hero-image"
                  type="text"
                  value={contact.heroImageUrl}
                  onChange={(e) =>
                    setContact({ ...contact, heroImageUrl: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
                <input
                  ref={heroFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f, "hero");
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingHero}
                  onClick={() => heroFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingHero ? "Uploading..." : "Upload"}</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Contact & Links"}
            </button>
          </form>
        )}

        {/* ═══ TAB 3: UNSUPPORTED LIMITATIONS ═══ */}
        {activeTab === "limitations" && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-neutral-200 rounded-2xl p-6 max-w-3xl space-y-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-neutral-950">
                  Unsupported Limitations &amp; Compliance Notice
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Shown at the bottom of `/services` so applicants clearly know
                  what cannot be handled remotely.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setLimitations((prev) => [
                    ...prev,
                    {
                      id: `lim-${Date.now()}`,
                      title: "",
                      description: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-bold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Limitation</span>
              </button>
            </div>

            <div className="space-y-4">
              {limitations.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                      Limitation #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLimitations((prev) =>
                          prev.filter((l) => l.id !== item.id)
                        )
                      }
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) =>
                      setLimitations((prev) =>
                        prev.map((l) =>
                          l.id === item.id ? { ...l, title: e.target.value } : l
                        )
                      )
                    }
                    placeholder="Limitation title"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-900 focus:outline-none focus:border-neutral-400"
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      setLimitations((prev) =>
                        prev.map((l) =>
                          l.id === item.id
                            ? { ...l, description: e.target.value }
                            : l
                        )
                      )
                    }
                    placeholder="Clear explanation of what is unsupported"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-700 focus:outline-none focus:border-neutral-400"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Limitations"}
            </button>
          </form>
        )}

        {/* ═══ TAB 4: BOOKED SLOTS & ENQUIRIES ═══ */}
        {activeTab === "bookings" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingFilter(st)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                        bookingFilter === st
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center text-xs text-neutral-500">
                No slot bookings or enquiries yet.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((bk) => {
                  const phoneClean = (bk.customerPhone || "").replace(
                    /[^0-9]/g,
                    ""
                  );
                  return (
                    <article
                      key={bk.id}
                      className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 font-mono text-[10px] font-bold">
                            #{bk.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-neutral-950 text-white text-[10px] font-bold">
                            {bk.bookingDate} · SLOT {bk.slotNumber}
                          </span>
                          <span className="text-[11px] font-semibold text-neutral-600">
                            {bk.slotLabel}
                            {bk.exactTime ? ` · Exact: ${bk.exactTime}` : ""}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                            {bk.consultationMode}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-neutral-950">
                          {bk.serviceTitle}
                          {bk.serviceCategory ? (
                            <span className="text-xs font-normal text-neutral-500 ml-2">
                              ({bk.serviceCategory})
                            </span>
                          ) : null}
                        </h3>

                        <p className="text-xs text-neutral-700 bg-neutral-50 border border-neutral-100 rounded-xl p-3">
                          {bk.concern}
                        </p>

                        {(bk.customerName || bk.customerPhone) && (
                          <p className="text-xs text-neutral-600 font-medium">
                            {bk.customerName ? `Name: ${bk.customerName}` : ""}
                            {bk.customerName && bk.customerPhone ? " · " : ""}
                            {bk.customerPhone
                              ? `Phone: ${bk.customerPhone}`
                              : ""}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <label
                          htmlFor={`bk-status-${bk.id}`}
                          className="sr-only"
                        >
                          Booking status
                        </label>
                        <select
                          id={`bk-status-${bk.id}`}
                          value={bk.status}
                          onChange={(e) =>
                            handleBookingStatusChange(bk.id, e.target.value)
                          }
                          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-bold text-neutral-800"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>

                        {phoneClean && (
                          <a
                            href={`https://wa.me/${phoneClean}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(bk.id)}
                          aria-label="Delete booking"
                          className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ═══ ADD / EDIT SERVICE MODAL ═══ */}
      <dialog
        ref={serviceDialogRef}
        aria-labelledby="admin-service-modal-title"
        className="m-auto w-[94vw] max-w-xl rounded-3xl bg-white p-0 text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden"
      >
        <div className="flex flex-col max-h-[90vh]">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h1
              id="admin-service-modal-title"
              className="text-lg font-bold text-neutral-950"
            >
              {form.id ? "Edit Service" : "Add New Service"}
            </h1>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close modal"
              className="h-8 w-8 rounded-full border border-neutral-200 text-neutral-500 hover:text-neutral-900 flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleSaveService}
            className="p-6 space-y-4 overflow-y-auto"
          >
            <div>
              <label
                htmlFor="srv-title"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                SERVICE TITLE <span className="text-red-500">*</span>
              </label>
              <input
                id="srv-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="srv-category"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  CATEGORY <span className="text-red-500">*</span>
                </label>
                <input
                  id="srv-category"
                  type="text"
                  list="service-category-list"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
                <datalist id="service-category-list">
                  {SERVICE_CATEGORY_SUGGESTIONS.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="srv-badge"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  BADGE (OPTIONAL)
                </label>
                <input
                  id="srv-badge"
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g. Most Popular"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="srv-description"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                DESCRIPTION <span className="text-red-500">*</span>
              </label>
              <textarea
                id="srv-description"
                rows={3}
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div>
              <label
                htmlFor="srv-features"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                FEATURES &amp; HIGHLIGHTS (ONE PER LINE)
              </label>
              <textarea
                id="srv-features"
                rows={4}
                value={form.featuresText}
                onChange={(e) =>
                  setForm({ ...form, featuresText: e.target.value })
                }
                placeholder="One feature per line..."
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-xs font-mono text-neutral-900 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="srv-icon"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  CARD ICON
                </label>
                <select
                  id="srv-icon"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                >
                  {SERVICE_ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="srv-sort"
                  className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
                >
                  SORT ORDER
                </label>
                <input
                  id="srv-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="srv-image"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                SERVICE IMAGE URL OR UPLOAD
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="srv-image"
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  placeholder="/images/services/..."
                  className="flex-1 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f, "service");
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                </button>
              </div>
              {form.imageUrl && (
                <div className="mt-2.5 w-48 h-28 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50">
                  <img
                    src={form.imageUrl}
                    alt="Service preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="srv-whatsapp"
                className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
              >
                PRE-FILLED WHATSAPP MESSAGE
              </label>
              <input
                id="srv-whatsapp"
                type="text"
                value={form.whatsappMessage}
                onChange={(e) =>
                  setForm({ ...form, whatsappMessage: e.target.value })
                }
                placeholder="Hello! I need support with..."
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <input
                id="srv-active"
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-[#7A1C26]"
              />
              <label
                htmlFor="srv-active"
                className="text-xs font-semibold text-neutral-700"
              >
                Active (visible on public /services page)
              </label>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingService}
                className="px-5 py-2.5 rounded-xl bg-[#7A1C26] hover:bg-[#5E141C] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
              >
                {savingService
                  ? "Saving..."
                  : form.id
                    ? "Save Changes"
                    : "Create Service"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
