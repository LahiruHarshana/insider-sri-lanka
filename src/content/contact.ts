import type { ContactPageContent } from "@/types/cms";
import { homePageContent } from "@/content/home";

export const contactPageContent: ContactPageContent = {
  hero: {
    eyebrow: "Contact",
    headline: "Begin Your Enquiry with Insider Sri Lanka",
    highlightWord: "Insider Sri Lanka",
    intro:
      "Send a general course enquiry or ask about schedules, fees, and campus visits. For enrollment with a payment slip, use the Enrolment Desk.",
  },
  formSection: {
    eyebrow: "01 — Pre-Registration & Enquiry",
    headline: "Send a general course enquiry.",
    intro:
      "Choose a programme or a general topic, complete the form, and send your message to our desk on WhatsApp. Payment slips and enrollment submissions belong on the Enrolment Desk.",
    whatsappNotice:
      "The enquiry is stored with the Enrolment Desk, then sent through WhatsApp before the thank-you confirmation appears.",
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
      "Review Ecotourism, OTA Management, Hotel Management, and Hospitality English, or message our desk directly.",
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
