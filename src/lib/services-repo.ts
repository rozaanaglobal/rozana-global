import prisma from "@/lib/prisma";
import {
  DEFAULT_CONTACT_CONFIG,
  DEFAULT_LIMITATIONS,
  DEFAULT_SERVICES,
  getFallbackStore,
  ServiceBookingItem,
  ServiceContactConfig,
  ServiceItem,
  ServiceLimitation,
} from "./services-data";

const CONFIG_KEY = "SERVICES_CONFIG";
const LIMITATIONS_KEY = "SERVICES_LIMITATIONS";

function mapDbService(row: {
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
}): ServiceItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    badge: row.badge,
    description: row.description,
    features: Array.isArray(row.features) ? row.features : [],
    icon: row.icon || "Globe",
    sortOrder: row.sortOrder ?? 0,
    imageUrl: row.imageUrl || "",
    whatsappMessage: row.whatsappMessage,
    isActive: row.isActive,
  };
}

function mapDbBooking(row: {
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
  createdAt: Date;
}): ServiceBookingItem {
  return {
    id: row.id,
    serviceId: row.serviceId,
    serviceTitle: row.serviceTitle,
    serviceCategory: row.serviceCategory,
    bookingDate: row.bookingDate,
    slotNumber: row.slotNumber,
    slotLabel: row.slotLabel,
    exactTime: row.exactTime,
    consultationMode: row.consultationMode,
    concern: row.concern,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function ensureServicesSeeded(): Promise<void> {
  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({
      data: DEFAULT_SERVICES.map((s) => ({
        id: s.id,
        title: s.title,
        category: s.category,
        badge: s.badge,
        description: s.description,
        features: s.features,
        icon: s.icon,
        sortOrder: s.sortOrder,
        imageUrl: s.imageUrl,
        whatsappMessage: s.whatsappMessage,
        isActive: s.isActive,
      })),
      skipDuplicates: true,
    });
  }
}

export async function fetchServicesCatalog(includeInactive = false): Promise<ServiceItem[]> {
  try {
    await ensureServicesSeeded();
    const rows = await prisma.service.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.map(mapDbService);
  } catch (err) {
    console.warn("Services DB unavailable, using fallback services store:", err);
    const store = getFallbackStore();
    return [...store.services]
      .filter((s) => includeInactive || s.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function fetchServicesSettings(): Promise<{
  contact: ServiceContactConfig;
  limitations: ServiceLimitation[];
}> {
  try {
    const [cfgRow, limRow] = await Promise.all([
      prisma.globalSetting.findUnique({ where: { key: CONFIG_KEY } }),
      prisma.globalSetting.findUnique({ where: { key: LIMITATIONS_KEY } }),
    ]);

    let contact = { ...DEFAULT_CONTACT_CONFIG };
    if (cfgRow?.value) {
      try {
        contact = { ...DEFAULT_CONTACT_CONFIG, ...JSON.parse(cfgRow.value) };
      } catch {
        // ignore invalid JSON
      }
    }

    let limitations = [...DEFAULT_LIMITATIONS];
    if (limRow?.value) {
      try {
        const parsed = JSON.parse(limRow.value);
        if (Array.isArray(parsed)) limitations = parsed;
      } catch {
        // ignore invalid JSON
      }
    }

    return { contact, limitations };
  } catch (err) {
    console.warn("Services settings DB unavailable, using fallback store:", err);
    const store = getFallbackStore();
    return {
      contact: { ...store.contact },
      limitations: store.limitations.map((l) => ({ ...l })),
    };
  }
}

export async function saveServicesSettings(payload: {
  contact?: Partial<ServiceContactConfig>;
  limitations?: ServiceLimitation[];
}): Promise<{ contact: ServiceContactConfig; limitations: ServiceLimitation[] }> {
  const current = await fetchServicesSettings();
  const nextContact = payload.contact
    ? { ...current.contact, ...payload.contact }
    : current.contact;
  const nextLimitations = payload.limitations ?? current.limitations;

  try {
    await Promise.all([
      prisma.globalSetting.upsert({
        where: { key: CONFIG_KEY },
        update: { value: JSON.stringify(nextContact) },
        create: { key: CONFIG_KEY, value: JSON.stringify(nextContact) },
      }),
      prisma.globalSetting.upsert({
        where: { key: LIMITATIONS_KEY },
        update: { value: JSON.stringify(nextLimitations) },
        create: { key: LIMITATIONS_KEY, value: JSON.stringify(nextLimitations) },
      }),
    ]);
  } catch (err) {
    console.warn("Saving services settings to fallback store:", err);
    const store = getFallbackStore();
    store.contact = nextContact;
    store.limitations = nextLimitations;
  }

  return { contact: nextContact, limitations: nextLimitations };
}

export async function fetchBookedSlotsForDate(date: string): Promise<number[]> {
  try {
    const bookings = await prisma.serviceBooking.findMany({
      where: {
        bookingDate: date,
        status: { not: "CANCELLED" },
      },
      select: { slotNumber: true },
    });
    return Array.from(new Set(bookings.map((b) => b.slotNumber)));
  } catch {
    const store = getFallbackStore();
    return Array.from(
      new Set(
        store.bookings
          .filter((b) => b.bookingDate === date && b.status !== "CANCELLED")
          .map((b) => b.slotNumber)
      )
    );
  }
}

export async function createServiceBooking(input: {
  serviceId?: string | null;
  serviceTitle: string;
  serviceCategory?: string | null;
  bookingDate: string;
  slotNumber: number;
  slotLabel: string;
  exactTime?: string | null;
  consultationMode: string;
  concern: string;
  customerName?: string | null;
  customerPhone?: string | null;
}): Promise<{ booking?: ServiceBookingItem; conflict?: boolean }> {
  try {
    const existing = await prisma.serviceBooking.findFirst({
      where: {
        bookingDate: input.bookingDate,
        slotNumber: input.slotNumber,
        status: { not: "CANCELLED" },
      },
    });
    if (existing) {
      return { conflict: true };
    }

    const created = await prisma.serviceBooking.create({
      data: {
        serviceId: input.serviceId || null,
        serviceTitle: input.serviceTitle,
        serviceCategory: input.serviceCategory || null,
        bookingDate: input.bookingDate,
        slotNumber: input.slotNumber,
        slotLabel: input.slotLabel,
        exactTime: input.exactTime || null,
        consultationMode: input.consultationMode,
        concern: input.concern,
        customerName: input.customerName || null,
        customerPhone: input.customerPhone || null,
        status: "PENDING",
      },
    });
    return { booking: mapDbBooking(created) };
  } catch (err) {
    console.warn("Booking DB unavailable, saving to fallback store:", err);
    const store = getFallbackStore();
    const existing = store.bookings.find(
      (b) =>
        b.bookingDate === input.bookingDate &&
        b.slotNumber === input.slotNumber &&
        b.status !== "CANCELLED"
    );
    if (existing) {
      return { conflict: true };
    }
    const created: ServiceBookingItem = {
      id: `bk-${Date.now()}`,
      serviceId: input.serviceId || null,
      serviceTitle: input.serviceTitle,
      serviceCategory: input.serviceCategory || null,
      bookingDate: input.bookingDate,
      slotNumber: input.slotNumber,
      slotLabel: input.slotLabel,
      exactTime: input.exactTime || null,
      consultationMode: input.consultationMode,
      concern: input.concern,
      customerName: input.customerName || null,
      customerPhone: input.customerPhone || null,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };
    store.bookings.unshift(created);
    return { booking: created };
  }
}

export async function listServiceBookings(): Promise<ServiceBookingItem[]> {
  try {
    const rows = await prisma.serviceBooking.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return rows.map(mapDbBooking);
  } catch {
    return [...getFallbackStore().bookings];
  }
}

export async function updateServiceBookingStatus(
  id: string,
  status: string
): Promise<ServiceBookingItem | null> {
  try {
    const updated = await prisma.serviceBooking.update({
      where: { id },
      data: { status },
    });
    return mapDbBooking(updated);
  } catch {
    const store = getFallbackStore();
    const target = store.bookings.find((b) => b.id === id);
    if (!target) return null;
    target.status = status;
    return target;
  }
}

export async function deleteServiceBooking(id: string): Promise<boolean> {
  try {
    await prisma.serviceBooking.delete({ where: { id } });
    return true;
  } catch {
    const store = getFallbackStore();
    store.bookings = store.bookings.filter((b) => b.id !== id);
    return true;
  }
}

export async function createServiceItem(
  data: Omit<ServiceItem, "id">
): Promise<ServiceItem> {
  try {
    await ensureServicesSeeded();
    const created = await prisma.service.create({
      data: {
        title: data.title,
        category: data.category,
        badge: data.badge,
        description: data.description,
        features: data.features,
        icon: data.icon,
        sortOrder: data.sortOrder,
        imageUrl: data.imageUrl,
        whatsappMessage: data.whatsappMessage,
        isActive: data.isActive,
      },
    });
    return mapDbService(created);
  } catch {
    const store = getFallbackStore();
    const created: ServiceItem = {
      ...data,
      id: `srv-${Date.now()}`,
    };
    store.services.push(created);
    return created;
  }
}

export async function updateServiceItem(
  id: string,
  data: Partial<Omit<ServiceItem, "id">>
): Promise<ServiceItem | null> {
  try {
    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.badge !== undefined ? { badge: data.badge } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.features !== undefined ? { features: data.features } : {}),
        ...(data.icon !== undefined ? { icon: data.icon } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.whatsappMessage !== undefined ? { whatsappMessage: data.whatsappMessage } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    return mapDbService(updated);
  } catch {
    const store = getFallbackStore();
    const idx = store.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    store.services[idx] = { ...store.services[idx], ...data };
    return store.services[idx];
  }
}

export async function deleteServiceItem(id: string): Promise<boolean> {
  try {
    await prisma.service.delete({ where: { id } });
    return true;
  } catch {
    const store = getFallbackStore();
    store.services = store.services.filter((s) => s.id !== id);
    return true;
  }
}
