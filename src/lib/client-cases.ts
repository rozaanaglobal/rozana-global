export interface ClientCaseItem {
  id: string;
  tab: string;
  refCode: string;
  customerName: string;
  mobileNumber: string;
  requestType: string;
  handlerCode: string;
  paymentStatus: "PAID" | "UNPAID" | "PARTIAL";
  amount: number;
  currency: "INR" | "KWD";
  caseStatus: string;
  tagDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_TRACKER_TABS = [
  "All Cases",
  "Airtel / Naveen",
  "MNP",
  "eSIM",
  "Need to Check",
  "Jio Lost & Follow",
  "Courier",
];

export const REQUEST_TYPES = [
  "REV",
  "MNP",
  "eSIM",
  "SIM Swap",
  "Jio Lost",
  "Courier",
  "Other",
] as const;

export const CASE_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending", tone: "neutral" },
  { value: "DOC_PENDING", label: "Doc Needed (???)", tone: "amber" },
  { value: "UPLOAD_PENDING", label: "Upload Pending", tone: "amber" },
  { value: "L3_CHECK", label: "L3 Need to Check", tone: "purple" },
  { value: "WAITING_ESIM", label: "Waiting for eSIM", tone: "sky" },
  { value: "WAITING_PERSON", label: "Waiting for Person", tone: "sky" },
  { value: "DONE_IN_INDIA", label: "Done in India", tone: "blue" },
  { value: "COMPLETED", label: "Completed", tone: "emerald" },
  { value: "ON_HOLD", label: "On Hold", tone: "red" },
] as const;

export const SAMPLE_CLIENT_CASES: Array<
  Omit<ClientCaseItem, "id" | "createdAt" | "updatedAt">
> = [
  {
    tab: "Airtel / Naveen",
    refCode: "ANK 228",
    customerName: "",
    mobileNumber: "9121942113",
    requestType: "REV",
    handlerCode: "",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "PENDING",
    tagDate: "",
    notes: "",
  },
  {
    tab: "MNP",
    refCode: "ANK 227",
    customerName: "",
    mobileNumber: "9282644864",
    requestType: "MNP",
    handlerCode: "",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "PENDING",
    tagDate: "",
    notes: "",
  },
  {
    tab: "Airtel / Naveen",
    refCode: "ANK 226",
    customerName: "",
    mobileNumber: "9678802736",
    requestType: "REV",
    handlerCode: "",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "DOC_PENDING",
    tagDate: "",
    notes: "doc ???",
  },
  {
    tab: "Airtel / Naveen",
    refCode: "ANK 218",
    customerName: "",
    mobileNumber: "9997733039",
    requestType: "REV",
    handlerCode: "",
    paymentStatus: "PAID",
    amount: 11,
    currency: "KWD",
    caseStatus: "UPLOAD_PENDING",
    tagDate: "",
    notes: "upload pending",
  },
  {
    tab: "Need to Check",
    refCode: "ANK 225",
    customerName: "",
    mobileNumber: "9116358739",
    requestType: "REV",
    handlerCode: "KA 404",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "L3_CHECK",
    tagDate: "",
    notes: "L3 need to check",
  },
  {
    tab: "eSIM",
    refCode: "ANK 76",
    customerName: "",
    mobileNumber: "7893110902",
    requestType: "eSIM",
    handlerCode: "NVEEN",
    paymentStatus: "PAID",
    amount: 4500,
    currency: "INR",
    caseStatus: "PENDING",
    tagDate: "",
    notes: "do naveen",
  },
  {
    tab: "eSIM",
    refCode: "ANK 224",
    customerName: "",
    mobileNumber: "9948990000",
    requestType: "eSIM",
    handlerCode: "",
    paymentStatus: "PAID",
    amount: 2500,
    currency: "INR",
    caseStatus: "WAITING_ESIM",
    tagDate: "",
    notes: "waiting for esim",
  },
  {
    tab: "MNP",
    refCode: "airtel anju",
    customerName: "Anju",
    mobileNumber: "9954931075",
    requestType: "MNP",
    handlerCode: "JA 127",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "L3_CHECK",
    tagDate: "UPC 03-12-26",
    notes: "L3 need check",
  },
  {
    tab: "Airtel / Naveen",
    refCode: "ANK 222",
    customerName: "",
    mobileNumber: "9550427632",
    requestType: "REV",
    handlerCode: "",
    paymentStatus: "PAID",
    amount: 0,
    currency: "INR",
    caseStatus: "COMPLETED",
    tagDate: "",
    notes: "done in india · completed",
  },
  {
    tab: "Jio Lost & Follow",
    refCode: "ANK 219",
    customerName: "",
    mobileNumber: "9181884575",
    requestType: "REV",
    handlerCode: "HLR",
    paymentStatus: "UNPAID",
    amount: 0,
    currency: "INR",
    caseStatus: "WAITING_PERSON",
    tagDate: "",
    notes: "waiting for person",
  },
];
