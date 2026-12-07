import type { ActionLink } from "@/types/cms";

export interface EnrollPageContent {
  hero: {
    eyebrow: string;
    headline: string;
    highlightWord: string;
    intro: string;
  };
  coursesSection: {
    eyebrow: string;
    headline: string;
    intro: string;
  };
  formSection: {
    eyebrow: string;
    headline: string;
    intro: string;
    whatsappNotice: string;
  };
  closingCta: {
    eyebrow: string;
    headline: string;
    intro: string;
    primaryCta: ActionLink;
    secondaryCta: ActionLink;
  };
}

export const enrollPageContent: EnrollPageContent = {
  hero: {
    eyebrow: "Enrolment Desk",
    headline: "Explore programmes and submit your enrollment inquiry",
    highlightWord: "enrollment inquiry",
    intro:
      "Browse our published programmes, review full course details, or open the enrollment form with your payment slip when you are ready to register.",
  },
  coursesSection: {
    eyebrow: "01 — Programmes",
    headline: "Choose your programme",
    intro:
      "Each card links to the full programme section on our Courses page, or you can enquire directly from here.",
  },
  formSection: {
    eyebrow: "02 — Enrollment Inquiry",
    headline: "Submit enrollment details and payment slip",
    intro:
      "Upload your payment slip, confirm your programme, and send the completed message to our Enrolment Desk on WhatsApp.",
    whatsappNotice:
      "Your enrollment inquiry is saved after the payment slip upload succeeds, then sent on WhatsApp before the thank-you confirmation appears.",
  },
  closingCta: {
    eyebrow: "03 — Need guidance first?",
    headline: "Have questions before you enroll?",
    intro:
      "Use the Contact page for general enquiries about schedules, fees, or campus visits without uploading a payment slip.",
    primaryCta: {
      label: "Contact",
      href: "/contact",
    },
    secondaryCta: {
      label: "View Courses & Programs",
      href: "/courses",
    },
  },
};