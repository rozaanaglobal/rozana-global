import React from "react";
import {
  Building2,
  Car,
  ClipboardList,
  CreditCard,
  FileText,
  Flame,
  Globe,
  Headphones,
  IdCard,
  Landmark,
  MessageSquare,
  Radio,
  ShieldCheck,
  Signal,
  Smartphone,
  Sprout,
  Users,
  Video,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Radio,
  Landmark,
  Building2,
  FileText,
  CreditCard,
  Car,
  Users,
  ClipboardList,
  Sprout,
  IdCard,
  Video,
  Signal,
  MessageSquare,
  ShieldCheck,
  Flame,
  Globe,
  Headphones,
};

export function ServiceIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Globe;
  return <Icon className={className} />;
}
