"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Info,
  Lock,
  MessageCircle,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import {
  DAILY_SLOTS,
  QUICK_CONCERN_TAGS,
  QUICK_SEARCH_TAGS,
  ServiceContactConfig,
  ServiceItem,
} from "@/lib/services-data";
import { ServiceIcon } from "./ServiceIcon";

interface ServicesClientProps {
  initialServices: ServiceItem[];
  contact: ServiceContactConfig;
}

function formatDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDay(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function useLightDismissDialog(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  isOpen: boolean,
  onClose: () => void
) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogRef, isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without <dialog closedby="any">
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [dialogRef, onClose]);
}

export default function ServicesClient({
  initialServices,
  contact,
}: ServicesClientProps) {
  const [services] = useState<ServiceItem[]>(initialServices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Detail modal state
  const [detailService, setDetailService] = useState<ServiceItem | null>(null);
  const detailDialogRef = useRef<HTMLDialogElement | null>(null);
  useLightDismissDialog(detailDialogRef, Boolean(detailService), () =>
    setDetailService(null)
  );

  // Booking modal state
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServices[0]?.id || ""
  );
  const bookingDialogRef = useRef<HTMLDialogElement | null>(null);
  useLightDismissDialog(bookingDialogRef, bookingOpen, () =>
    setBookingOpen(false)
  );

  const dateChoices = useMemo(() => {
    const base = new Date();
    return [0, 1, 2].map((offset) => {
      const d = new Date(base);
      d.setDate(base.getDate() + offset);
      const labelPrefix =
        offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : "Day After";
      return {
        ymd: formatDateYMD(d),
        label: `${labelPrefix} (${formatShortDay(d)})`,
      };
    });
  }, []);

  const [bookingDate, setBookingDate] = useState<string>(() =>
    formatDateYMD(new Date())
  );
  const [bookedSlots, setBookedSlots] = useState<number[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [exactTime, setExactTime] = useState("");
  const [consultationMode, setConsultationMode] = useState<
    "WhatsApp Chat" | "Live Video Call"
  >("WhatsApp Chat");
  const [concern, setConcern] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState<{
    refCode: string;
    whatsappUrl: string;
  } | null>(null);

  const concernInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Fetch slot availability when modal opens or date changes
  useEffect(() => {
    if (!bookingOpen || !bookingDate) return;
    let cancelled = false;
    const loadSlots = async () => {
      try {
        const res = await fetch(
          `/api/services/slots?date=${encodeURIComponent(bookingDate)}`
        );
        const data = await res.json();
        if (cancelled) return;
        const taken: number[] = Array.isArray(data.bookedSlotNumbers)
          ? data.bookedSlotNumbers
          : [];
        setBookedSlots(taken);
        if (taken.includes(selectedSlot)) {
          const open = DAILY_SLOTS.find((s) => !taken.includes(s.slotNumber));
          if (open) setSelectedSlot(open.slotNumber);
        }
      } catch {
        if (!cancelled) setBookedSlots([]);
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };
    void loadSlots();
    return () => {
      cancelled = true;
    };
  }, [bookingOpen, bookingDate, selectedSlot]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const srv of services) {
      counts.set(srv.category, (counts.get(srv.category) || 0) + 1);
    }
    return [
      { name: "All", count: services.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((srv) => {
      const catMatch =
        selectedCategory === "All" || srv.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        srv.title.toLowerCase().includes(q) ||
        srv.category.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q) ||
        (srv.badge || "").toLowerCase().includes(q) ||
        srv.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [services, searchQuery, selectedCategory]);

  const featuredService = services[0] || null;
  const cleanWaDigits = (contact.whatsappNumber || "96569679787").replace(
    /[^0-9]/g,
    ""
  );
  const quickWhatsappHref = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    "Hello Rozana Global Worldwide Desk! I would like to enquire about Online Indian Services."
  )}`;

  const openBookingForService = (service?: ServiceItem | null) => {
    const target = service || services[0] || null;
    if (target) {
      setSelectedServiceId(target.id);
      if (target.whatsappMessage && !concern.trim()) {
        setConcern(target.whatsappMessage);
      }
    }
    setBookingError("");
    setBookingSuccess(null);
    setBookingOpen(true);
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(contact.displayPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAppendQuickTag = (tag: string) => {
    setConcern((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return tag;
      if (trimmed.toLowerCase().includes(tag.toLowerCase())) return prev;
      return `${trimmed}. ${tag}`;
    });
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");

    const chosenService =
      services.find((s) => s.id === selectedServiceId) || services[0];
    if (!chosenService) {
      setBookingError("Please select a service.");
      return;
    }
    if (bookedSlots.includes(selectedSlot)) {
      setBookingError(
        "This consultation slot is already booked for that date. Please pick an open slot."
      );
      return;
    }
    if (!concern.trim()) {
      setBookingError("Please describe your concern or issue before continuing.");
      concernInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/services/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: chosenService.id,
          serviceTitle: chosenService.title,
          serviceCategory: chosenService.category,
          bookingDate,
          slotNumber: selectedSlot,
          exactTime: exactTime.trim() || null,
          consultationMode,
          concern: concern.trim(),
          customerName: customerName.trim() || null,
          customerPhone: customerPhone.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Unable to complete booking.");
        if (res.status === 409) {
          setBookedSlots((prev) => Array.from(new Set([...prev, selectedSlot])));
        }
        return;
      }

      const refCode = String(data.booking?.id || "").slice(0, 8).toUpperCase();
      setBookedSlots((prev) => Array.from(new Set([...prev, selectedSlot])));
      setBookingSuccess({
        refCode,
        whatsappUrl: data.whatsappUrl,
      });

      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setBookingError("Network error while booking slot. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openSlotsCount = Math.max(0, DAILY_SLOTS.length - bookedSlots.length);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 pt-6 md:pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ═══ TOP HERO CARD ═══ */}
        <section className="bg-white border border-neutral-200/80 rounded-[24px] sm:rounded-[28px] p-4 sm:p-10 shadow-sm">
          {/* Breadcrumb + Live Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-neutral-100">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-neutral-500"
            >
              <Link href="/" className="hover:text-neutral-900 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-neutral-900 font-semibold">
                Worldwide NRI Desk
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{contact.statusLabel}</span>
              <Globe className="h-3.5 w-3.5 text-emerald-700" />
            </div>
          </div>

          {/* 2-Col Hero Copy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-8 items-start">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-neutral-500">
                [ ROZANA GLOBAL ] · [ WORLDWIDE EXPAT DESK ]
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-950">
                Worldwide Desk
                <sup className="text-lg sm:text-2xl font-medium text-neutral-400 ml-0.5">
                  ®
                </sup>
              </h1>
              <p className="text-sm sm:text-base text-neutral-600 max-w-xl">
                Dedicated Indian &amp; NRI Services for expats &amp; Indian
                communities worldwide.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-neutral-500">
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-neutral-900 text-white">
                  <Globe className="h-3.5 w-3.5" />
                </span>
                <span aria-hidden="true">🇮🇳</span>
                <span>[ GLOBAL NRI ASSISTANCE ]</span>
              </div>

              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                Fast, trusted, and reliable assistance for telecom, Indian
                banking, PAN &amp; Aadhaar, state welfare schemes, and document
                services for the Indian expat community worldwide.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openBookingForService(services[0])}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-sm"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Book Slot &amp; Enquire
                </button>

                <a
                  href={quickWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-neutral-200 text-neutral-800 text-xs font-semibold hover:border-emerald-400 hover:text-emerald-800 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  Quick WhatsApp
                </a>

                {contact.channelUrl && (
                  <a
                    href={contact.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-neutral-200 text-neutral-800 text-xs font-semibold hover:border-neutral-400 transition-colors"
                  >
                    Join Channel
                    <ExternalLink className="h-3 w-3 text-neutral-500" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white border border-neutral-200 text-neutral-700 text-xs font-medium hover:border-neutral-400 transition-colors cursor-pointer"
                  title="Copy Worldwide Desk number"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-neutral-500" />
                      <span>{contact.displayPhone}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Kuwait Skyline Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden h-[260px] sm:h-[340px] bg-gradient-to-br from-[#0B1B3B] via-[#122D54] to-[#0A1429]">
            {contact.heroImageUrl && !brokenImages["hero"] && (
              <img
                src={contact.heroImageUrl}
                alt="Kuwait City skyline at twilight"
                className="w-full h-full object-cover object-center"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, hero: true }))
                }
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

            <div className="absolute inset-0 p-5 sm:p-7 flex flex-col justify-end sm:flex-row sm:items-end sm:justify-between gap-4">
              {/* Left Overlay Copy + Chips */}
              <div className="space-y-3 max-w-xl">
                <p className="text-xs sm:text-sm font-medium text-white/95 drop-shadow">
                  Trusted by 1,000+ Indian expats &amp; families residing in
                  Kuwait, GCC &amp; Worldwide
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Airtel Roaming",
                    "Reliance Jio",
                    "VI Telecom",
                    "UIDAI Aadhaar",
                    "Income Tax PAN",
                    "Indian Banking",
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setSearchQuery(chip.split(" ")[0] || chip)
                      }
                      className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Floating Featured Card */}
              {featuredService && (
                <div className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 pr-3 shadow-xl border border-white/60 max-w-xs shrink-0">
                  <div className="h-12 w-12 rounded-xl overflow-hidden bg-neutral-900 shrink-0 flex items-center justify-center text-white">
                    {featuredService.imageUrl &&
                    !brokenImages[`feat-${featuredService.id}`] ? (
                      <img
                        src={featuredService.imageUrl}
                        alt={featuredService.title}
                        className="h-full w-full object-cover"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [`feat-${featuredService.id}`]: true,
                          }))
                        }
                      />
                    ) : (
                      <ServiceIcon name={featuredService.icon} className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-neutral-900 truncate">
                      {featuredService.title}
                    </p>
                    <p className="text-[10px] text-neutral-500 truncate">
                      Worldwide Support · {contact.deskHours}
                    </p>
                    {featuredService.badge && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                        {featuredService.badge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openBookingForService(featuredService)}
                    aria-label={`Book ${featuredService.title}`}
                    className="h-8 w-8 rounded-full bg-neutral-950 text-white flex items-center justify-center hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 4-Col Desk Highlights Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 mt-6 border-t border-neutral-100">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-neutral-400">
                TOTAL COVERAGE
              </p>
              <p className="text-sm font-bold text-neutral-900 mt-1">
                {services.length} Dedicated Services
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-neutral-400">
                COMMUNITY
              </p>
              <p className="text-sm font-bold text-neutral-900 mt-1">
                1,000+ Expats Assisted
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-neutral-400">
                SATISFACTION
              </p>
              <p className="text-sm font-bold text-neutral-900 mt-1">
                1-on-1 Guided Support
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-neutral-400">
                HELPDESK
              </p>
              <p className="text-sm font-bold text-neutral-900 mt-1">
                {contact.deskHours} · 3 Daily Slots
              </p>
            </div>
          </div>
        </section>

        {/* ═══ SEARCH, QUICK TAGS & CATEGORY PILLS ═══ */}
        <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <search>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="relative flex-1">
                <label htmlFor="service-search" className="sr-only">
                  Search services
                </label>
                <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="service-search"
                  name="q"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search services (e.g., eSIM, Airtel, PAN card, RC transfer, Ration, Rythu)..."
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-600 text-center shrink-0">
                Showing{" "}
                <strong className="text-neutral-950">
                  {filteredServices.length}
                </strong>{" "}
                of {services.length} services
              </div>
            </form>
          </search>

          {/* Quick Tags */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide sm:flex-wrap pb-1">
            <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-neutral-400 mr-1 shrink-0">
              | QUICK TAGS | :
            </span>
            {QUICK_SEARCH_TAGS.map((tag) => {
              const active =
                searchQuery.trim().toLowerCase() === tag.query.toLowerCase();
              return (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() =>
                    setSearchQuery(active ? "" : tag.query)
                  }
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? "bg-neutral-950 text-white border-neutral-950"
                      : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900"
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 pt-2 border-t border-neutral-100 overflow-x-auto scrollbar-hide sm:flex-wrap pb-1">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-neutral-950 text-white border-neutral-950 shadow-sm"
                      : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ═══ SERVICES GRID ═══ */}
        {filteredServices.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
            <p className="text-base font-bold text-neutral-900">
              No matching services found
            </p>
            <p className="text-xs text-neutral-500">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section
            aria-label="Online Indian Services"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {filteredServices.map((srv, idx) => {
              const indexLabel = String(idx + 1).padStart(2, "0");
              const showFallbackVisual =
                !srv.imageUrl || Boolean(brokenImages[srv.id]);

              return (
                <article
                  key={srv.id}
                  className="bg-white border border-neutral-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group"
                >
                  {/* Card Media Header */}
                  <div className="relative h-44 bg-gradient-to-br from-slate-800 via-slate-900 to-neutral-950 overflow-hidden shrink-0">
                    {!showFallbackVisual ? (
                      <img
                        src={srv.imageUrl}
                        alt={srv.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [srv.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-25 text-white">
                        <ServiceIcon name={srv.icon} className="h-16 w-16" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />

                    {/* Top Pills */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[9px] font-bold tracking-wider uppercase text-white truncate">
                        {indexLabel} · {srv.category}
                      </span>
                      {srv.badge && (
                        <span className="px-2.5 py-1 rounded-full bg-white text-neutral-900 text-[10px] font-bold shadow-sm shrink-0">
                          {srv.badge}
                        </span>
                      )}
                    </div>

                    {/* Bottom Title */}
                    <h2 className="absolute bottom-3 inset-x-3.5 text-sm sm:text-[15px] font-bold text-white leading-snug line-clamp-2 drop-shadow">
                      {srv.title}
                    </h2>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3 mb-3">
                      {srv.description}
                    </p>

                    <ul className="space-y-1.5 mb-4">
                      {srv.features.slice(0, 3).map((feat, fIdx) => (
                        <li
                          key={fIdx}
                          className="flex items-start gap-2 text-[11px] text-neutral-600 leading-snug"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Footer Actions */}
                    <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailService(srv)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer py-1.5 px-1"
                      >
                        <Info className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openBookingForService(srv)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-950 text-white text-[11px] font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-sm"
                      >
                        <Calendar className="h-3 w-3" />
                        <span>Book Slot &amp; Enquire →</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* ═══ SERVICE DETAILS DIALOG ═══ */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="service-detail-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[92vw] max-w-lg rounded-3xl bg-white p-0 text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden"
      >
        {detailService && (
          <div className="flex flex-col max-h-[88vh]">
            <div className="relative h-44 bg-neutral-900 shrink-0">
              {detailService.imageUrl && !brokenImages[`det-${detailService.id}`] ? (
                <img
                  src={detailService.imageUrl}
                  alt={detailService.title}
                  className="w-full h-full object-cover"
                  onError={() =>
                    setBrokenImages((prev) => ({
                      ...prev,
                      [`det-${detailService.id}`]: true,
                    }))
                  }
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
              <button
                type="button"
                onClick={() => setDetailService(null)}
                aria-label="Close service details"
                className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 text-neutral-900 flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider mb-1.5">
                  {detailService.category}
                </span>
                <h1
                  id="service-detail-title"
                  className="text-lg sm:text-xl font-bold text-white"
                >
                  {detailService.title}
                </h1>
              </div>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <p className="text-sm text-neutral-700 leading-relaxed">
                {detailService.description}
              </p>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Included Support &amp; Highlights
                </h2>
                <ul className="space-y-2">
                  {detailService.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-700"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDetailService(null)}
                  className="px-4 py-2.5 rounded-full border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailService;
                    setDetailService(null);
                    openBookingForService(target);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Book Slot &amp; Enquire →
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* ═══ BOOK SLOT & DESCRIBE CONCERN DIALOG ═══ */}
      <dialog
        ref={bookingDialogRef}
        aria-labelledby="booking-dialog-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[95vw] max-w-xl rounded-3xl bg-white p-0 text-neutral-900 shadow-2xl border border-neutral-200 overflow-hidden"
      >
        <div className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-neutral-100 flex items-start justify-between gap-4 shrink-0">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] uppercase">
                <span className="text-emerald-700">[ DIRECT APPOINTMENT ]</span>
                <span className="text-neutral-400">WORLDWIDE DESK</span>
              </div>
              <h1
                id="booking-dialog-title"
                className="text-xl sm:text-2xl font-bold text-neutral-950 mt-1"
              >
                Book Slot &amp; Describe Concern
              </h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                Select your slot and write your specific issue before connecting
                on WhatsApp.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBookingOpen(false)}
              aria-label="Close booking dialog"
              className="h-8 w-8 rounded-full border border-neutral-200 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Form Body */}
          <form
            onSubmit={handleBookingSubmit}
            className="p-6 space-y-5 overflow-y-auto"
          >
            {/* 1. SELECTED SERVICE */}
            <div>
              <label
                htmlFor="booking-service-select"
                className="block text-[10px] font-bold tracking-[0.16em] uppercase text-neutral-500 mb-2"
              >
                1. SELECTED SERVICE
              </label>
              <select
                id="booking-service-select"
                name="serviceId"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm font-semibold text-neutral-900 focus:outline-none focus:bg-white focus:border-neutral-400"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. APPOINTMENT SLOT BOOKING */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-neutral-700">
                  <Calendar className="h-3.5 w-3.5 text-neutral-500" />
                  2. APPOINTMENT SLOT BOOKING ({contact.deskHours})
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                  3 Slots Daily · 1 Member / Slot
                </span>
              </div>

              {/* Preferred Date */}
              <div className="space-y-2">
                <label
                  htmlFor="booking-date-input"
                  className="block text-[11px] font-semibold text-neutral-600"
                >
                  Select Preferred Date:
                </label>
                <div className="flex flex-wrap gap-2">
                  {dateChoices.map((dc) => {
                    const active = bookingDate === dc.ymd;
                    return (
                      <button
                        key={dc.ymd}
                        type="button"
                        onClick={() => setBookingDate(dc.ymd)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-neutral-950 text-white border-neutral-950"
                            : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                        }`}
                      >
                        {dc.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="booking-date-input"
                  name="bookingDate"
                  type="date"
                  value={bookingDate}
                  min={dateChoices[0]?.ymd}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 focus:outline-none focus:border-neutral-400"
                />
              </div>

              {/* Availability Bar */}
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-neutral-200/80 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-800">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      openSlotsCount > 0 ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  />
                  {loadingSlots
                    ? "Checking availability..."
                    : `${openSlotsCount} of 3 slots available`}
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase text-neutral-400">
                  STRICTLY 1 MEMBER / SLOT
                </span>
              </div>

              {/* 3 Slot Cards */}
              <div>
                <p className="text-[11px] font-semibold text-neutral-600 mb-2">
                  Select 1 of the 3 Daily Consultation Slots:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {DAILY_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.includes(slot.slotNumber);
                    const isSelected =
                      selectedSlot === slot.slotNumber && !isBooked;
                    return (
                      <button
                        key={slot.slotNumber}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedSlot(slot.slotNumber)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                          isBooked
                            ? "bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed opacity-70"
                            : isSelected
                              ? "bg-neutral-950 border-neutral-950 text-white shadow-md cursor-pointer"
                              : "bg-white border-neutral-200 text-neutral-900 hover:border-neutral-400 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[9px] font-bold uppercase tracking-wider ${
                              isSelected ? "text-neutral-300" : "text-neutral-400"
                            }`}
                          >
                            SLOT {slot.slotNumber}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                              isBooked
                                ? "bg-red-100 text-red-700"
                                : isSelected
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isBooked ? "bg-red-500" : "bg-emerald-500"
                              }`}
                            />
                            {isBooked ? "Booked" : "1 Seat Open"}
                          </span>
                        </div>

                        <div>
                          <p className="text-xs font-bold leading-snug">
                            {slot.name}
                          </p>
                          <p
                            className={`inline-flex items-center gap-1 text-[10px] font-semibold mt-1 ${
                              isSelected ? "text-amber-300" : "text-neutral-600"
                            }`}
                          >
                            <Clock className="h-3 w-3 shrink-0" />
                            <span>{slot.timeRange}</span>
                          </p>
                        </div>

                        <p
                          className={`text-[9px] ${
                            isSelected ? "text-neutral-400" : "text-neutral-400"
                          }`}
                        >
                          {isBooked
                            ? "Slot reserved"
                            : "Only 1 Member Allowed"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Exact Time Optional */}
              <div>
                <label
                  htmlFor="booking-exact-time"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Preferred Exact Time within Slot (Optional):
                </label>
                <input
                  id="booking-exact-time"
                  name="exactTime"
                  type="text"
                  value={exactTime}
                  onChange={(e) => setExactTime(e.target.value)}
                  placeholder="e.g. 10:30 AM, 3:00 PM, or Anytime in this slot"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>

            {/* 3. PREFERRED CONSULTATION MODE */}
            <div>
              <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-neutral-500 mb-2">
                3. PREFERRED CONSULTATION MODE
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConsultationMode("WhatsApp Chat")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    consultationMode === "WhatsApp Chat"
                      ? "bg-neutral-950 border-neutral-950 text-white shadow-sm"
                      : "bg-white border-neutral-200 text-neutral-800 hover:border-neutral-400"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <MessageCircle
                      className={`h-4 w-4 ${
                        consultationMode === "WhatsApp Chat"
                          ? "text-emerald-400"
                          : "text-emerald-600"
                      }`}
                    />
                    <span>WhatsApp Chat</span>
                  </div>
                  <p
                    className={`text-[10px] mt-1 ${
                      consultationMode === "WhatsApp Chat"
                        ? "text-neutral-300"
                        : "text-neutral-500"
                    }`}
                  >
                    Fast text guidance &amp; document exchange
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setConsultationMode("Live Video Call")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    consultationMode === "Live Video Call"
                      ? "bg-neutral-950 border-neutral-950 text-white shadow-sm"
                      : "bg-white border-neutral-200 text-neutral-800 hover:border-neutral-400"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Video
                      className={`h-4 w-4 ${
                        consultationMode === "Live Video Call"
                          ? "text-amber-300"
                          : "text-amber-600"
                      }`}
                    />
                    <span>Live Video Call</span>
                  </div>
                  <p
                    className={`text-[10px] mt-1 ${
                      consultationMode === "Live Video Call"
                        ? "text-neutral-300"
                        : "text-neutral-500"
                    }`}
                  >
                    1-on-1 screen share &amp; verification
                  </p>
                </button>
              </div>
            </div>

            {/* 4. DESCRIBE YOUR CONCERN / ISSUE */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="booking-concern-textarea"
                  className="text-[10px] font-bold tracking-[0.16em] uppercase text-neutral-600"
                >
                  4. DESCRIBE YOUR CONCERN / ISSUE{" "}
                  <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-neutral-400">
                  Included in WhatsApp message
                </span>
              </div>

              <textarea
                ref={concernInputRef}
                id="booking-concern-textarea"
                name="concern"
                rows={3}
                value={concern}
                onChange={(e) => setConcern(e.target.value)}
                required
                placeholder="e.g. Getting 'Unable to send SMS' on Google Pay, need Airtel SIM converted to eSIM, Jio showing 'No Service' while roaming abroad, AP RC transfer documents..."
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
              />

              {/* Quick Add Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[9px] font-bold tracking-wider uppercase text-neutral-400 mr-1">
                  QUICK ADD:
                </span>
                {QUICK_CONCERN_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleAppendQuickTag(tag)}
                    className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-medium transition-colors cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              {/* Optional Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="booking-customer-name"
                    className="block text-[11px] font-semibold text-neutral-600 mb-1"
                  >
                    Your Name (Optional)
                  </label>
                  <input
                    id="booking-customer-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-customer-phone"
                    className="block text-[11px] font-semibold text-neutral-600 mb-1"
                  >
                    Your Mobile / WhatsApp No. (Optional)
                  </label>
                  <input
                    id="booking-customer-phone"
                    name="customerPhone"
                    type="tel"
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +965 6XXXXXXX / +91 98XXX / +1..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400"
                  />
                </div>
              </div>
            </div>

            {bookingError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            {bookingSuccess && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900 space-y-2"
              >
                <div className="flex items-center gap-2 font-bold">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <span>
                    Slot Confirmed! Reference #{bookingSuccess.refCode}
                  </span>
                </div>
                <p className="text-emerald-800">
                  If WhatsApp did not open automatically, click below to send
                  your slot details directly to our desk:
                </p>
                <a
                  href={bookingSuccess.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold underline text-emerald-800"
                >
                  Open WhatsApp Enquiry →
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || openSlotsCount === 0}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#119C62] hover:bg-[#0D8553] disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {submitting
                  ? "Confirming Exclusive Slot..."
                  : "Confirm Exclusive Slot & Enquire on WhatsApp →"}
              </span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[10px] text-neutral-400 text-center">
              <Lock className="h-3 w-3" />
              <span>
                No login required · Strictly 1 member per slot · Sent directly
                to our Worldwide NRI desk
              </span>
            </p>
          </form>
        </div>
      </dialog>
    </div>
  );
}
