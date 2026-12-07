export interface SheetCell {
  value: string;
  bg?: string; // hex background e.g. "#EF4444"
  color?: string; // hex text color
  bold?: boolean;
  align?: "left" | "center" | "right";
}

export interface SheetRow {
  id: string;
  cells: Record<string, SheetCell>; // keyed by column letter: "A", "B", ...
}

export interface TrackerSheetData {
  id: string;
  name: string;
  sortOrder: number;
  columns: string[]; // ["A", "B", ..., "L"]
  rows: SheetRow[];
}

export const DEFAULT_COLUMNS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
];

export function colIndexToLetter(index: number): string {
  let n = index;
  let res = "";
  while (n >= 0) {
    res = String.fromCharCode((n % 26) + 65) + res;
    n = Math.floor(n / 26) - 1;
  }
  return res;
}

export function createEmptySheetRow(rowIndex: number): SheetRow {
  return {
    id: `r-${Date.now()}-${rowIndex}-${Math.random().toString(36).slice(2, 6)}`,
    cells: {},
  };
}

export function createBlankRows(count: number, startIdx = 0): SheetRow[] {
  return Array.from({ length: count }, (_, i) =>
    createEmptySheetRow(startIdx + i)
  );
}

const RED_PAID: SheetCell = {
  value: "paid",
  bg: "#EF4444",
  color: "#FFFFFF",
  bold: true,
  align: "center",
};

function c(
  value: string,
  opts?: Partial<Omit<SheetCell, "value">>
): SheetCell {
  return { value, ...opts };
}

export const DEFAULT_TRACKER_SHEETS: Array<{
  name: string;
  sortOrder: number;
  columns: string[];
  rows: SheetRow[];
}> = [
  {
    name: "Airtel with Naveen",
    sortOrder: 0,
    columns: DEFAULT_COLUMNS,
    rows: [
      createEmptySheetRow(1),
      createEmptySheetRow(2),
      {
        id: "r-seed-1",
        cells: {
          E: c("ANK 228", { bold: true }),
          F: c("rev"),
          H: c("9121942113", { bold: true, align: "right" }),
        },
      },
      {
        id: "r-seed-2",
        cells: {
          E: c("ANK 227", { bold: true }),
          F: c("mnp"),
          H: c("9282644864", { bold: true, align: "right" }),
        },
      },
      {
        id: "r-seed-3",
        cells: {
          E: c("ANK 226", { bold: true }),
          H: c("9678802736", { bold: true, align: "right" }),
          I: c("doc ???", { align: "center" }),
        },
      },
      {
        id: "r-seed-4",
        cells: {
          B: { ...RED_PAID },
          C: c("11 kd", { bold: true, align: "center" }),
          E: c("ANk 218", { bold: true }),
          H: c("9997733039", { bold: true, align: "right" }),
          I: c("upload pending", { align: "center" }),
        },
      },
      {
        id: "r-seed-5",
        cells: {
          D: c("KA 404", { bold: true }),
          E: c("ANK 225", { bold: true }),
          H: c("9116358739", { bold: true, align: "right" }),
          I: c("L3 need to check", { align: "center" }),
        },
      },
      {
        id: "r-seed-6",
        cells: {
          E: c("ANK 223", { bold: true }),
          F: c("rev"),
          H: c("8885468817", { bold: true, align: "right" }),
        },
      },
      {
        id: "r-seed-7",
        cells: {
          B: { ...RED_PAID },
          C: c("4500", { bold: true, align: "center" }),
          D: c("NVEEN", { bold: true }),
          E: c("ANK 76", { bold: true }),
          G: c("esim"),
          H: c("7893110902", { bold: true, align: "right" }),
          I: c("do naveen", { align: "center" }),
        },
      },
      {
        id: "r-seed-8",
        cells: {
          B: { ...RED_PAID },
          C: c("2500", { bold: true, align: "center" }),
          E: c("ANk 224", { bold: true }),
          F: c("esim"),
          H: c("9948990000", { bold: true, align: "right" }),
          I: c("waiting for esim", { align: "center" }),
        },
      },
      {
        id: "r-seed-9",
        cells: {
          D: c("JA 127", { bold: true }),
          E: c("airtel anju", { bold: true }),
          F: c("mnp"),
          H: c("9954931075", { bold: true, align: "right" }),
          I: c("L3 need check", { align: "center" }),
          J: c("UPC 03-12-26", {
            bg: "#14B8A6",
            color: "#111827",
            bold: true,
            align: "center",
          }),
        },
      },
      {
        id: "r-seed-10",
        cells: {
          E: c("ANK 222", { bold: true }),
          F: c("rev"),
          H: c("9550427632", { bold: true, align: "right" }),
          I: c("done in india", {
            bg: "#60A5FA",
            color: "#111827",
            bold: true,
            align: "center",
          }),
          J: c("completed", { align: "center" }),
        },
      },
      {
        id: "r-seed-11",
        cells: {
          D: c("HLR", { bold: true }),
          E: c("ANK 219", { bold: true }),
          F: c("rev"),
          H: c("9181884575", { bold: true, align: "right" }),
          I: c("waiting for person", {
            bg: "#60A5FA",
            color: "#111827",
            bold: true,
            align: "center",
          }),
        },
      },
      ...createBlankRows(12, 12),
    ],
  },
  {
    name: "MNP",
    sortOrder: 1,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "teja",
    sortOrder: 2,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "anju",
    sortOrder: 3,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "need to check",
    sortOrder: 4,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "KRISHNA COURIER",
    sortOrder: 5,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "JIO LOST",
    sortOrder: 6,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "JIO ACTIVATION CODE",
    sortOrder: 7,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
  {
    name: "JIO FOLLOW",
    sortOrder: 8,
    columns: DEFAULT_COLUMNS,
    rows: createBlankRows(22),
  },
];
