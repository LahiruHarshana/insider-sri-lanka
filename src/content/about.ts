import type { AboutPageContent } from "@/types/cms";
import { homePageContent } from "@/content/home";
import { buildWhatsAppUrl } from "@/content/site";

export const aboutPageContent: AboutPageContent = {
  hero: {
    eyebrow: "About Insider Sri Lanka",
    headline: "Rooted in Bandarawela, Built for Sri Lankan Hospitality",
    highlightWord: "Sri Lankan Hospitality",
    intro:
      "Insider Sri Lanka Hotel Management Institute and the Center for Tourism, Hospitality & Environmental Studies exist to cultivate capable, environmentally conscious hospitality professionals.",
    primaryCta: {
      label: "Explore Our Ecosystem",
      href: "#ecosystem-roadmap",
    },
  },
  institute: {
    ...homePageContent.introduction,
    focusAreas: [
      {
        title: "Hospitality Education",
        description:
          "Structured foundational and professional pathways tailored to real property and guest-service expectations.",
      },
      {
        title: "Eco-Tourism & Sustainability",
        description:
          "Environmental interpretation, responsible destination practices, and nature-led hospitality operations.",
      },
      {
        title: "OTA & Digital Operations",
        description:
          "Practical extranet, rate management, and digital visibility skills for independent hoteliers and villa owners.",
      },
      {
        title: "Hospitality Communication",
        description:
          "Progressive four-level English fluency built specifically for front-of-house, dining, and service leadership.",
      },
    ],
    pendingStatementNote:
      "Formal institutional mission and vision statements remain pending final governance approval and will be published via the CMS once ratified.",
  },
  educationAndIndustry: {
    eyebrow: "02 — Education & Industry",
    headline: "Bridging classroom discipline with real operational readiness.",
    highlightWord: "operational readiness.",
    paragraphs: [
      "Hospitality across Sri Lanka—from highland boutique estates to coastal villas—demands more than textbook theory. Our curriculum pairs live academic instruction with practical extranet workshops, field days, and spoken communication camps.",
      "Every programme is structured so learners build measurable capability in ecological awareness, commercial distribution, and poised guest interaction.",
    ],
    pillars: [
      {
        label: "Practical Field & Camp Components",
        detail:
          "Field workshop days in Eco-Tourism and progressive 1-to-4 day practical camps in Hospitality English.",
      },
      {
        label: "Live Extranet Application",
        detail:
          "Direct hands-on extranet exercises in OTA Management for hoteliers, villa owners, and travel agents.",
      },
    ],
    media: homePageContent.introduction.media,
  },
  ecosystem: homePageContent.ecosystem,
  faculty: homePageContent.faculty,
  contactCta: {
    eyebrow: "05 — Connect With Us",
    headline: "Speak with our Bandarawela Enrolment Desk.",
    intro:
      "Enquire about upcoming cohorts, programme suitability, or campus visits at 4th Floor, DFCC Building, Bandarawela.",
    primaryCta: {
      label: "Go to Enroll & Contact",
      href: "/contact",
    },
    secondaryCta: {
      label: "Message on WhatsApp",
      href: buildWhatsAppUrl(
        "Hello Insider Sri Lanka Hotel Management Institute, I would like to enquire about your programmes."
      ),
      external: true,
    },
  },
};
