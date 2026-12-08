import type { CoursesPageContent } from "@/types/cms";
import { homePageContent } from "@/content/home";
import { buildWhatsAppUrl } from "@/content/site";

const basePrograms = homePageContent.courses.programs;

export const coursesPageContent: CoursesPageContent = {
  hero: {
    eyebrow: "Center for Tourism, Hospitality & Environmental Studies",
    headline: "Academic Programmes Crafted for Sri Lankan Hospitality",
    highlightWord: "Sri Lankan Hospitality",
    intro:
      "Four programmes in ecotourism, hotel distribution, hotel management, and hospitality English—delivered with structured live instruction and hands-on workshops.",
    primaryCta: {
      label: "Explore All Programmes",
      href: "#program-overview",
    },
    secondaryCta: {
      label: "WhatsApp Enrolment Desk",
      href: buildWhatsAppUrl(
        "Hello Insider Sri Lanka, I would like to enquire about your academic programmes."
      ),
      external: true,
    },
  },
  overview: {
    eyebrow: "01 — Programme Overview",
    headline: "Four programmes, one disciplined standard.",
    intro:
      "Select a programme below to inspect its full curriculum, live lecture schedule, practical components, and verified fee details.",
  },
  programs: [
    {
      ...basePrograms[0],
      schedule: "Saturday and Monday, 7:30 PM–9:30 PM",
      lectureHours: "20 hours",
      deliveryFormat: "5 online weeks + 1 practical field workshop day",
      facultyNames: [
        "Emeritus Prof. Sarath Kotagama",
        "Prof. Wasantha Liyanage",
        "Lec. Thashila Yohani",
      ],
      ctaHref: buildWhatsAppUrl(
        "Hello Insider Sri Lanka, I would like to enquire about the Professional Foundation in Ecotourism course."
      ),
      intakeNote:
        "Next cohort dates are confirmed directly through the Enrolment Desk.",
      curriculum: [
        {
          number: "01",
          title: "Fundamentals & Principles of Eco-Tourism",
          summary:
            "Core ecological concepts, Sri Lanka's biodiversity context, and the distinction between conventional mass tourism and responsible nature-based travel.",
        },
        {
          number: "02",
          title: "Eco-Tourism Planning, Policy & Destination Management",
          summary:
            "Carrying capacity, conservation-aligned site planning, environmental policy considerations, and destination stewardship.",
        },
        {
          number: "03",
          title: "Sustainable Hospitality & Eco-Lodge Operations",
          summary:
            "Low-impact property operations, resource conservation, waste reduction, and authentic guest service in nature-led properties.",
        },
        {
          number: "04",
          title: "Community-Based Tourism & Nature Interpretation",
          summary:
            "Designing interpretive guest experiences and building equitable, respectful partnerships with surrounding local communities.",
        },
        {
          number: "05",
          title: "Eco-Product Development, Marketing & Business Strategy",
          summary:
            "Positioning authentic eco-tourism experiences responsibly for discerning domestic and international travellers.",
        },
        {
          number: "06",
          title: "Immersive Practical Field Workshop & Final Assessment",
          summary:
            "One dedicated field workshop day applying interpretive guiding, site observation, and assessment principles in practice.",
        },
      ],
    },
    {
      ...basePrograms[1],
      schedule: "Tuesday, 8:00 PM–10:00 PM",
      lectureHours: "8 hours total",
      deliveryFormat: "Theory and live extranet practicals",
      targetAudience: "Hoteliers, villa owners and travel agents",
      ctaHref: buildWhatsAppUrl(
        "Hello Insider Sri Lanka, I would like to enquire about the OTA Management for Hoteliers course."
      ),
      intakeNote:
        "Course fee is Rs. 5,000. Intake dates are confirmed through the Enrolment Desk.",
      curriculum: [
        {
          number: "01",
          title: "Introduction to OTAs & Digital Hospitality",
          summary:
            "How Online Travel Agencies fit into modern Sri Lankan accommodation distribution and guest discovery.",
        },
        {
          number: "02",
          title: "Property Profile Creation & Optimization",
          summary:
            "Structuring property listings, room categories, photography presentation, and accurate amenity descriptions inside extranets.",
        },
        {
          number: "03",
          title: "Rate Management, Pricing & Visibility",
          summary:
            "Managing rate plans, seasonal pricing discipline, availability calendars, and search ranking visibility.",
        },
        {
          number: "04",
          title: "Operations, Guest Service & Review Management",
          summary:
            "Handling bookings cleanly, avoiding overbookings, and responding professionally to guest feedback.",
        },
        {
          number: "05",
          title: "Analytics, Channel Management & Market Growth",
          summary:
            "Reading extranet performance metrics, balancing channel mix, and planning sustainable occupancy growth.",
        },
      ],
    },
    {
      ...basePrograms[2],
      schedule: "Confirmed with the Enrolment Desk",
      deliveryFormat: "Details confirmed with the Enrolment Desk",
      targetAudience: "Hoteliers and property teams",
      ctaHref: buildWhatsAppUrl(
        "Hello Insider Sri Lanka, I would like to enquire about the Hotel Management for Hoteliers course."
      ),
      intakeNote:
        "Course fee is Rs. 15,000. Intake dates are confirmed through the Enrolment Desk.",
      curriculum: [],
    },
    {
      ...basePrograms[3],
      schedule: "Tuesday and Thursday, 8:00 PM–10:00 PM",
      deliveryFormat: "Live interactive sessions + progressive practical camps",
      ctaHref: buildWhatsAppUrl(
        "Hello Insider Sri Lanka, I would like to enquire about the HEP - Hospitality English Pathway course."
      ),
      intakeNote: "Course fee is Rs. 6,000.",
      curriculum: [
        {
          number: "01",
          title: "Front-of-House & Guest Reception Fluency",
          summary:
            "Warm, accurate check-in, telephone etiquette, reservation handling, and polite guest assistance.",
        },
        {
          number: "02",
          title: "Food, Beverage & Concierge Communication",
          summary:
            "Service vocabulary for dining rooms, menu explanations, dietary enquiries, and local guest recommendations.",
        },
        {
          number: "03",
          title: "Operational & Supervisory Correspondence",
          summary:
            "Clear written and spoken coordination across housekeeping, front office, and guest relations teams.",
        },
        {
          number: "04",
          title: "Practical Immersion Camps",
          summary:
            "Progressive 1-day to 4-day practical camps built into each level to reinforce real-world spoken confidence.",
        },
      ],
      levels: [
        {
          levelCode: "Level 1 · A1",
          title: "Hospitality Essentials (A1)",
          duration: "4 weeks",
          liveHours: "16 live hours",
          practicalCamp: "1-day practical camp",
          feeLabel: "Rs. 6,000",
          summary:
            "Foundational hospitality greetings, essential guest interactions, and everyday service vocabulary.",
        },
        {
          levelCode: "Level 2 · A2",
          title: "Service Delivery (A2)",
          duration: "6 weeks",
          practicalCamp: "2-day practical camp",
          feeLabel: "Pathway fee",
          summary:
            "Handling routine guest requests, dining service dialogues, and clear situational responses.",
        },
        {
          levelCode: "Level 3 · B1",
          title: "Professional Operations (B1)",
          duration: "8 weeks",
          practicalCamp: "3-day practical camp",
          feeLabel: "Pathway fee",
          summary:
            "Confident problem-solving, guest complaint resolution, and cross-department coordination.",
        },
        {
          levelCode: "Level 4 · B2",
          title: "Hospitality Leadership (B2)",
          duration: "10 weeks",
          practicalCamp: "4-day practical camp",
          feeLabel: "Pathway fee",
          summary:
            "Executive guest communication, team briefings, and international hospitality leadership fluency.",
        },
      ],
    },
  ],
  scheduleSection: {
    eyebrow: "03 — Schedules & Enrolment",
    headline: "Structured evening and weekend sessions.",
    intro:
      "All programmes are scheduled to accommodate both aspiring entrants and working hospitality professionals.",
    verificationNote:
      "Upcoming cohort start dates are confirmed directly by the Bandarawela Enrolment Desk. No online payment or automatic seat reservation is active.",
  },
};
