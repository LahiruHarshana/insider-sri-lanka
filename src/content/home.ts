import type { HomePageContent } from "@/types/cms";
import { buildWhatsAppUrl } from "@/content/site";

export const homePageContent: HomePageContent = {
  hero: {
    eyebrow: "Insider Sri Lanka Hotel Management Institute",
    headline: "Building Sri Lanka's Next Generation of Hospitality & Tourism Leaders",
    headlineLines: [
      "Building Sri Lanka's",
      "Next Generation of",
      "Hospitality & Tourism Leaders",
    ],
    supportingCopy:
      "Grounded in the Uva highlands of Bandarawela and guided by the Center for Tourism, Hospitality & Environmental Studies, we prepare hospitality professionals with practical discipline, environmental stewardship, and international service fluency.",
    primaryCta: {
      label: "Explore Courses",
      href: "#courses",
    },
    secondaryCta: {
      label: "WhatsApp Enrolment Desk",
      href: buildWhatsAppUrl(
        "Hello, I would like to enquire about enrolling at Insider Sri Lanka Hotel Management Institute."
      ),
      external: true,
    },
    backgroundMedia: {
      src: "/images/editorial/hero-highlands.jpg",
      alt: "Editorial architectural visual inspired by Sri Lanka's misty hill country hospitality",
      width: 1600,
      height: 900,
      caption: "Editorial Concept — Sri Lankan Highland Hospitality",
      isEditorialConcept: true,
    },
    locationTag: "Bandarawela · Sri Lanka",
  },
  introduction: {
    eyebrow: "01 — The Institute",
    headline: "Where Sri Lankan warmth meets disciplined hospitality scholarship.",
    leadStatement:
      "Insider Sri Lanka Hotel Management Institute is dedicated to elevating service, commercial literacy, and ecological awareness across the island's hospitality sector.",
    bodyParagraphs: [
      "Operating alongside the Center for Tourism, Hospitality & Environmental Studies from our Bandarawela campus, our curriculum is shaped around real industry demands—bridging eco-tourism stewardship, modern digital distribution, and confident guest communication.",
      "Rather than generic theory, each pathway is designed to build poised, capable practitioners ready to serve boutique properties, eco-lodges, and destination enterprises across Sri Lanka.",
    ],
    academicCenterName: "Center for Tourism, Hospitality & Environmental Studies",
    highlights: [
      {
        label: "Academic Focus",
        value: "Hospitality, Eco-Tourism & Service Communication",
      },
      {
        label: "Campus Location",
        value: "4th Floor, DFCC Building, Bandarawela",
      },
      {
        label: "Current Phase",
        value: "Admissions & Academic Programmes Active",
      },
    ],
    media: {
      src: "/images1/hotel-management-cause/503379463_122125758260829722_420002413401692615_n.jpg",
      alt: "Insider Sri Lanka hospitality management cohort and instructors",
      width: 1500,
      height: 1125,
      caption: "Insider Sri Lanka Hospitality Cohort & Practical Training",
      isEditorialConcept: false,
    },
  },
  courses: {
    eyebrow: "02 — Academic Programmes",
    headline: "Focused pathways crafted for modern hospitality careers.",
    intro:
      "Three specialized programmes designed for aspiring practitioners, working hoteliers, and emerging tourism leaders.",
    programs: [
      {
        id: "eco-tourism",
        number: "01",
        slug: "professional-foundation-in-eco-tourism",
        title: "Professional Foundation in Eco-Tourism",
        category: "Environmental & Destination Studies",
        duration: "6 Weeks",
        feeLabel: "Rs. 7,500",
        summary:
          "A structured six-week foundation examining responsible nature-based tourism, biodiversity interpretation, community-centred hospitality, and sustainable destination practices.",
        outcomes: [
          "Principles of ecological stewardship in Sri Lankan tourism",
          "Interpretive guiding and low-impact guest experiences",
          "Community & conservation-aligned hospitality operations",
        ],
        media: {
          src: "/images1/eco-managment-cause/DSC02899.jpg",
          alt: "Eco-Tourism field workshop cohort holding certificates at a forested lodge",
          width: 1500,
          height: 1000,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for Eco-Tourism",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like details on the Professional Foundation in Eco-Tourism (6 weeks, Rs. 7,500)."
        ),
      },
      {
        id: "ota-management",
        number: "02",
        slug: "ota-management-for-hoteliers",
        title: "OTA Management for Hoteliers",
        category: "Hospitality Commerce & Distribution",
        duration: "4 Weeks",
        feeLabel: "Fee not confirmed — enquire",
        summary:
          "A practical four-week programme equipping hoteliers and property teams to manage Online Travel Agency channels, rate parity, inventory positioning, and direct-booking readiness.",
        outcomes: [
          "Channel strategy and listing optimization across major OTAs",
          "Rate integrity, seasonal yield thinking, and calendar control",
          "Guest review management and digital conversion discipline",
        ],
        media: {
          src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.52 PM.jpeg",
          alt: "Hospitality front desk and hotel reception operations practical session",
          width: 1280,
          height: 960,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for OTA Management",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like fee and intake details for OTA Management for Hoteliers (4 weeks)."
        ),
      },
      {
        id: "hospitality-english",
        number: "03",
        slug: "hospitality-english-pathway",
        title: "Hospitality English Pathway",
        category: "Guest Communication & Service Etiquette",
        duration: "Four Levels",
        feeLabel: "Level 1: Rs. 6,000",
        summary:
          "A progressive four-level language and service-communication pathway tailored for front-of-house, food & beverage, and guest relations professionals.",
        outcomes: [
          "Confident, gracious guest reception and telephone etiquette",
          "Service vocabulary for dining, concierge, and housekeeping",
          "Structured progression across four dedicated proficiency levels",
        ],
        media: {
          src: "/images1/hotel-management-cause/500515835_122124366302829722_6141593443721380323_n.jpg",
          alt: "Hospitality lounge communication and guest etiquette training session",
          width: 1500,
          height: 1125,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for Level 1",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like to enquire about the Hospitality English Pathway (Level 1: Rs. 6,000)."
        ),
      },
    ],
  },
  ecosystem: {
    eyebrow: "03 — Our Complete Ecosystem",
    headline: "A measured three-stage vision for Sri Lankan hospitality.",
    intro:
      "Education forms the bedrock of our work. Our digital accommodation and destination initiatives are purposefully sequenced to launch only after statutory and SLTDA registrations are completed.",
    stages: [
      {
        stageNumber: "01",
        title: "Hospitality & Tourism Education",
        status: "active_now",
        statusLabel: "Active Now",
        summary:
          "Our Bandarawela institute and Center for Tourism, Hospitality & Environmental Studies are actively delivering foundational hospitality, eco-tourism, OTA management, and service-language programmes.",
        note: "Enrolment enquiries open via our Bandarawela desk.",
      },
      {
        stageNumber: "02",
        title: "Local Sri Lankan Hotel Booking Platform",
        status: "launching_soon",
        statusLabel: "Launching Soon",
        summary:
          "A dedicated Sri Lankan accommodation discovery and booking platform designed to champion independent hotels, villas, and regional hospitality operators.",
        note: "Launching upon completion of statutory and SLTDA registrations.",
      },
      {
        stageNumber: "03",
        title: "Travel & Destination Management",
        status: "launching_soon",
        statusLabel: "Launching Soon",
        summary:
          "Curated destination management and inbound travel experiences rooted in responsible ecology, local knowledge, and trained hospitality talent.",
        note: "Launching upon completion of statutory and SLTDA registrations.",
      },
    ],
  },
  faculty: {
    eyebrow: "04 — Academic Faculty",
    headline: "Guided by distinguished academic voices.",
    intro:
      "Our programmes bring together respected Sri Lankan scholars and dedicated lecturers committed to ecological integrity and hospitality excellence.",
    members: [
      {
        id: "sarath-kotagama",
        name: "Emeritus Prof. Sarath Kotagama",
        monogram: "SK",
        roleLabel: "Senior Academic Advisor & Scholar",
        focusArea: "Environmental Studies & Eco-Tourism",
        portraitUrl: null,
        bioNote:
          "Academic profile and verified portrait managed via the upcoming faculty directory.",
      },
      {
        id: "wasantha-liyanage",
        name: "Prof. Wasantha Liyanage",
        monogram: "WL",
        roleLabel: "Academic Faculty",
        focusArea: "Tourism & Hospitality Studies",
        portraitUrl: null,
        bioNote:
          "Academic profile and verified portrait managed via the upcoming faculty directory.",
      },
      {
        id: "thashila-yohani",
        name: "Lec. Thashila Yohani",
        monogram: "TY",
        roleLabel: "Lecturer",
        focusArea: "Hospitality & Communication",
        portraitUrl: null,
        bioNote:
          "Academic profile and verified portrait managed via the upcoming faculty directory.",
      },
    ],
    cmsNote:
      "Verified faculty portraits and full academic profiles will be published through our structured CMS directory.",
  },
  contact: {
    eyebrow: "05 — Campus & Enrolment Desk",
    headline: "Begin your conversation with our Bandarawela campus.",
    intro:
      "Speak directly with our enrolment desk for programme guidance, upcoming intake schedules, and campus visits.",
    campusAddress: "4th Floor, DFCC Building, Bandarawela",
    cityRegion: "Sri Lanka",
    postalCode: "90100",
    phones: [
      {
        label: "Primary Enrolment & WhatsApp",
        display: "+94 71 236 6797",
        telHref: "tel:+94712366797",
        whatsappHref: buildWhatsAppUrl(
          "Hello Insider Sri Lanka Hotel Management Institute, I would like to speak with the Enrolment Desk."
        ),
      },
      {
        label: "Academic & General Enquiries",
        display: "+94 70 626 9669",
        telHref: "tel:+94706269669",
        whatsappHref: "https://wa.me/94706269669",
      },
    ],
    primaryCta: {
      label: "Message on WhatsApp",
      href: buildWhatsAppUrl(
        "Hello Insider Sri Lanka Hotel Management Institute, I would like to enquire about courses."
      ),
      external: true,
    },
    secondaryCta: {
      label: "Call +94 71 236 6797",
      href: "tel:+94712366797",
    },
  },
};
