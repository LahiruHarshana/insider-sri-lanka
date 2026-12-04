import type { ContactPageContent } from "@/types/cms";
import { homePageContent } from "@/content/home";

export const contactPageContent: ContactPageContent = {
  hero: {
    eyebrow: "Enroll & Contact",
    headline: "Begin Your Enquiry with Insider Sri Lanka",
    highlightWord: "Insider Sri Lanka",
    intro:
      "Reach our Bandarawela Enrolment Desk for course guidance, schedule confirmation, or early hotel-partner interest.",
  },
  formSection: {
    eyebrow: "01 — Pre-Registration & Enquiry",
    headline: "Prepare your enquiry for WhatsApp.",
    intro:
      "Complete the form below to prepare a structured enquiry message. Once validated, you can review your details and send them directly to our Enrolment Desk via WhatsApp.",
    whatsappNotice:
      "Database persistence is scheduled for a future milestone. Your enquiry is not stored on a server and is sent only when you choose to send the prepared message in WhatsApp.",
  },
  directContact: homePageContent.contact,
  campusLocation: {
    eyebrow: "03 — Campus Location",
    headline: "Visit our Bandarawela campus.",
    address: "4th Floor, DFCC Building, Bandarawela, Sri Lanka",
    postalCode: "90100",
    mapsSearchUrl:
      "https://www.google.com/maps/search/?api=1&query=DFCC+Building+Bandarawela+Sri+Lanka+90100",
    mapsLabel: "Open Address in Google Maps",
    visitNote:
      "Please contact our Enrolment Desk by phone or WhatsApp before visiting so a team member can welcome you.",
  },
  closingCta: {
    eyebrow: "04 — Academic Pathways",
    headline: "Not sure which programme fits your goals?",
    intro:
      "Review full curricula and schedules for Eco-Tourism, OTA Management, and Hospitality English, or message our desk directly.",
    primaryCta: {
      label: "View Courses & Programs",
      href: "/courses",
    },
    secondaryCta: {
      label: "Learn About the Institute",
      href: "/about",
    },
  },
};
