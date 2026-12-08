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
  createEmptyJioCrfForm,
  exportJioCrfDocx,
  JIO_CRF_SAMPLE_DATA,
  JioCrfFormData,
  JioReplacementReason,
  JioSimType,
  JioTimeSlot,
} from "@/lib/jio-crf-doc";
import {
  computeAutoStraightenAngle,
  exportSimSwapJpeg,
  exportSimSwapPdf,
  readFileAsDataUrl,
  removeSignatureBackground,
} from "@/lib/sim-swap-doc";
import JioFormDocumentPreview from "./JioFormDocumentPreview";

export default function JioFormBuilder() {
  const [form, setForm] = useState<JioCrfFormData>(() =>
    createEmptyJioCrfForm()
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
  const sigInputRef = useRef<HTMLInputElement | null>(null);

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
      setForm((prev) => ({ ...prev, photoDataUrl: dataUrl }));
      notify("Customer photo added to Jio CRF frame.");
    } catch {
      setErrorMsg("Could not read photo file.");
    }
  };

  const handleSignatureUpload = async (file: File) => {
    try {
      const rawUrl = await readFileAsDataUrl(file, 1000);
      const cleanUrl = await removeSignatureBackground(
        rawUrl,
        form.customerSigThreshold,
        true,
        form.tintSignatureBlue,
        form.customerSigRotation
      );
      setForm((prev) => ({
        ...prev,
        customerSignatureRawUrl: rawUrl,
        customerSignatureCleanUrl: cleanUrl,
      }));
      notify("Customer signature background removed.");
    } catch {
      setErrorMsg("Failed to process signature image.");
    }
  };

  const reprocessSignature = async (
    nextThreshold: number,
    nextTintBlue: boolean,
    nextRotation = form.customerSigRotation
  ) => {
    setForm((prev) => ({
      ...prev,
      customerSigThreshold: nextThreshold,
      tintSignatureBlue: nextTintBlue,
      customerSigRotation: nextRotation,
    }));
    if (!form.customerSignatureRawUrl) return;
    const cleanUrl = await removeSignatureBackground(
      form.customerSignatureRawUrl,
      nextThreshold,
      true,
      nextTintBlue,
      nextRotation
    );
    setForm((prev) => ({ ...prev, customerSignatureCleanUrl: cleanUrl }));
  };

  const handleAutoStraighten = async () => {
    if (!form.customerSignatureRawUrl) return;
    const unrotated = await removeSignatureBackground(
      form.customerSignatureRawUrl,
      form.customerSigThreshold,
      true,
      form.tintSignatureBlue,
      0
    );
    const angle = await computeAutoStraightenAngle(unrotated);
    await reprocessSignature(
      form.customerSigThreshold,
      form.tintSignatureBlue,
      angle
    );
    notify(
      angle === 0
        ? "Signature is already straight."
        : `Straightened signature by ${angle > 0 ? `+${angle}` : angle}°.`
    );
  };

  const getFileBaseName = () => {
    const clean = (form.customerName || "jio-crf")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `${clean || "jio-crf"}-jio-form`;
  };

  const handleExport = async (format: "jpeg" | "pdf" | "docx") => {
    setErrorMsg(null);
    setExporting(format);
    try {
      const base = getFileBaseName();
      if (format === "docx") {
        await exportJioCrfDocx(form, base);
      } else {
        const node = exportRef.current;
        if (!node) throw new Error("Preview not ready");
        if (format === "jpeg") {
          await exportSimSwapJpeg(node, base);
        } else {
          await exportSimSwapPdf(node, base);
        }
      }
      notify(`Downloaded ${base}.${format === "jpeg" ? "jpg" : format}`);
    } catch (err) {
      console.error("Jio CRF export error:", err);
      setErrorMsg(`Failed to export ${format.toUpperCase()}.`);
    } finally {
      setExporting(null);
    }
  };

  const loadSample = () => {
    setForm((prev) => ({
      ...prev,
      ...JIO_CRF_SAMPLE_DATA,
    }));
    notify("Sample Jio CRF details loaded in blue ballpoint handwriting.");
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Export Bar */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold uppercase tracking-wider">
            Feature 2 · Reliance Jio CRF
          </span>
          <h2 className="text-lg font-bold text-neutral-950 mt-1">
            Jio Change Request Form (Natural Paper &amp; Blue Handwritten Ink)
          </h2>
          <p className="text-xs text-neutral-500">
            Renders on realistic printed paper with blue ballpoint handwriting,
            digit boxes, hand-drawn checkmarks, photo, and transparent signature.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>Fill Sample</span>
          </button>

          <button
            type="button"
            onClick={() => setForm(createEmptyJioCrfForm())}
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
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E3C8C] hover:bg-[#162D6B] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: INPUT FORM */}
        <div className="xl:col-span-5 space-y-5">
          {/* Look & Paper Settings */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Paper &amp; Ink Appearance
            </h3>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.naturalPaperEffect}
                  onChange={(e) =>
                    setForm({ ...form, naturalPaperEffect: e.target.checked })
                  }
                  className="accent-blue-800"
                />
                <span>Natural Printed Paper Look</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.tintSignatureBlue}
                  onChange={(e) =>
                    reprocessSignature(
                      form.customerSigThreshold,
                      e.target.checked
                    )
                  }
                  className="accent-blue-800"
                />
                <span>Blue Pen Signature Tint</span>
              </label>
            </div>
          </div>

          {/* Change Request Details */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Change Request Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="jio-sim-type"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  SIM Type
                </label>
                <select
                  id="jio-sim-type"
                  value={form.simType}
                  onChange={(e) =>
                    setForm({ ...form, simType: e.target.value as JioSimType })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900"
                >
                  <option value="Physical SIM">Physical SIM</option>
                  <option value="eSIM">eSIM</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="jio-reason"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Reason for SIM Replacement
                </label>
                <select
                  id="jio-reason"
                  value={form.reason}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      reason: e.target.value as JioReplacementReason,
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900"
                >
                  <option value="Physical SIM Lost">Physical SIM Lost</option>
                  <option value="Physical SIM Damaged">
                    Physical SIM Damaged
                  </option>
                  <option value="eSIM">eSIM</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.changeTypeSimReplacement}
                onChange={(e) =>
                  setForm({
                    ...form,
                    changeTypeSimReplacement: e.target.checked,
                  })
                }
                className="accent-blue-800"
              />
              <span>Change Type: SIM Replacement</span>
            </label>
          </div>

          {/* Customer Information */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="jio-mobile"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Mobile Number (10 Digits)
                </label>
                <input
                  id="jio-mobile"
                  type="text"
                  maxLength={10}
                  value={form.mobileNumber}
                  onChange={(e) =>
                    setForm({ ...form, mobileNumber: e.target.value })
                  }
                  placeholder="9390396307"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-dob"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Date of Birth (DD/MM/YYYY)
                </label>
                <input
                  id="jio-dob"
                  type="text"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm({ ...form, dateOfBirth: e.target.value })
                  }
                  placeholder="14/06/1985"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="jio-cust-name"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Customer Name
                </label>
                <input
                  id="jio-cust-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm({ ...form, customerName: e.target.value })
                  }
                  placeholder="VARDHANAPU RAJASEKHAR"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="jio-damaged-sim"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  SIM Number (in case SIM damaged)
                </label>
                <input
                  id="jio-damaged-sim"
                  type="text"
                  value={form.damagedSimNumber}
                  onChange={(e) =>
                    setForm({ ...form, damagedSimNumber: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Proof of Identity (POI) */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                Proof of Identity (POI) &amp; Dynamic Rows
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    customFields: [
                      ...prev.customFields,
                      { id: `jcf-${Date.now()}`, label: "", value: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-[11px] font-bold text-neutral-700 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Row</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="jio-aadhaar"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Aadhaar Number
                </label>
                <input
                  id="jio-aadhaar"
                  type="text"
                  value={form.aadhaarNumber}
                  onChange={(e) =>
                    setForm({ ...form, aadhaarNumber: e.target.value })
                  }
                  placeholder="3272 0131 3401"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-passport"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Passport Number
                </label>
                <input
                  id="jio-passport"
                  type="text"
                  value={form.passportNumber}
                  onChange={(e) =>
                    setForm({ ...form, passportNumber: e.target.value })
                  }
                  placeholder="V6083880"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-place-issue"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Place of Issue
                </label>
                <input
                  id="jio-place-issue"
                  type="text"
                  value={form.placeOfIssue}
                  onChange={(e) =>
                    setForm({ ...form, placeOfIssue: e.target.value })
                  }
                  placeholder="KUWAIT"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-date-issue"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Date of Issue
                </label>
                <input
                  id="jio-date-issue"
                  type="text"
                  value={form.dateOfIssue}
                  onChange={(e) =>
                    setForm({ ...form, dateOfIssue: e.target.value })
                  }
                  placeholder="10/02/2021"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="jio-visa"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  VISA Details (Number &amp; Valid upto)
                </label>
                <input
                  id="jio-visa"
                  type="text"
                  value={form.visaDetails}
                  onChange={(e) =>
                    setForm({ ...form, visaDetails: e.target.value })
                  }
                  placeholder="285061405361 & 01/02/2027"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>

            {form.customFields.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-neutral-100">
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
                      placeholder="Row label"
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
                      placeholder="Handwritten value"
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
                      aria-label="Remove row"
                      className="p-2 rounded-lg text-neutral-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Authorized Person Details */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Authorized Person Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="jio-auth-name"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Authorized Person Name
                </label>
                <input
                  id="jio-auth-name"
                  type="text"
                  value={form.authPersonName}
                  onChange={(e) =>
                    setForm({ ...form, authPersonName: e.target.value })
                  }
                  placeholder="VARDHANAPU SUBBARAO"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-auth-poi-type"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Proof of Identity Type
                </label>
                <input
                  id="jio-auth-poi-type"
                  type="text"
                  value={form.authPersonPoiType}
                  onChange={(e) =>
                    setForm({ ...form, authPersonPoiType: e.target.value })
                  }
                  placeholder="AADHAAR"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-auth-mob"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Mobile Number (10 Digits)
                </label>
                <input
                  id="jio-auth-mob"
                  type="text"
                  maxLength={10}
                  value={form.authPersonMobile}
                  onChange={(e) =>
                    setForm({ ...form, authPersonMobile: e.target.value })
                  }
                  placeholder="9866015047"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-auth-poi-num"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Proof of Identity Number
                </label>
                <input
                  id="jio-auth-poi-num"
                  type="text"
                  value={form.authPersonPoiNumber}
                  onChange={(e) =>
                    setForm({ ...form, authPersonPoiNumber: e.target.value })
                  }
                  placeholder="2331 8408 7444"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-auth-city"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Current City &amp; State
                </label>
                <input
                  id="jio-auth-city"
                  type="text"
                  value={form.authPersonCityState}
                  onChange={(e) =>
                    setForm({ ...form, authPersonCityState: e.target.value })
                  }
                  placeholder="JALLIKAKINADA, WEST-GODAVARI, ANDHRA PRADESH"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-auth-pin"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Current Area PIN Code (6 Digits)
                </label>
                <input
                  id="jio-auth-pin"
                  type="text"
                  maxLength={6}
                  value={form.authPersonPinCode}
                  onChange={(e) =>
                    setForm({ ...form, authPersonPinCode: e.target.value })
                  }
                  placeholder="534186"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Video Call Authentication & Declaration */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Video Call Slot &amp; Declaration
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="jio-call-date"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Calling Date (DD/MM/YYYY)
                </label>
                <input
                  id="jio-call-date"
                  type="text"
                  value={form.callingDate}
                  onChange={(e) =>
                    setForm({ ...form, callingDate: e.target.value })
                  }
                  placeholder="03/12/2026"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-time-slot"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Time Slot
                </label>
                <select
                  id="jio-time-slot"
                  value={form.timeSlot}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      timeSlot: e.target.value as JioTimeSlot,
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900"
                >
                  <option value="10 AM to 01 PM IST">10 AM to 01 PM IST</option>
                  <option value="01 PM to 04 PM IST">01 PM to 04 PM IST</option>
                  <option value="04 PM to 07 PM IST">04 PM to 07 PM IST</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="jio-wa-mobile"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  WhatsApp / Botim Mobile Number with ISD Code
                </label>
                <input
                  id="jio-wa-mobile"
                  type="text"
                  value={form.whatsappBotimMobile}
                  onChange={(e) =>
                    setForm({ ...form, whatsappBotimMobile: e.target.value })
                  }
                  placeholder="+965 554 94061"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div>
                <label
                  htmlFor="jio-rel-label"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Declaration Relation
                </label>
                <select
                  id="jio-rel-label"
                  value={form.declarationRelationLabel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declarationRelationLabel: e.target.value as
                        | "son of"
                        | "daughter of",
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900"
                >
                  <option value="son of">son of</option>
                  <option value="daughter of">daughter of</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="jio-decl-date"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Declaration Date (DD/MM/YYYY)
                </label>
                <input
                  id="jio-decl-date"
                  type="text"
                  value={form.declarationDate}
                  onChange={(e) =>
                    setForm({ ...form, declarationDate: e.target.value })
                  }
                  placeholder="01/12/2026"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="jio-guardian"
                  className="block text-[11px] font-semibold text-neutral-600 mb-1"
                >
                  Guardian / Father Name in Declaration (defaults to Authorized
                  Person Name)
                </label>
                <input
                  id="jio-guardian"
                  type="text"
                  value={form.declarationGuardianName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      declarationGuardianName: e.target.value,
                    })
                  }
                  placeholder={form.authPersonName || "VARDHANAPU SUBBARAO"}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Photo & Customer Signature */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Customer Photo &amp; Signature (Auto BG Removal)
            </h3>

            <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                  <Camera className="h-4 w-4 text-blue-800" />
                  <span>Customer Passport Photo</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, photoDataUrl: "" })}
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
                  className="accent-[#1E3C8C]"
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
                      className="flex-1 accent-[#1E3C8C]"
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

            <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                  <PenTool className="h-4 w-4 text-blue-800" />
                  <span>Customer Signature (BG Removed)</span>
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
                    ref={sigInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleSignatureUpload(f);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => sigInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3C8C] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload Signature</span>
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
                        reprocessSignature(
                          Number(e.target.value),
                          form.tintSignatureBlue
                        )
                      }
                      className="flex-1 accent-[#1E3C8C]"
                    />
                    <span className="font-mono w-8 text-right">
                      {form.customerSigThreshold}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-neutral-600">
                    <span>Signature Size:</span>
                    <input
                      type="range"
                      min={0.5}
                      max={2.4}
                      step={0.05}
                      value={form.customerSigScale}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          customerSigScale: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#1E3C8C]"
                    />
                    <span className="font-mono w-10 text-right">
                      {form.customerSigScale.toFixed(2)}x
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-neutral-700">
                      Move Signature:
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            customerSigOffsetX: p.customerSigOffsetX - 5,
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
                            customerSigOffsetY: p.customerSigOffsetY - 4,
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
                            customerSigOffsetY: p.customerSigOffsetY + 4,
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
                            customerSigOffsetX: p.customerSigOffsetX + 5,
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
                            customerSigScale: 1,
                            customerSigOffsetX: 0,
                            customerSigOffsetY: 0,
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-[10px] font-bold text-neutral-600 cursor-pointer ml-1"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-neutral-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-neutral-700">
                        Straighten / Rotate ({form.customerSigRotation}°):
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleAutoStraighten}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1E3C8C] text-white text-[10px] font-bold cursor-pointer"
                        >
                          <Wand2 className="h-3 w-3" />
                          <span>Make Straight</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reprocessSignature(
                              form.customerSigThreshold,
                              form.tintSignatureBlue,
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
                              form.customerSigThreshold,
                              form.tintSignatureBlue,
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
                              form.customerSigThreshold,
                              form.tintSignatureBlue,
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
                          form.customerSigThreshold,
                          form.tintSignatureBlue,
                          Number(e.target.value)
                        )
                      }
                      className="w-full accent-[#1E3C8C]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: ALIGNED LIVE A4 PREVIEW */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Live A4 Jio CRF Preview ({form.naturalPaperEffect ? "Natural Paper" : "Clean White"})
            </span>
            <button
              type="button"
              onClick={() => handleExport("pdf")}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3C8C] hover:underline cursor-pointer"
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
                <JioFormDocumentPreview data={form} />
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
        <JioFormDocumentPreview data={form} previewRef={exportRef} />
      </div>
    </div>
  );
}
