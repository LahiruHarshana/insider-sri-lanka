import type { SiteConfig } from "@/types/cms";

export const WHATSAPP_PRIMARY_NUMBER = "94712366797";
export const WHATSAPP_SECONDARY_NUMBER = "94706269669";

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_PRIMARY_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const siteConfig: SiteConfig = {
  brandName: "Insider Sri Lanka",
  instituteName: "Insider Sri Lanka Hotel Management Institute",
  academicCenterName: "Center for Tourism, Hospitality & Environmental Studies",
  navigation: [
    { label: "Institute", href: "#institute" },
    { label: "Courses", href: "#courses" },
    { label: "Ecosystem", href: "#ecosystem" },
    { label: "Faculty", href: "#faculty" },
  ],
  headerCta: {
    label: "Enrolment Desk",
    href: "#contact",
  },
  whatsappPrimaryHref: buildWhatsAppUrl(
    "Hello Insider Sri Lanka Hotel Management Institute, I would like to enquire about your upcoming courses."
  ),
  whatsappDisplayNumber: "+94 71 236 6797",
  secondaryPhoneDisplay: "+94 70 626 9669",
  address: "4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100)",
  regulatoryDisclaimer:
    "Insider Sri Lanka Hotel Management Institute — 4th Floor, DFCC Building, Bandarawela, Sri Lanka (90100). Hotel Booking Platform & Travel Services launching upon completion of statutory and SLTDA registrations.",
};
