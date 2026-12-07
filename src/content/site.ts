import type { SiteConfig } from "@/types/cms";

export const WHATSAPP_PRIMARY_NUMBER = "94711500907";
export const WHATSAPP_SECONDARY_NUMBER = "94706269669";

export function toTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const international =
    digits.startsWith("0") && digits.length === 10
      ? `94${digits.slice(1)}`
      : digits;
  return `tel:+${international}`;
}

export function buildWhatsAppUrl(
  message?: string,
  phoneNumber: string = WHATSAPP_PRIMARY_NUMBER
): string {
  const base = `https://wa.me/${phoneNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const siteConfig: SiteConfig = {
  brandName: "Insider Sri Lanka",
  instituteName: "Insider Sri Lanka Hotel Management Institute",
  academicCenterName: "Center for Tourism, Hospitality & Environmental Studies",
  navigation: [
    { label: "Home", href: "/" },
    { label: "Courses & Programs", href: "/courses" },
    { label: "Hotels Managed by Insider Sri Lanka", href: "/about#managed-hotels" },
    { label: "Contact", href: "/contact" },
  ],
  headerCta: {
    label: "Enrolment Desk",
    href: "/enroll",
  },
  whatsappPrimaryHref: buildWhatsAppUrl(
    "Hello Insider Sri Lanka Hotel Management Institute, I would like to enquire about your upcoming courses."
  ),
  whatsappDisplayNumber: "071 150 0907",
  secondaryPhoneDisplay: "070 626 9669",
  address: "4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100)",
  regulatoryDisclaimer:
    "Insider Sri Lanka Hotel Management Institute — 4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100). Hotel Booking Platform & Travel Services launching upon completion of statutory and SLTDA registrations.",
};
