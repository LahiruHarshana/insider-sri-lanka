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
      src: "/images/editorial/hero-highlands.webp",
      alt: "Editorial architectural visual inspired by Sri Lanka's misty hill country hospitality",
      width: 1600,
      height: 900,
      caption: "Editorial Concept — Sri Lankan Highland Hospitality",
      isEditorialConcept: true,
    },
    locationTag: "Bandarawela · Sri Lanka",
  },
  introduction: {
    eyebrow: "",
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
      src: "/images1/hotel-management-cause/503379463_122125758260829722_420002413401692615_n.webp",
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
      "Four programmes for aspiring practitioners, working hoteliers, and emerging tourism leaders.",
    programs: [
      {
        id: "eco-tourism",
        number: "01",
        slug: "professional-foundation-in-eco-tourism",
        title: "Professional Foundation in Ecotourism",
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
          src: "/images1/eco-managment-cause/DSC02899.webp",
          alt: "Eco-Tourism field workshop cohort holding certificates at a forested lodge",
          width: 1500,
          height: 1000,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for Eco-Tourism",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like details on the Professional Foundation in Ecotourism (Rs. 7,500)."
        ),
      },
      {
        id: "ota-management",
        number: "02",
        slug: "ota-management-for-hoteliers",
        title: "OTA Management for Hoteliers",
        category: "Hospitality Commerce & Distribution",
        duration: "4 Weeks",
        feeLabel: "Rs. 5,000",
        summary:
          "A practical four-week programme equipping hoteliers and property teams to manage Online Travel Agency channels, rate parity, inventory positioning, and direct-booking readiness.",
        outcomes: [
          "Channel strategy and listing optimization across major OTAs",
          "Rate integrity, seasonal yield thinking, and calendar control",
          "Guest review management and digital conversion discipline",
        ],
        media: {
          src: "/images1/hotel-management-cause/WhatsApp Image 2026-08-08 at 1.09.52 PM.webp",
          alt: "Hospitality front desk and hotel reception operations practical session",
          width: 1280,
          height: 960,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for OTA Management",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like details on OTA Management for Hoteliers (Rs. 5,000)."
        ),
      },
      {
        id: "hotel-management",
        number: "03",
        slug: "hotel-management-for-hoteliers",
        title: "Hotel Management for Hoteliers",
        category: "Hospitality Operations",
        duration: "Schedule on enquiry",
        feeLabel: "Rs. 15,000",
        summary:
          "A hotel management programme for hoteliers and property teams. The course fee is Rs. 15,000, and intake dates are confirmed by the Enrolment Desk.",
        outcomes: [
          "For hoteliers and property teams",
          "Course fee Rs. 15,000",
          "Intake dates confirmed by the Enrolment Desk",
        ],
        media: {
          src: "/images1/hotel-management-cause/503606217_122125758560829722_6932149369640580734_n.webp",
          alt: "Hotel management practical training session",
          width: 1500,
          height: 1125,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for Hotel Management",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like details on Hotel Management for Hoteliers (Rs. 15,000)."
        ),
      },
      {
        id: "hospitality-english",
        number: "04",
        slug: "hospitality-english-pathway",
        title: "HEP - Hospitality English Pathway",
        category: "Guest Communication & Service Etiquette",
        duration: "Four Levels",
        feeLabel: "Rs. 6,000",
        summary:
          "A progressive four-level language and service-communication pathway tailored for front-of-house, food & beverage, and guest relations professionals.",
        outcomes: [
          "Confident, gracious guest reception and telephone etiquette",
          "Service vocabulary for dining, concierge, and housekeeping",
          "Structured progression across four dedicated proficiency levels",
        ],
        media: {
          src: "/images1/hotel-management-cause/500515835_122124366302829722_6141593443721380323_n.webp",
          alt: "Hospitality lounge communication and guest etiquette training session",
          width: 1500,
          height: 1125,
          isEditorialConcept: false,
        },
        ctaLabel: "Enquire for HEP",
        ctaHref: buildWhatsAppUrl(
          "Hello, I would like to enquire about HEP - Hospitality English Pathway (Rs. 6,000)."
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
    eyebrow: "04 — Leadership & Academic Faculty",
    headline: "Guided by distinguished academic voices.",
    intro:
      "Insider Sri Lanka is led from the top by our Chairman and supported by respected Sri Lankan scholars and dedicated lecturers committed to ecological integrity and hospitality excellence.",
    members: [
      {
        id: "dilan-sandeepa-rajapaksha",
        name: "Mr. Dilan Sandeepa Rajapaksha",
        monogram: "DR",
        roleLabel: "Chairman",
        focusArea: "Insider Sri Lanka",
        portraitUrl: "/images/faculty/dilan-sandeepa-rajapaksha.webp",
        portraitCrop: { objectPosition: "50% 18%", scale: 1.45 },
        bioNote:
          "Chairman of Insider Sri Lanka, stewarding the institute's hospitality and tourism education vision.",
        profileKind: "leadership",
      },
      {
        id: "sarath-kotagama",
        name: "Emeritus Prof. Sarath Kotagama",
        monogram: "SK",
        roleLabel: "Senior Academic Advisor",
        focusArea: "Environmental Studies & Eco-Tourism",
        portraitUrl: "/images/faculty/sarath-kotagama.webp",
        bioNote:
          "Senior academic advisor for environmental studies and eco-tourism.",
        profileKind: "academic",
      },
      {
        id: "wasantha-liyanage",
        name: "Prof. Wasantha Liyanage",
        monogram: "WL",
        roleLabel: "Academic Faculty",
        focusArea: "Tourism & Hospitality Studies",
        portraitUrl: "/images/faculty/wasantha-liyanage.webp",
        portraitCrop: { objectPosition: "50% 16%", scale: 1.65 },
        bioNote: "Academic faculty for tourism and hospitality studies.",
        profileKind: "academic",
      },
      {
        id: "thashila-yohani",
        name: "Lec. Thashila Yohani",
        monogram: "TY",
        roleLabel: "Lecturer",
        focusArea: "Hospitality & Communication",
        portraitUrl: "/images/faculty/thashila-yohani.webp",
        bioNote: "Lecturer in hospitality and communication.",
        profileKind: "academic",
      },
      {
        id: "damith-wimalasena",
        name: "Mr. Damith Wimalasena",
        monogram: "DW",
        roleLabel: "Lecturer",
        focusArea:
          "Human Resource Management | Personal Development | Professional Grooming | Client Handling & Marketing",
        portraitUrl: "/images/faculty/damith-wimalasena.webp",
        portraitCrop: { objectPosition: "50% 18%", scale: 1.2 },
        bioNote:
          "Lecturer in human resource management, personal development, professional grooming, and client handling and marketing.",
        profileKind: "academic",
      },
      {
        id: "madusha-sanjeewa",
        name: "Mr. Madusha Sanjeewa",
        monogram: "MS",
        roleLabel: "Lecturer",
        focusArea:
          "Luxury Hotel Operations | Guest Relations | Team Leadership",
        portraitUrl: "/images/faculty/madusha-sanjeewa.webp",
        portraitCrop: { objectPosition: "50% 18%", scale: 1.85 },
        bioNote:
          "Hospitality professional with 10+ years of experience in luxury hotel operations, guest relations, and team leadership.",
        profileKind: "academic",
      },
      {
        id: "namal-wijesundara",
        name: "Mr. Namal Wijesundara",
        monogram: "NW",
        roleLabel: "Senior Lecturer",
        focusArea: "Sabaragamuwa University of Sri Lanka",
        portraitUrl: "/images/faculty/namal-wijesundara.webp",
        portraitCrop: { objectPosition: "50% 28%", scale: 1.4 },
        bioNote:
          "Senior Lecturer at Sabaragamuwa University of Sri Lanka.",
        profileKind: "academic",
      },
      {
        id: "anuradha-liyanage",
        name: "Ms. Anuradha Liyanage",
        monogram: "AL",
        roleLabel: "Lecturer",
        focusArea:
          "Hotel Operations | Guest Relations | Tourism & Events Management | Human Resource Management",
        portraitUrl: "/images/faculty/anuradha-liyanage.webp",
        portraitCrop: { objectPosition: "50% 22%", scale: 1.12 },
        bioNote:
          "Lecturer in hotel operations, guest relations, tourism and events management, and human resource management.",
        profileKind: "academic",
      },
    ],
    cmsNote:
      "Faculty portraits are shown with each academic profile.",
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
        display: "071 150 0907",
        telHref: "tel:+94711500907",
        whatsappHref: buildWhatsAppUrl(
          "Hello Insider Sri Lanka Hotel Management Institute, I would like to speak with the Enrolment Desk."
        ),
      },
      {
        label: "Academic & General Enquiries",
        display: "070 626 9669",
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
      label: "Call 071 150 0907",
      href: "tel:+94711500907",
    },
  },
};
