"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  colIndexToLetter,
  createBlankRows,
  createEmptySheetRow,
  SheetCell,
  SheetRow,
  TrackerSheetData,
} from "@/lib/tracker-sheets";

const FILL_PRESETS = [
  { label: "Paid (Red)", bg: "#EF4444", color: "#FFFFFF" },
  { label: "Status (Blue)", bg: "#60A5FA", color: "#111827" },
  { label: "UPC / Date (Teal)", bg: "#14B8A6", color: "#111827" },
  { label: "Check (Yellow)", bg: "#FEF08A", color: "#111827" },
  { label: "Green (Done)", bg: "#86EFAC", color: "#111827" },
];

export default function ClientTrackerWorkspace() {
  const [sheets, setSheets] = useState<TrackerSheetData[]>([]);
  const [activeSheetId, setActiveSheetId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">(
    "saved"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Selection & inline editing
  const [selectedCell, setSelectedCell] = useState<{
    rowIdx: number;
    colIdx: number;
  }>({ rowIdx: 2, colIdx: 4 }); // E3 by default
  const [editingCell, setEditingCell] = useState<{
    rowIdx: number;
    colIdx: number;
  } | null>(null);
  const [fontSize, setFontSize] = useState<number>(13);
  const [searchQuery, setSearchQuery] = useState("");

  // New / rename tab UI
  const [addingTab, setAddingTab] = useState(false);
  const [newTabName, setNewTabName] = useState("");
  const [renamingSheetId, setRenamingSheetId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadSheets = async () => {
      try {
        const res = await fetch("/api/services/admin/sheets");
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && Array.isArray(data.sheets) && data.sheets.length > 0) {
          setSheets(data.sheets);
          setActiveSheetId(data.sheets[0].id);
        } else {
          setErrorMsg(data.error || "Failed to load sheets");
        }
      } catch {
        if (!cancelled) setErrorMsg("Network error loading sheets");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadSheets();
    return () => {
      cancelled = true;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (editingCell) {
      inlineInputRef.current?.focus();
    }
  }, [editingCell]);

  const activeSheet = useMemo(
    () => sheets.find((s) => s.id === activeSheetId) || sheets[0] || null,
    [sheets, activeSheetId]
  );

  const persistSheet = (updatedSheet: TrackerSheetData) => {
    setSaveState("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/services/admin/sheets", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: updatedSheet.id,
            name: updatedSheet.name,
            columns: updatedSheet.columns,
            rows: updatedSheet.rows,
          }),
        });
        if (res.ok) {
          setSaveState("saved");
        } else {
          setSaveState("error");
        }
      } catch {
        setSaveState("error");
      }
    }, 350);
  };

  const mutateActiveSheet = (
    updater: (sheet: TrackerSheetData) => TrackerSheetData
  ) => {
    if (!activeSheet) return;
    const next = updater(activeSheet);
    setSheets((prev) => prev.map((s) => (s.id === next.id ? next : s)));
    persistSheet(next);
  };

  const activeColLetter = activeSheet
    ? activeSheet.columns[selectedCell.colIdx] || "A"
    : "A";
  const activeCellAddress = `${activeColLetter}${selectedCell.rowIdx + 1}`;
  const activeCellObj: SheetCell = activeSheet?.rows[selectedCell.rowIdx]?.cells[
    activeColLetter
  ] || { value: "" };

  const updateCell = (
    rowIdx: number,
    colIdx: number,
    patch: Partial<SheetCell>
  ) => {
    if (!activeSheet) return;
    const colLetter = activeSheet.columns[colIdx];
    if (!colLetter) return;

    mutateActiveSheet((sheet) => {
      const nextRows = [...sheet.rows];
      const targetRow = nextRows[rowIdx] || createEmptySheetRow(rowIdx);
      const prevCell = targetRow.cells[colLetter] || { value: "" };
      const merged: SheetCell = { ...prevCell, ...patch };

      // Auto-highlight "paid" in red if no explicit background was set
      if (
        patch.value !== undefined &&
        patch.bg === undefined &&
        !prevCell.bg &&
        patch.value.trim().toLowerCase() === "paid"
      ) {
        merged.bg = "#EF4444";
        merged.color = "#FFFFFF";
        merged.bold = true;
        merged.align = "center";
      }

      const nextCells = { ...targetRow.cells };
      if (!merged.value && !merged.bg && !merged.bold) {
        delete nextCells[colLetter];
      } else {
        nextCells[colLetter] = merged;
      }
      nextRows[rowIdx] = { ...targetRow, cells: nextCells };
      return { ...sheet, rows: nextRows };
    });
  };

  const handleGridKeyDown = (
    e: React.KeyboardEvent,
    rowIdx: number,
    colIdx: number
  ) => {
    if (!activeSheet) return;
    const maxRow = activeSheet.rows.length - 1;
    const maxCol = activeSheet.columns.length - 1;

    if (editingCell) {
      if (e.key === "Enter") {
        e.preventDefault();
        setEditingCell(null);
        setSelectedCell({ rowIdx: Math.min(maxRow, rowIdx + 1), colIdx });
      } else if (e.key === "Escape") {
        e.preventDefault();
        setEditingCell(null);
      } else if (e.key === "Tab") {
        e.preventDefault();
        setEditingCell(null);
        const nextCol = e.shiftKey
          ? Math.max(0, colIdx - 1)
          : Math.min(maxCol, colIdx + 1);
        setSelectedCell({ rowIdx, colIdx: nextCol });
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedCell({ rowIdx: Math.min(maxRow, rowIdx + 1), colIdx });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedCell({ rowIdx: Math.max(0, rowIdx - 1), colIdx });
    } else if (e.key === "ArrowRight" || e.key === "Tab") {
      e.preventDefault();
      setSelectedCell({ rowIdx, colIdx: Math.min(maxCol, colIdx + 1) });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedCell({ rowIdx, colIdx: Math.max(0, colIdx - 1) });
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      setEditingCell({ rowIdx, colIdx });
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      updateCell(rowIdx, colIdx, { value: "" });
    } else if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      updateCell(rowIdx, colIdx, { value: e.key });
      setEditingCell({ rowIdx, colIdx });
    }
  };

  const handleAddRows = (count: number) => {
    mutateActiveSheet((sheet) => ({
      ...sheet,
      rows: [...sheet.rows, ...createBlankRows(count, sheet.rows.length)],
    }));
  };

  const handleDeleteSelectedRow = () => {
    if (!activeSheet || activeSheet.rows.length <= 1) return;
    const targetRowIdx = selectedCell.rowIdx;
    mutateActiveSheet((sheet) => ({
      ...sheet,
      rows: sheet.rows.filter((_, idx) => idx !== targetRowIdx),
    }));
    setSelectedCell((prev) => ({
      ...prev,
      rowIdx: Math.max(0, Math.min(prev.rowIdx, activeSheet.rows.length - 2)),
    }));
  };

  const handleAddColumn = () => {
    if (!activeSheet) return;
    const nextLetter = colIndexToLetter(activeSheet.columns.length);
    mutateActiveSheet((sheet) => ({
      ...sheet,
      columns: [...sheet.columns, nextLetter],
    }));
  };

  const handleCreateTab = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newTabName.trim();
    if (!name) return;
    try {
      const res = await fetch("/api/services/admin/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (res.ok && data.sheet) {
        setSheets((prev) => [...prev, data.sheet]);
        setActiveSheetId(data.sheet.id);
        setNewTabName("");
        setAddingTab(false);
      } else {
        setErrorMsg(data.error || "Could not create sheet tab");
      }
    } catch {
      setErrorMsg("Network error creating tab");
    }
  };

  const handleFinishRename = (sheet: TrackerSheetData) => {
    const nextName = renameText.trim();
    setRenamingSheetId(null);
    if (!nextName || nextName === sheet.name) return;
    const updated = { ...sheet, name: nextName };
    setSheets((prev) => prev.map((s) => (s.id === sheet.id ? updated : s)));
    persistSheet(updated);
  };

  const handleDeleteTab = async (sheet: TrackerSheetData) => {
    if (sheets.length <= 1) return;
    if (!window.confirm(`Delete sheet tab "${sheet.name}"?`)) return;
    try {
      const res = await fetch(
        `/api/services/admin/sheets?id=${encodeURIComponent(sheet.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const remaining = sheets.filter((s) => s.id !== sheet.id);
        setSheets(remaining);
        if (activeSheetId === sheet.id && remaining[0]) {
          setActiveSheetId(remaining[0].id);
        }
      }
    } catch {
      setErrorMsg("Failed to delete sheet tab");
    }
  };

  const handleExportCsv = () => {
    if (!activeSheet) return;
    const escape = (val: string) =>
      /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;

    const header = activeSheet.columns.join(",");
    const body = activeSheet.rows
      .map((r: SheetRow) =>
        activeSheet.columns
          .map((col) => escape(r.cells[col]?.value || ""))
          .join(",")
      )
      .join("\n");

    const blob = new Blob([`${header}\n${body}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeSheet.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (loading) {
    return (
      <div className="bg-white border border-neutral-200 rounded-2xl p-16 flex items-center justify-center gap-2 text-xs font-semibold text-neutral-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading sheets...</span>
      </div>
    );
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();

  return (
    <div className="bg-[#F9FBFD] border border-[#D3DCE6] rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* ─── GOOGLE SHEETS STYLE HEADER ─── */}
      <div className="px-4 py-2.5 bg-white border-b border-[#E1E5EA] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#0F9D58] text-white flex items-center justify-center shadow-xs">
            <FileSpreadsheet className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-neutral-900">
                Rozana Client Data Sheet
              </h2>
              <span className="text-[11px] font-medium text-neutral-500 flex items-center gap-1">
                {saveState === "saving" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                    <span>Saving...</span>
                  </>
                ) : saveState === "error" ? (
                  <span className="text-red-600">Save failed</span>
                ) : (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span>Saved to database</span>
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500">
              Click any cell to select, double-click or type to edit, arrow keys
              to move
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find in sheet..."
              className="pl-8 pr-3 py-1.5 rounded-full border border-[#D3DCE6] bg-[#F8FAFC] text-base sm:text-xs text-neutral-800 focus:outline-none focus:bg-white focus:border-[#1A73E8] w-full sm:w-56"
            />
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D3DCE6] bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs font-semibold text-red-700 flex items-center justify-between"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ─── FORMATTING TOOLBAR ─── */}
      <div className="mx-2 sm:mx-3 mt-2.5 px-3 py-2 sm:py-1.5 rounded-2xl sm:rounded-full bg-[#EDF2FA] border border-[#DCE3EE] flex flex-wrap items-center gap-1.5 text-xs">
        {/* Font size */}
        <div className="flex items-center border-r border-[#CBD5E1] pr-2 mr-1 gap-1">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(11, s - 1))}
            className="w-6 h-6 rounded hover:bg-black/5 font-bold text-neutral-700 cursor-pointer"
            title="Decrease font size"
          >
            −
          </button>
          <span className="w-7 text-center font-mono text-[11px] font-semibold bg-white border border-[#CBD5E1] rounded py-0.5">
            {fontSize}
          </span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(18, s + 1))}
            className="w-6 h-6 rounded hover:bg-black/5 font-bold text-neutral-700 cursor-pointer"
            title="Increase font size"
          >
            +
          </button>
        </div>

        {/* Bold */}
        <button
          type="button"
          onClick={() =>
            updateCell(selectedCell.rowIdx, selectedCell.colIdx, {
              bold: !activeCellObj.bold,
            })
          }
          title="Bold selected cell"
          className={`p-1.5 rounded cursor-pointer ${
            activeCellObj.bold
              ? "bg-[#D3E3FD] text-[#041E49]"
              : "hover:bg-black/5 text-neutral-700"
          }`}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>

        {/* Alignment */}
        <div className="flex items-center border-r border-[#CBD5E1] pr-2 mr-1 gap-0.5">
          {(
            [
              ["left", AlignLeft],
              ["center", AlignCenter],
              ["right", AlignRight],
            ] as const
          ).map(([align, Icon]) => (
            <button
              key={align}
              type="button"
              onClick={() =>
                updateCell(selectedCell.rowIdx, selectedCell.colIdx, { align })
              }
              title={`Align ${align}`}
              className={`p-1.5 rounded cursor-pointer ${
                (activeCellObj.align || "left") === align
                  ? "bg-[#D3E3FD] text-[#041E49]"
                  : "hover:bg-black/5 text-neutral-700"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>

        {/* Color Fill Swatches */}
        <div className="flex items-center border-r border-[#CBD5E1] pr-2 mr-1 gap-1">
          <span className="text-[10px] font-semibold text-neutral-500 mr-0.5 hidden sm:inline">
            Fill:
          </span>
          {FILL_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                updateCell(selectedCell.rowIdx, selectedCell.colIdx, {
                  bg: preset.bg,
                  color: preset.color,
                  bold: true,
                })
              }
              title={preset.label}
              className="w-5 h-5 rounded-full border border-black/20 cursor-pointer hover:scale-110 transition-transform"
              style={{ backgroundColor: preset.bg }}
            />
          ))}
          <button
            type="button"
            onClick={() =>
              updateCell(selectedCell.rowIdx, selectedCell.colIdx, {
                bg: undefined,
                color: undefined,
              })
            }
            title="Clear cell fill"
            className="px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[10px] font-semibold text-neutral-600 hover:bg-neutral-100 cursor-pointer"
          >
            Clear
          </button>
        </div>

        {/* Row / Column Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleAddRows(1)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#CBD5E1] hover:bg-neutral-50 text-[11px] font-semibold text-neutral-700 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Row</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddColumn()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#CBD5E1] hover:bg-neutral-50 text-[11px] font-semibold text-neutral-700 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Col</span>
          </button>
          <button
            type="button"
            onClick={handleDeleteSelectedRow}
            title="Delete selected row"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white border border-[#CBD5E1] hover:bg-red-50 hover:text-red-700 text-[11px] font-semibold text-neutral-600 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            <span className="hidden sm:inline">Del Row</span>
          </button>
        </div>
      </div>

      {/* ─── FORMULA / CELL VALUE BAR ─── */}
      <div className="px-3 py-1.5 mt-2 bg-white border-y border-[#E1E5EA] flex items-center gap-2 text-xs">
        <div className="w-16 px-2 py-1 rounded bg-[#F8FAFC] border border-[#D3DCE6] text-center font-mono font-semibold text-neutral-700 shrink-0">
          {activeCellAddress}
        </div>
        <span className="font-serif italic font-bold text-neutral-400 px-1 select-none">
          fx
        </span>
        <input
          type="text"
          aria-label={`Formula bar for cell ${activeCellAddress}`}
          value={activeCellObj.value}
          onChange={(e) =>
            updateCell(selectedCell.rowIdx, selectedCell.colIdx, {
              value: e.target.value,
            })
          }
          placeholder="Type cell value..."
          className="flex-1 px-2 py-1 text-base sm:text-xs text-neutral-900 focus:outline-none bg-transparent min-w-0"
        />
      </div>

      {/* ─── SPREADSHEET GRID ─── */}
      {activeSheet && (
        <div className="overflow-auto max-h-[62vh] bg-white touch-pan-x touch-pan-y">
          <table className="border-collapse w-full table-fixed min-w-[980px] select-none">
            <thead className="sticky top-0 z-20">
              <tr>
                {/* Top-left corner */}
                <th className="w-11 bg-[#F8F9FA] border-b border-r border-[#C4C7C5] h-7 sticky left-0 z-30" />
                {activeSheet.columns.map((col, cIdx) => {
                  const isColSelected = selectedCell.colIdx === cIdx;
                  return (
                    <th
                      key={col}
                      onClick={() =>
                        setSelectedCell({
                          rowIdx: selectedCell.rowIdx,
                          colIdx: cIdx,
                        })
                      }
                      className={`border-b border-r border-[#C4C7C5] h-7 text-[11px] font-semibold text-center cursor-pointer ${
                        isColSelected
                          ? "bg-[#D3E3FD] text-[#041E49]"
                          : "bg-[#F8F9FA] text-neutral-600 hover:bg-[#EDF2FA]"
                      }`}
                      style={{
                        width:
                          col === "H" || col === "I" || col === "J"
                            ? "135px"
                            : "95px",
                      }}
                    >
                      {col}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {activeSheet.rows.map((row, rIdx) => {
                const isRowSelected = selectedCell.rowIdx === rIdx;
                return (
                  <tr key={row.id}>
                    {/* Row Header Number */}
                    <td
                      onClick={() =>
                        setSelectedCell({
                          rowIdx: rIdx,
                          colIdx: selectedCell.colIdx,
                        })
                      }
                      className={`border-b border-r border-[#C4C7C5] text-[11px] font-medium text-center sticky left-0 z-10 cursor-pointer h-9 sm:h-7 ${
                        isRowSelected
                          ? "bg-[#D3E3FD] text-[#041E49] font-bold"
                          : "bg-[#F8F9FA] text-neutral-500 hover:bg-[#EDF2FA]"
                      }`}
                    >
                      {rIdx + 1}
                    </td>

                    {activeSheet.columns.map((col, cIdx) => {
                      const cell: SheetCell = row.cells[col] || { value: "" };
                      const isSelected =
                        selectedCell.rowIdx === rIdx &&
                        selectedCell.colIdx === cIdx;
                      const isEditing =
                        editingCell?.rowIdx === rIdx &&
                        editingCell?.colIdx === cIdx;
                      const isSearchMatch =
                        normalizedSearch.length > 0 &&
                        cell.value.toLowerCase().includes(normalizedSearch);

                      return (
                        <td
                          key={`${row.id}-${col}`}
                          tabIndex={0}
                          onClick={() => {
                            if (isSelected && !isEditing) {
                              setEditingCell({ rowIdx: rIdx, colIdx: cIdx });
                            } else {
                              setSelectedCell({ rowIdx: rIdx, colIdx: cIdx });
                              setEditingCell(null);
                            }
                          }}
                          onDoubleClick={() => {
                            setSelectedCell({ rowIdx: rIdx, colIdx: cIdx });
                            setEditingCell({ rowIdx: rIdx, colIdx: cIdx });
                          }}
                          onKeyDown={(e) => handleGridKeyDown(e, rIdx, cIdx)}
                          className="relative border-b border-r border-[#CBD5E1] h-9 sm:h-7 p-0 outline-none"
                          style={{
                            backgroundColor: isSearchMatch
                              ? "#FEF08A"
                              : cell.bg || "#FFFFFF",
                            color: cell.color || "#111827",
                            outline: isSelected
                              ? "2px solid #1A73E8"
                              : undefined,
                            outlineOffset: isSelected ? "-2px" : undefined,
                            zIndex: isSelected ? 5 : undefined,
                          }}
                        >
                          {isEditing ? (
                            <input
                              ref={inlineInputRef}
                              type="text"
                              value={cell.value}
                              onChange={(e) =>
                                updateCell(rIdx, cIdx, {
                                  value: e.target.value,
                                })
                              }
                              onBlur={() => setEditingCell(null)}
                              onKeyDown={(e) =>
                                handleGridKeyDown(e, rIdx, cIdx)
                              }
                              className="w-full h-full px-1.5 bg-white text-neutral-950 focus:outline-none"
                              style={{
                                fontSize: `${fontSize}px`,
                                fontWeight: cell.bold ? 700 : 500,
                                textAlign: cell.align || "left",
                              }}
                            />
                          ) : (
                            <div
                              className="w-full h-full px-1.5 flex items-center truncate"
                              style={{
                                fontSize: `${fontSize}px`,
                                fontWeight: cell.bold ? 700 : 500,
                                justifyContent:
                                  cell.align === "center"
                                    ? "center"
                                    : cell.align === "right"
                                      ? "flex-end"
                                      : "flex-start",
                              }}
                            >
                              {cell.value}
                            </div>
                          )}

                          {/* Google Sheets bottom-right blue handle dot */}
                          {isSelected && !isEditing && (
                            <span
                              aria-hidden="true"
                              className="absolute -bottom-[3px] -right-[3px] w-2 h-2 bg-[#1A73E8] border border-white pointer-events-none"
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="px-4 py-2 bg-[#F8F9FA] border-b border-[#E1E5EA] flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddRows(5)}
              className="px-3 py-1 rounded bg-white border border-[#CBD5E1] hover:bg-neutral-50 text-[11px] font-semibold text-neutral-700 cursor-pointer"
            >
              + Add 5 more rows
            </button>
          </div>
        </div>
      )}

      {/* ─── BOTTOM SHEET TABS BAR (EXACT GOOGLE SHEETS WORKBOOK BAR) ─── */}
      <div className="px-3 py-1.5 bg-[#EDF2FA] border-t border-[#DCE3EE] flex items-center gap-1 overflow-x-auto">
        {addingTab ? (
          <form
            onSubmit={handleCreateTab}
            className="inline-flex items-center gap-1 mr-2 shrink-0"
          >
            <input
              type="text"
              autoFocus
              value={newTabName}
              onChange={(e) => setNewTabName(e.target.value)}
              placeholder="Sheet name..."
              className="px-2.5 py-1 rounded border border-[#1A73E8] bg-white text-xs focus:outline-none w-32"
            />
            <button
              type="submit"
              className="px-2 py-1 rounded bg-[#1A73E8] text-white text-[11px] font-bold cursor-pointer"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setAddingTab(false)}
              className="p-1 text-neutral-500 hover:text-neutral-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingTab(true)}
            title="Add sheet tab"
            className="p-1.5 rounded-full hover:bg-black/10 text-neutral-700 shrink-0 mr-1 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}

        {sheets.map((sheet) => {
          const isActive = activeSheet?.id === sheet.id;
          const isRenaming = renamingSheetId === sheet.id;

          if (isRenaming) {
            return (
              <input
                key={sheet.id}
                type="text"
                autoFocus
                value={renameText}
                onChange={(e) => setRenameText(e.target.value)}
                onBlur={() => handleFinishRename(sheet)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleFinishRename(sheet);
                  if (e.key === "Escape") setRenamingSheetId(null);
                }}
                className="px-2.5 py-1 rounded bg-white border border-[#1A73E8] text-xs font-semibold text-neutral-900 focus:outline-none w-36 shrink-0"
              />
            );
          }

          return (
            <div
              key={sheet.id}
              onClick={() => {
                setActiveSheetId(sheet.id);
                setEditingCell(null);
                setSelectedCell({ rowIdx: 0, colIdx: 0 });
              }}
              onDoubleClick={() => {
                setRenamingSheetId(sheet.id);
                setRenameText(sheet.name);
              }}
              title="Click to switch sheet · Double-click to rename"
              className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-lg text-xs font-semibold shrink-0 cursor-pointer border-b-2 transition-colors ${
                isActive
                  ? "bg-white text-[#0B57D0] border-[#0B57D0] shadow-xs"
                  : "text-neutral-600 border-transparent hover:bg-black/5 hover:text-neutral-900"
              }`}
            >
              <span>{sheet.name}</span>
              {sheets.length > 1 && isActive && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleDeleteTab(sheet);
                  }}
                  title="Delete sheet"
                  className="text-neutral-400 hover:text-red-600 cursor-pointer ml-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
