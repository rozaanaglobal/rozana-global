"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  CheckCircle2,
  Download,
  FileImage,
  FileSpreadsheet,
  FileText,
  Loader2,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  computeAutoStraightenAngle,
  createEmptySimSwapForm,
  exportSimSwapDocx,
  exportSimSwapJpeg,
  exportSimSwapPdf,
  readFileAsDataUrl,
  removeSignatureBackground,
  SimSwapFormData,
} from "@/lib/sim-swap-doc";
import SimSwapDocumentPreview from "./SimSwapDocumentPreview";

export default function SimSwapFormBuilder() {
  const [form, setForm] = useState<SimSwapFormData>(() =>
    createEmptySimSwapForm()
  );
  const [exporting, setExporting] = useState<"jpeg" | "pdf" | "docx" | null>(
    null
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState(0.78);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const custSigInputRef = useRef<HTMLInputElement | null>(null);
  const authSigInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;

    const updateScale = () => {
      const available = el.clientWidth - 24;
      if (available > 0) {
        setPreviewScale(Math.min(1, available / 794));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handlePhotoUpload = async (file: File) => {
    try {
      const dataUrl = await readFileAsDataUrl(file, 1200);
      setForm((prev) => ({
        ...prev,
        photoDataUrl: dataUrl,
        checklist: { ...prev.checklist, geoTaggedPhoto: true },
      }));
      notify("Customer photo placed in document frame.");
    } catch {
      setErrorMsg("Could not read photo file.");
    }
  };

  const handleSignatureUpload = async (
    file: File,
    which: "customer" | "authorised"
  ) => {
    try {
      const rawUrl = await readFileAsDataUrl(file, 1000);
      const threshold =
        which === "customer"
          ? form.customerSigThreshold
          : form.authorisedSigThreshold;
      const rotation =
        which === "customer"
          ? form.customerSigRotation
          : form.authorisedSigRotation;
      const cleanUrl = await removeSignatureBackground(
        rawUrl,
        threshold,
        form.darkenSignatures,
        false,
        rotation
      );

      setForm((prev) =>
        which === "customer"
          ? {
              ...prev,
              customerSignatureRawUrl: rawUrl,
              customerSignatureCleanUrl: cleanUrl,
            }
          : {
              ...prev,
              authorisedSignatureRawUrl: rawUrl,
              authorisedSignatureCleanUrl: cleanUrl,
            }
      );
      notify(
        `${which === "customer" ? "Customer" : "Authorised Person"} signature background removed.`
      );
    } catch {
      setErrorMsg("Failed to process signature image.");
    }
  };

  const reprocessSignature = async (
    which: "customer" | "authorised",
    nextThreshold: number,
    nextDarken = form.darkenSignatures,
    nextRotation?: number
  ) => {
    const raw =
      which === "customer"
        ? form.customerSignatureRawUrl
        : form.authorisedSignatureRawUrl;
    const rot =
      nextRotation !== undefined
        ? nextRotation
        : which === "customer"
          ? form.customerSigRotation
          : form.authorisedSigRotation;

    setForm((prev) =>
      which === "customer"
        ? {
            ...prev,
            customerSigThreshold: nextThreshold,
            customerSigRotation: rot,
          }
        : {
            ...prev,
            authorisedSigThreshold: nextThreshold,
            authorisedSigRotation: rot,
          }
    );

    if (!raw) return;
    const clean = await removeSignatureBackground(
      raw,
      nextThreshold,
      nextDarken,
      false,
      rot
    );
    setForm((prev) =>
      which === "customer"
        ? { ...prev, customerSignatureCleanUrl: clean }
        : { ...prev, authorisedSignatureCleanUrl: clean }
    );
  };

  const handleAutoStraighten = async (which: "customer" | "authorised") => {
    const raw =
      which === "customer"
        ? form.customerSignatureRawUrl
        : form.authorisedSignatureRawUrl;
    const threshold =
      which === "customer"
        ? form.customerSigThreshold
        : form.authorisedSigThreshold;
    if (!raw) return;

    // Measure angle from unrotated background-removed ink
    const unrotatedClean = await removeSignatureBackground(
      raw,
      threshold,
      form.darkenSignatures,
      false,
      0
    );
    const angle = await computeAutoStraightenAngle(unrotatedClean);
    await reprocessSignature(which, threshold, form.darkenSignatures, angle);
    notify(
      angle === 0
        ? "Signature is already straight."
        : `Straightened signature by ${angle > 0 ? `+${angle}` : angle}°.`
    );
  };

  const handleToggleDarken = async (checked: boolean) => {
    setForm((prev) => ({ ...prev, darkenSignatures: checked }));
    const [custClean, authClean] = await Promise.all([
      form.customerSignatureRawUrl
        ? removeSignatureBackground(
            form.customerSignatureRawUrl,
            form.customerSigThreshold,
            checked,
            false,
            form.customerSigRotation
          )
        : Promise.resolve(""),
      form.authorisedSignatureRawUrl
        ? removeSignatureBackground(
            form.authorisedSignatureRawUrl,
            form.authorisedSigThreshold,
            checked,
            false,
            form.authorisedSigRotation
          )
        : Promise.resolve(""),
    ]);

    setForm((prev) => ({
      ...prev,
      ...(custClean ? { customerSignatureCleanUrl: custClean } : {}),
      ...(authClean ? { authorisedSignatureCleanUrl: authClean } : {}),
    }));
  };

  const getFileBaseName = () => {
    const cleanName = (form.customerName || "sim-swap-request")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `${cleanName || "sim-swap-request"}-form`;
  };

  const handleExport = async (format: "jpeg" | "pdf" | "docx") => {
    setErrorMsg(null);
    setExporting(format);
    try {
      const base = getFileBaseName();
      if (format === "docx") {
        await exportSimSwapDocx(form, base);
      } else {
        const node = exportRef.current;
        if (!node) throw new Error("Document preview is not ready");
        if (format === "jpeg") {
          await exportSimSwapJpeg(node, base);
        } else {
          await exportSimSwapPdf(node, base);
        }
      }
      notify(`Downloaded ${base}.${format === "jpeg" ? "jpg" : format}`);
    } catch (err) {
      console.error("Export failed:", err);
      setErrorMsg(`Failed to export ${format.toUpperCase()}. Please try again.`);
    } finally {
      setExporting(null);
    }
  };

  const loadSampleData = () => {
    setForm((prev) => ({
      ...prev,
      customerName: "Sampangi raghupati",
      mobileNumber: "7893110902",
      circle: "Andhra pradesh",
      customerAddress: "Mothey , telangana -502108",
      country: "Saudi arabia",
      roamingVisitDate: "07-08-2025",
      visaValidTill: "25-11-2027",
      passportNumber: "Y2609288",
      passportExpiryDate: "10-05-2034",
      expectedReturnDate: "",
      authorisedPersonName: "Sampangi mallaiah",
      authorisedPersonRelation: "father",
      authorisedPersonMobile: "8179419005",
      authorisedPersonDocType: "Aadhaar",
      authorisedPersonDocId: "485249568590",
      dateOfDeclaration: "30-11-2026",
    }));
    notify("Sample values loaded. Upload photo & 2 signatures to preview.");
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Export Strip */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#7A1C26] text-[10px] font-bold uppercase tracking-wider">
            Feature 1 · Document Generator
          </span>
          <h2 className="text-lg font-bold text-neutral-950 mt-1">
            International Roaming SIM Swap Request Form
          </h2>
          <p className="text-xs text-neutral-500">
            Fill customer &amp; travel details, upload photo (auto cross-signed)
            and 2 signatures (auto background removal), then download as JPEG,
            PDF, or DOCX.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={loadSampleData}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Fill Sample</span>
          </button>

          <button
            type="button"
            onClick={() => setForm(createEmptySimSwapForm())}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-600 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("jpeg")}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
          >
            {exporting === "jpeg" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileImage className="h-3.5 w-3.5" />
            )}
            <span>Download JPEG</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("pdf")}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C4161C] hover:bg-[#9E1116] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
          >
            {exporting === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("docx")}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4620] hover:bg-[#143316] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
          >
            {exporting === "docx" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            <span>Download DOCX</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {/* Main 2-Column Split: Form Inputs Left + Live A4 Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: INPUT CONTROLS */}
        <div className="xl:col-span-5 space-y-5">
          {/* Dynamic Operator & Title */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
              Dynamic Template Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-operator"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Telecom Operator Name
                </label>
                <input
                  id="sim-operator"
                  type="text"
                  value={form.operatorName}
                  onChange={(e) =>
                    setForm({ ...form, operatorName: e.target.value })
                  }
                  placeholder="Airtel"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-decl-date"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Date of Declaration
                </label>
                <input
                  id="sim-decl-date"
                  type="text"
                  value={form.dateOfDeclaration}
                  onChange={(e) =>
                    setForm({ ...form, dateOfDeclaration: e.target.value })
                  }
                  placeholder="DD-MM-YYYY"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>
          </div>

          {/* 1. Customer Details */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
              1. Customer Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-cust-name"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Customer Name
                </label>
                <input
                  id="sim-cust-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm({ ...form, customerName: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-mobile"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  {form.operatorName || "Airtel"} Mobile Number
                </label>
                <input
                  id="sim-mobile"
                  type="text"
                  value={form.mobileNumber}
                  onChange={(e) =>
                    setForm({ ...form, mobileNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-circle"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Circle
                </label>
                <input
                  id="sim-circle"
                  type="text"
                  value={form.circle}
                  onChange={(e) => setForm({ ...form, circle: e.target.value })}
                  placeholder="e.g. Andhra Pradesh"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-address"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Customer Address
                </label>
                <input
                  id="sim-address"
                  type="text"
                  value={form.customerAddress}
                  onChange={(e) =>
                    setForm({ ...form, customerAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* 2. International Travel Details */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
              2. International Travel Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-country"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Country
                </label>
                <input
                  id="sim-country"
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="e.g. Kuwait / Saudi Arabia"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-visit-date"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  International Roaming Visit Date
                </label>
                <input
                  id="sim-visit-date"
                  type="text"
                  value={form.roamingVisitDate}
                  onChange={(e) =>
                    setForm({ ...form, roamingVisitDate: e.target.value })
                  }
                  placeholder="DD-MM-YYYY"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-visa"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Visa Valid Till
                </label>
                <input
                  id="sim-visa"
                  type="text"
                  value={form.visaValidTill}
                  onChange={(e) =>
                    setForm({ ...form, visaValidTill: e.target.value })
                  }
                  placeholder="DD-MM-YYYY"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-passport"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Passport Number
                </label>
                <input
                  id="sim-passport"
                  type="text"
                  value={form.passportNumber}
                  onChange={(e) =>
                    setForm({ ...form, passportNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-passport-exp"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Passport Expiry Date
                </label>
                <input
                  id="sim-passport-exp"
                  type="text"
                  value={form.passportExpiryDate}
                  onChange={(e) =>
                    setForm({ ...form, passportExpiryDate: e.target.value })
                  }
                  placeholder="DD-MM-YYYY"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-return-date"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Expected Return Date (if known)
                </label>
                <input
                  id="sim-return-date"
                  type="text"
                  value={form.expectedReturnDate}
                  onChange={(e) =>
                    setForm({ ...form, expectedReturnDate: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* 3. Authorised Person Details + Dynamic Extra Rows */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
                3. Authorised Person &amp; Dynamic Fields
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    customFields: [
                      ...prev.customFields,
                      { id: `cf-${Date.now()}`, label: "", value: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-[11px] font-bold text-neutral-700 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Dynamic Row</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-auth-name"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Authorised Person Name
                </label>
                <input
                  id="sim-auth-name"
                  type="text"
                  value={form.authorisedPersonName}
                  onChange={(e) =>
                    setForm({ ...form, authorisedPersonName: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-auth-rel"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Relationship with Customer
                </label>
                <input
                  id="sim-auth-rel"
                  type="text"
                  value={form.authorisedPersonRelation}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      authorisedPersonRelation: e.target.value,
                    })
                  }
                  placeholder="e.g. Father / Spouse / Brother"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-auth-mob"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Authorised Person Mobile Number
                </label>
                <input
                  id="sim-auth-mob"
                  type="text"
                  value={form.authorisedPersonMobile}
                  onChange={(e) =>
                    setForm({ ...form, authorisedPersonMobile: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-auth-doc-type"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Supporting Document Type
                </label>
                <input
                  id="sim-auth-doc-type"
                  type="text"
                  value={form.authorisedPersonDocType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      authorisedPersonDocType: e.target.value,
                    })
                  }
                  placeholder="Aadhaar / Passport / PAN"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="sim-auth-doc-id"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Authorised Person Supporting Document ID
                </label>
                <input
                  id="sim-auth-doc-id"
                  type="text"
                  value={form.authorisedPersonDocId}
                  onChange={(e) =>
                    setForm({ ...form, authorisedPersonDocId: e.target.value })
                  }
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>

            {form.customFields.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-neutral-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Extra Dynamic Rows
                </p>
                {form.customFields.map((cf) => (
                  <div key={cf.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={cf.label}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          customFields: prev.customFields.map((item) =>
                            item.id === cf.id
                              ? { ...item, label: e.target.value }
                              : item
                          ),
                        }))
                      }
                      placeholder="Particulars label"
                      className="flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={cf.value}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          customFields: prev.customFields.map((item) =>
                            item.id === cf.id
                              ? { ...item, value: e.target.value }
                              : item
                          ),
                        }))
                      }
                      placeholder="Value"
                      className="flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          customFields: prev.customFields.filter(
                            (item) => item.id !== cf.id
                          ),
                        }))
                      }
                      aria-label="Remove dynamic row"
                      className="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Photo & 2 Signatures with Automatic Background Removal */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
                4. Customer Photo &amp; 2 Signatures (Auto BG Removal)
              </h3>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.darkenSignatures}
                  onChange={(e) => handleToggleDarken(e.target.checked)}
                  className="accent-[#C4161C]"
                />
                <span>Enhance Ink</span>
              </label>
            </div>

            {/* Customer Photo */}
            <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                  <Camera className="h-4 w-4 text-[#C4161C]" />
                  <span>Customer Photo (Top-Right Frame)</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, photoDataUrl: "" }))
                      }
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoUpload(f);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload Photo</span>
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-[11px] text-neutral-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.crossSignOnPhoto}
                  onChange={(e) =>
                    setForm({ ...form, crossSignOnPhoto: e.target.checked })
                  }
                  className="accent-[#C4161C]"
                />
                <span>
                  Overlay Customer Signature across bottom of photo (Cross Sign)
                </span>
              </label>

              {form.crossSignOnPhoto && (
                <div className="pt-2 border-t border-neutral-200/80 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] text-neutral-700">
                    <span className="font-semibold w-28 shrink-0">
                      Cross-Sign Size:
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.05}
                      value={form.crossSignScale}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          crossSignScale: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#C4161C]"
                    />
                    <span className="font-mono w-10 text-right">
                      {form.crossSignScale.toFixed(2)}x
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-neutral-700">
                      Move Cross-Sign:
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            crossSignOffsetX: p.crossSignOffsetX - 5,
                          }))
                        }
                        title="Move Left"
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            crossSignOffsetY: p.crossSignOffsetY - 5,
                          }))
                        }
                        title="Move Top / Up"
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            crossSignOffsetY: p.crossSignOffsetY + 5,
                          }))
                        }
                        title="Move Down"
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            crossSignOffsetX: p.crossSignOffsetX + 5,
                          }))
                        }
                        title="Move Right"
                        className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            crossSignScale: 1,
                            crossSignOffsetX: 0,
                            crossSignOffsetY: 0,
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-[10px] font-bold text-neutral-600 cursor-pointer ml-1"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Signature 1: Customer Signature */}
            <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                  <PenTool className="h-4 w-4 text-[#C4161C]" />
                  <span>Signature 1: Customer Signature (BG Removed)</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.customerSignatureCleanUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          customerSignatureRawUrl: "",
                          customerSignatureCleanUrl: "",
                        }))
                      }
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <input
                    ref={custSigInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleSignatureUpload(f, "customer");
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => custSigInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C4161C] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload Sign 1</span>
                  </button>
                </div>
              </div>

              {form.customerSignatureCleanUrl && (
                <div className="space-y-2">
                  <div
                    className="h-16 rounded-lg border border-neutral-200 flex items-center justify-center p-2"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #eee 25%, transparent 25%), linear-gradient(-45deg, #eee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eee 75%), linear-gradient(-45deg, transparent 75%, #eee 75%)",
                      backgroundSize: "12px 12px",
                      backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
                    }}
                  >
                    <img
                      src={form.customerSignatureCleanUrl}
                      alt="Transparent customer signature"
                      className="max-h-12 object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                    <span>BG Sensitivity:</span>
                    <input
                      type="range"
                      min={110}
                      max={240}
                      value={form.customerSigThreshold}
                      onChange={(e) =>
                        reprocessSignature("customer", Number(e.target.value))
                      }
                      className="flex-1 accent-[#C4161C]"
                    />
                    <span className="font-mono w-8 text-right">
                      {form.customerSigThreshold}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                    <span>Sign-off Size:</span>
                    <input
                      type="range"
                      min={0.6}
                      max={2.0}
                      step={0.05}
                      value={form.customerSigScale}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          customerSigScale: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#C4161C]"
                    />
                    <span className="font-mono w-8 text-right">
                      {form.customerSigScale.toFixed(1)}x
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-neutral-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-neutral-700">
                        Straighten / Rotate ({form.customerSigRotation}°):
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAutoStraighten("customer")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-900 text-white text-[10px] font-bold cursor-pointer"
                        >
                          <Wand2 className="h-3 w-3" />
                          <span>Make Straight</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "customer",
                              form.customerSigThreshold,
                              form.darkenSignatures,
                              form.customerSigRotation - 15
                            )
                          }
                          title="Rotate -15°"
                          className="p-1 rounded border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "customer",
                              form.customerSigThreshold,
                              form.darkenSignatures,
                              form.customerSigRotation + 15
                            )
                          }
                          title="Rotate +15°"
                          className="p-1 rounded border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                        >
                          <RotateCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "customer",
                              form.customerSigThreshold,
                              form.darkenSignatures,
                              0
                            )
                          }
                          className="px-1.5 py-0.5 rounded border border-neutral-200 bg-white text-[10px] font-semibold cursor-pointer"
                        >
                          0°
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={-90}
                      max={90}
                      value={form.customerSigRotation}
                      onChange={(e) =>
                        reprocessSignature(
                          "customer",
                          form.customerSigThreshold,
                          form.darkenSignatures,
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#C4161C]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Signature 2: Authorised Person Signature */}
            <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                  <PenTool className="h-4 w-4 text-[#C4161C]" />
                  <span>
                    Signature 2: Authorised Person Signature (BG Removed)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {form.authorisedSignatureCleanUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          authorisedSignatureRawUrl: "",
                          authorisedSignatureCleanUrl: "",
                        }))
                      }
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <input
                    ref={authSigInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleSignatureUpload(f, "authorised");
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => authSigInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C4161C] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload Sign 2</span>
                  </button>
                </div>
              </div>

              {form.authorisedSignatureCleanUrl && (
                <div className="space-y-2">
                  <div
                    className="h-16 rounded-lg border border-neutral-200 flex items-center justify-center p-2"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #eee 25%, transparent 25%), linear-gradient(-45deg, #eee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eee 75%), linear-gradient(-45deg, transparent 75%, #eee 75%)",
                      backgroundSize: "12px 12px",
                      backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
                    }}
                  >
                    <img
                      src={form.authorisedSignatureCleanUrl}
                      alt="Transparent authorised person signature"
                      className="max-h-12 object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                    <span>BG Sensitivity:</span>
                    <input
                      type="range"
                      min={110}
                      max={240}
                      value={form.authorisedSigThreshold}
                      onChange={(e) =>
                        reprocessSignature("authorised", Number(e.target.value))
                      }
                      className="flex-1 accent-[#C4161C]"
                    />
                    <span className="font-mono w-8 text-right">
                      {form.authorisedSigThreshold}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                    <span>Sign-off Size:</span>
                    <input
                      type="range"
                      min={0.6}
                      max={2.0}
                      step={0.05}
                      value={form.authorisedSigScale}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          authorisedSigScale: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#C4161C]"
                    />
                    <span className="font-mono w-8 text-right">
                      {form.authorisedSigScale.toFixed(1)}x
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-neutral-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-neutral-700">
                        Straighten / Rotate ({form.authorisedSigRotation}°):
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAutoStraighten("authorised")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-900 text-white text-[10px] font-bold cursor-pointer"
                        >
                          <Wand2 className="h-3 w-3" />
                          <span>Make Straight</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "authorised",
                              form.authorisedSigThreshold,
                              form.darkenSignatures,
                              form.authorisedSigRotation - 15
                            )
                          }
                          title="Rotate -15°"
                          className="p-1 rounded border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "authorised",
                              form.authorisedSigThreshold,
                              form.darkenSignatures,
                              form.authorisedSigRotation + 15
                            )
                          }
                          title="Rotate +15°"
                          className="p-1 rounded border border-neutral-200 bg-white hover:bg-neutral-100 cursor-pointer"
                        >
                          <RotateCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              "authorised",
                              form.authorisedSigThreshold,
                              form.darkenSignatures,
                              0
                            )
                          }
                          className="px-1.5 py-0.5 rounded border border-neutral-200 bg-white text-[10px] font-semibold cursor-pointer"
                        >
                          0°
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={-90}
                      max={90}
                      value={form.authorisedSigRotation}
                      onChange={(e) =>
                        reprocessSignature(
                          "authorised",
                          form.authorisedSigThreshold,
                          form.darkenSignatures,
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#C4161C]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 5. Document Checklist */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C4161C]">
              7. Document Checklist
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-700">
              {(
                [
                  ["passportCopy", "Passport copy"],
                  ["visaCopy", "Visa copy"],
                  ["authorisedPersonId", "Authorised person's ID"],
                  ["relationshipProof", "Authorisation / relationship proof"],
                  ["geoTaggedPhoto", "Geo-tagged live photo"],
                  ["consentEvidence", "Customer consent evidence"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="inline-flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.checklist[key]}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        checklist: {
                          ...prev.checklist,
                          [key]: e.target.checked,
                        },
                      }))
                    }
                    className="accent-[#C4161C]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: LIVE A4 PREVIEW */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Live A4 Document Preview
            </span>
            <button
              type="button"
              onClick={() => handleExport("pdf")}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C4161C] hover:underline cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </div>

          <div
            ref={previewWrapRef}
            className="bg-neutral-200/80 border border-neutral-300 rounded-2xl p-3 sm:p-4 overflow-hidden"
          >
            <div
              className="mx-auto shadow-2xl border border-neutral-300 bg-white overflow-hidden"
              style={{
                width: `${Math.round(794 * previewScale)}px`,
                height: `${Math.round(1123 * previewScale)}px`,
              }}
            >
              <div
                style={{
                  width: "794px",
                  minHeight: "1123px",
                  transform: `scale(${previewScale})`,
                  transformOrigin: "top left",
                }}
              >
                <SimSwapDocumentPreview data={form} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen unscaled 794x1123 container for crisp JPEG & PDF exports */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <SimSwapDocumentPreview data={form} previewRef={exportRef} />
      </div>
    </div>
  );
}
