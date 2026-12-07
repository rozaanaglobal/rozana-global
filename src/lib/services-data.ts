export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  badge: string | null;
  description: string;
  features: string[];
  icon: string;
  sortOrder: number;
  imageUrl: string;
  whatsappMessage: string | null;
  isActive: boolean;
}

export interface ServiceContactConfig {
  whatsappNumber: string;
  displayPhone: string;
  channelUrl: string;
  statusLabel: string;
  deskHours: string;
  heroImageUrl: string;
}

export interface ServiceLimitation {
  id: string;
  title: string;
  description: string;
}

export interface ServiceBookingItem {
  id: string;
  serviceId: string | null;
  serviceTitle: string;
  serviceCategory: string | null;
  bookingDate: string;
  slotNumber: number;
  slotLabel: string;
  exactTime: string | null;
  consultationMode: string;
  concern: string;
  customerName: string | null;
  customerPhone: string | null;
  status: string;
  createdAt: string;
}

export interface SlotDefinition {
  slotNumber: 1 | 2 | 3;
  name: string;
  timeRange: string;
  fullLabel: string;
}

export const DAILY_SLOTS: SlotDefinition[] = [
  {
    slotNumber: 1,
    name: "Morning Session",
    timeRange: "09:00 AM – 01:00 PM",
    fullLabel: "Morning Session (09:00 AM – 01:00 PM)",
  },
  {
    slotNumber: 2,
    name: "Afternoon Session",
    timeRange: "01:00 PM – 05:00 PM",
    fullLabel: "Afternoon Session (01:00 PM – 05:00 PM)",
  },
  {
    slotNumber: 3,
    name: "Evening / Night Session",
    timeRange: "05:00 PM – 09:00 PM",
    fullLabel: "Evening / Night Session (05:00 PM – 09:00 PM)",
  },
];

export const QUICK_SEARCH_TAGS = [
  { label: "GPay & UPI Fix", query: "Google Pay" },
  { label: "e-SIM", query: "e-SIM" },
  { label: "Jio Roaming", query: "Jio" },
  { label: "SMS Fix", query: "SMS" },
  { label: "Bank OTP", query: "OTP" },
  { label: "Airtel & Jio", query: "Airtel" },
  { label: "LPG Gas e-KYC", query: "LPG" },
  { label: "PAN Card", query: "PAN" },
  { label: "Aadhaar", query: "Aadhaar" },
  { label: "AP RC Transfer", query: "RC Transfer" },
  { label: "Ration Card", query: "Ration" },
  { label: "Rythu Bharosa", query: "Rythu" },
  { label: "Live Video", query: "Video" },
];

export const QUICK_CONCERN_TAGS = [
  "Unable to send SMS error",
  "Jio SIM No Service Abroad",
  "Bank OTP not receiving",
  "Need instant eSIM QR",
  "Document verification inquiry",
  "Urgent assistance needed",
];

export const SERVICE_ICON_OPTIONS = [
  "Smartphone",
  "Radio",
  "Landmark",
  "Building2",
  "FileText",
  "CreditCard",
  "Car",
  "Users",
  "ClipboardList",
  "Sprout",
  "IdCard",
  "Video",
  "Signal",
  "MessageSquare",
  "ShieldCheck",
  "Flame",
  "Globe",
  "Headphones",
];

export const SERVICE_CATEGORY_SUGGESTIONS = [
  "Telecom & Connectivity",
  "Banking & Finance",
  "Government & Identity",
  "Automobile & Transport",
  "Welfare & State Services",
  "Direct Assistance",
  "PAN Card Services",
];

export const DEFAULT_CONTACT_CONFIG: ServiceContactConfig = {
  whatsappNumber: "96569679787",
  displayPhone: "+965 69679787",
  channelUrl: "https://whatsapp.com/channel/0029Vb5RozanaGlobal",
  statusLabel: "Active Direct Desk - Worldwide",
  deskHours: "9 AM – 9 PM",
  heroImageUrl:
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80",
};

export const DEFAULT_LIMITATIONS: ServiceLimitation[] = [
  {
    id: "lim-1",
    title: "Biometric-Mandatory In-Person Visits",
    description:
      "Services requiring physical fingerprint/iris capture (such as new Aadhaar enrollment or in-person RTO driving tests) must be completed at an authorized center.",
  },
  {
    id: "lim-2",
    title: "Account Credentials & Sensitive PINs",
    description:
      "We never ask for or store your ATM PIN, net-banking passwords, or private OTPs. All guided sessions happen with your own device and authorization.",
  },
  {
    id: "lim-3",
    title: "Unofficial or Unverified Documentation",
    description:
      "Applications are processed strictly with valid, government-issued supporting documents belonging to the applicant or authorized family member.",
  },
  {
    id: "lim-4",
    title: "Government Portal Processing Timelines",
    description:
      "Final approval times depend on official Indian telecom operators, banks, UIDAI, NSDL/UTIITSL, and state portal verification queues.",
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "srv-esim",
    title: "e-SIM Services -eSIM సేవ",
    category: "Telecom & Connectivity",
    badge: "Instant Setup",
    description:
      "Seamless activation and conversion of physical SIM cards to eSIM for Airtel, Vi, and Jio while living in Kuwait. Instant QR profile setup for iPhone and Android devices.",
    features: [
      "Instant eSIM QR code delivery assistance",
      "Compatible with latest iPhone & Android smartphones",
      "No need to wait for physical SIM delivery",
      "Full activation & profile configuration support",
    ],
    icon: "Smartphone",
    sortOrder: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need eSIM activation / conversion support for my Indian SIM in Kuwait.",
    isActive: true,
  },
  {
    id: "srv-same-sim",
    title: "Same Airtel / Vi / Jio Number Support",
    category: "Telecom & Connectivity",
    badge: "Most Popular",
    description:
      "Maintain your original Indian mobile number active and functional in Kuwait. Keep receiving vital bank OTPs, UPI transaction codes, and service verifications without disruption.",
    features: [
      "Retain your original Indian SIM number",
      "International roaming & minimum recharge guidance",
      "Keep bank OTPs, Net Banking & UPI active",
      "Support across Airtel, Vodafone Idea (Vi), and Jio",
    ],
    icon: "Radio",
    sortOrder: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need support to keep my Airtel/Vi/Jio number active and receiving OTPs in Kuwait.",
    isActive: true,
  },
  {
    id: "srv-gpay-upi",
    title: "Google Pay & PhonePe UPI Setup (గూగుల్ పే & ఫోన్‌పే)",
    category: "Banking & Finance",
    badge: "UPI & GPay Fix",
    description:
      "Fix 'Unable to Proceed: Unable to send SMS' errors when registering Google Pay, PhonePe, Paytm, and BHIM from Kuwait with your Indian bank account.",
    features: [
      "Resolve 'Unable to send SMS' & balance check errors",
      "International roaming SMS pack & SMSC configuration",
      "Indian bank account linking (SBI, HDFC, ICICI, etc.)",
      "Live 1-on-1 verification & troubleshooting",
    ],
    icon: "Landmark",
    sortOrder: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need help fixing Google Pay / PhonePe UPI setup and SMS verification errors from abroad.",
    isActive: true,
  },
  {
    id: "srv-nri-account",
    title: "Online Savings & NRI Account Opening",
    category: "Banking & Finance",
    badge: "High Demand",
    description:
      "Step-by-step guidance for opening Indian savings accounts, Non-Resident External (NRE) & Non-Resident Ordinary (NRO) accounts remotely with major banks.",
    features: [
      "NRE & NRO bank account setup",
      "Zero-balance digital savings accounts",
      "Assistance with top Indian public & private banks",
      "Video KYC & NRI documentation checklist",
    ],
    icon: "Building2",
    sortOrder: 4,
    imageUrl:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I want assistance opening an online Indian savings or NRE/NRO bank account.",
    isActive: true,
  },
  {
    id: "srv-aadhaar-update",
    title: "Aadhaar Address Update",
    category: "Government & Identity",
    badge: "Essential",
    description:
      "Remote online documentation and verification support to update your Indian residential address, guardian details, and demographics on UIDAI Aadhaar.",
    features: [
      "Remote document submission guidance",
      "Valid address proof verification",
      "Update request status tracking",
      "Aadhaar PVC card order & e-Aadhaar download",
    ],
    icon: "FileText",
    sortOrder: 5,
    imageUrl:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need assistance updating my Aadhaar address / downloading e-Aadhaar.",
    isActive: true,
  },
  {
    id: "srv-airtel-payments-bank",
    title: "Airtel Payments Bank",
    category: "Banking & Finance",
    badge: "Instant Digital",
    description:
      "Open and manage an Airtel Payments Bank digital account instantly. Enjoy fast domestic transfers, bill payments, and seamless UPI transactions.",
    features: [
      "Instant digital account linked to your mobile number",
      "Virtual debit card for online transactions",
      "Instant IMPS & UPI transfers across India",
      "Zero-balance digital banking guidance",
    ],
    icon: "CreditCard",
    sortOrder: 6,
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need help setting up or using an Airtel Payments Bank account.",
    isActive: true,
  },
  {
    id: "srv-ap-rc-transfer",
    title: "AP Vehicles RC Transfer ( మీరు ఉన్న చోటు నుండే RC బదిలీ )",
    category: "Automobile & Transport",
    badge: "AP State",
    description:
      "Andhra Pradesh RTA vehicle Registration Certificate (RC) ownership transfer, No Objection Certificate (NOC), and hypothecation cancellation remotely.",
    features: [
      "AP RTA Citizen Portal online processing",
      "Vehicle ownership transfer (Buyer/Seller assistance)",
      "NOC for interstate or inter-district vehicle transfer",
      "Hypothecation termination & duplicate RC guidance",
    ],
    icon: "Car",
    sortOrder: 7,
    imageUrl:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need assistance with AP Vehicle RC Transfer / RTA services.",
    isActive: true,
  },
  {
    id: "srv-dwakra",
    title: "Dwakra Services (DWCRA)",
    category: "Welfare & State Services",
    badge: "Welfare Scheme",
    description:
      "Support for Andhra Pradesh DWCRA (Development of Women and Children in Rural Areas) self-help group records, loan status, and subsidy verification.",
    features: [
      "SHG group identification & record checking",
      "Loan subsidy & zero interest status verification",
      "Member database corrections & updates",
      "Scheme eligibility & disbursement tracking",
    ],
    icon: "Users",
    sortOrder: 8,
    imageUrl:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I would like to enquire about AP DWCRA / SHG services.",
    isActive: true,
  },
  {
    id: "srv-ration-card",
    title: "Ration Card Services",
    category: "Welfare & State Services",
    badge: "Civil Supplies",
    description:
      "End-to-end guidance for Ration Card updates, member additions, split cards, name corrections, and e-KYC status on state Civil Supplies portals.",
    features: [
      "New member addition (child / spouse) in existing card",
      "Card surrender & new household split card",
      "Civil Supplies portal status tracking",
      "e-KYC & Aadhaar seeding verification",
    ],
    icon: "ClipboardList",
    sortOrder: 9,
    imageUrl:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need help with Ration Card updates / member addition / e-KYC.",
    isActive: true,
  },
  {
    id: "srv-rythu-bharosa",
    title: "Rythu Bharosa (Raiatu Barosha)",
    category: "Welfare & State Services",
    badge: "Farmer Benefit",
    description:
      "Assistance for Andhra Pradesh farmers and landowning families in Kuwait to track YSR Rythu Bharosa / Annadata Sukhibhava and PM-KISAN status.",
    features: [
      "Installment payment disbursement status check",
      "Land record (Pattadar Passbook) & Aadhaar linkage",
      "e-KYC & NPCI bank account seeding verification",
      "PM-KISAN & state farmer benefit troubleshooting",
    ],
    icon: "Sprout",
    sortOrder: 10,
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need help checking Rythu Bharosa / PM-KISAN farmer benefit status.",
    isActive: true,
  },
  {
    id: "srv-driving-licence",
    title: "Driving Licence Services",
    category: "Automobile & Transport",
    badge: "RTA Services",
    description:
      "Indian driving licence renewal, duplicate licence application for lost cards, address changes, and International Driving Permit (IDP) guidance.",
    features: [
      "Expired driving licence renewal assistance",
      "Duplicate DL request for misplaced/damaged cards",
      "Address update on Sarathi portal",
      "International Driving Permit (IDP) documentation",
    ],
    icon: "IdCard",
    sortOrder: 11,
    imageUrl:
      "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need assistance with Indian Driving Licence renewal / duplicate / IDP.",
    isActive: true,
  },
  {
    id: "srv-live-video",
    title: "Live Video Call Support",
    category: "Direct Assistance",
    badge: "1-on-1 Live",
    description:
      "Dedicated 1-on-1 video call session where our team walks you through complex online applications, banking fixes, and portal verifications live.",
    features: [
      "Direct screen share walkthrough",
      "Real-time document review before submission",
      "Telugu, Hindi & English friendly support",
      "Guided troubleshooting for SIM, UPI & portals",
    ],
    icon: "Video",
    sortOrder: 12,
    imageUrl:
      "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I would like to book a 1-on-1 Live Video Call Support session.",
    isActive: true,
  },
  {
    id: "srv-pan-card",
    title: "PAN Card Services",
    category: "PAN Card Services",
    badge: "Govt Verified",
    description:
      "Complete assistance for new PAN Card issuance, name/DOB corrections, parent name updates, lost PAN reprint, and PAN-Aadhaar linking.",
    features: [
      "New PAN card application & fast e-PAN",
      "Name, date of birth & photo corrections",
      "NRI PAN with foreign address support",
      "PAN-Aadhaar linking & lost card reprint",
    ],
    icon: "CreditCard",
    sortOrder: 13,
    imageUrl:
      "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need PAN Card service assistance (new / correction / reprint).",
    isActive: true,
  },
  {
    id: "srv-jio-roaming",
    title: "Jio Network & Kuwait Roaming Setup",
    category: "Telecom & Connectivity",
    badge: "Jio Roaming",
    description:
      "Complete troubleshooting for Jio SIM 'No Service' or network latching failures in Kuwait. Configure manual carrier selection and IR packs.",
    features: [
      "Fix persistent 'No Service' and signal drop issues",
      "Manual Kuwait network latching (Zain / stc / Ooredoo)",
      "Jio International Roaming (IR) pack activation",
      "Wi-Fi Calling & APN configuration support",
    ],
    icon: "Signal",
    sortOrder: 14,
    imageUrl:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! My Jio SIM is showing No Service in Kuwait and I need roaming setup help.",
    isActive: true,
  },
  {
    id: "srv-outgoing-sms",
    title: "Indian SIM Outgoing SMS Resolution",
    category: "Telecom & Connectivity",
    badge: "SMS Solution",
    description:
      "Resolve outgoing SMS failures on Indian SIM cards (Airtel, Vi, Jio) while in Kuwait. Configure SMSC center numbers and roaming SMS packs.",
    features: [
      "SMSC (Message Center Number) check & reset",
      "International outgoing SMS credit pack activation",
      "Fix bank verification & outgoing SMS delivery",
      "Android & iOS carrier settings troubleshooting",
    ],
    icon: "MessageSquare",
    sortOrder: 15,
    imageUrl:
      "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! My Indian SIM cannot send outgoing SMS in Kuwait and needs SMSC/roaming fix.",
    isActive: true,
  },
  {
    id: "srv-otp-delivery",
    title: "Bank & Aadhaar OTP Delivery Support",
    category: "Telecom & Connectivity",
    badge: "OTP Support",
    description:
      "Restoration of incoming OTP delivery from Indian banks (SBI, HDFC, ICICI, etc.), Aadhaar UIDAI, and government portals while residing abroad.",
    features: [
      "Restore delayed or missing bank transactional OTPs",
      "Aadhaar UIDAI verification code delivery",
      "International roaming incoming SMS route check",
      "DND & carrier SMS block verification",
    ],
    icon: "ShieldCheck",
    sortOrder: 16,
    imageUrl:
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I am not receiving Indian Bank / Aadhaar OTPs on my roaming SIM.",
    isActive: true,
  },
  {
    id: "srv-lpg-ekyc",
    title: "LPG Gas e-KYC & Subsidy Assistance",
    category: "Welfare & State Services",
    badge: "LPG Subsidy",
    description:
      "Comprehensive remote guidance for Indian expats to complete mandatory e-KYC for Bharat Gas, HP Gas, and Indane Gas connections.",
    features: [
      "Bharat Gas, HP & Indane portal e-KYC verification",
      "Aadhaar authentication & gas consumer linkage",
      "LPG direct benefit transfer (DBT) subsidy check",
      "Avoid connection suspension & update mobile number",
    ],
    icon: "Flame",
    sortOrder: 17,
    imageUrl:
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80",
    whatsappMessage:
      "Hello! I need help completing LPG Gas e-KYC for Indane / HP / Bharat Gas.",
    isActive: true,
  },
];

// In-memory store used seamlessly when local PostgreSQL is not running.
export interface ServicesFallbackStore {
  services: ServiceItem[];
  contact: ServiceContactConfig;
  limitations: ServiceLimitation[];
  bookings: ServiceBookingItem[];
}

const globalForServices = globalThis as unknown as {
  __rozanaServicesFallback?: ServicesFallbackStore;
};

export function getFallbackStore(): ServicesFallbackStore {
  if (!globalForServices.__rozanaServicesFallback) {
    globalForServices.__rozanaServicesFallback = {
      services: DEFAULT_SERVICES.map((s) => ({ ...s, features: [...s.features] })),
      contact: { ...DEFAULT_CONTACT_CONFIG },
      limitations: DEFAULT_LIMITATIONS.map((l) => ({ ...l })),
      bookings: [],
    };
  }
  return globalForServices.__rozanaServicesFallback;
}
