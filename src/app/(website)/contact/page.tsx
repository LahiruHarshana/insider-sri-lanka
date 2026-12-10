import { Suspense } from "react";
import Link from "next/link";
import { MapPin, Phone, MessageCircle, ArrowUpRight } from "lucide-react";
import { getContactPageContent } from "@/features/cms/repository";
import { listPublishedCoursesForPublicForms } from "@/features/courses/public-forms";
import { RevealWords } from "@/components/motion/RevealWords";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageJsonLd, publicPageMetadata } from "@/lib/seo/site";

const contactDescription =
  "Enquire about Ecotourism, OTA Management, Hotel Management, and Hospitality English courses or contact the Bandarawela Enrolment Desk at 071 150 0907.";

export const metadata = publicPageMetadata({
  title: "Contact",
  description: contactDescription,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh]" aria-busy="true" aria-live="polite" />
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}

async function ContactPageContent() {
  const [content, courses] = await Promise.all([
    getContactPageContent(),
    listPublishedCoursesForPublicForms(),
  ]);

  return (
    <>
      <JsonLd
        data={buildPageJsonLd({
          path: "/contact",
          title: "Contact",
          description: contactDescription,
          pageType: "ContactPage",
        })}
      />
      {/* SECTION 01 — CONTACT HERO */}
      <section className="relative z-10 px-5 pt-12 pb-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="max-w-3xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-ivory/92">
            <MessageCircle className="h-3.5 w-3.5 text-gold" />
            <span>{content.hero.eyebrow}</span>
          </span>

          <h1 className="font-geist text-[2.15rem] font-medium leading-[1.12] tracking-tighter text-ivory sm:text-5xl lg:text-[3.25rem]">
            <RevealWords
              text={content.hero.headline}
              highlight={content.hero.highlightWord}
              highlightClassName="text-gold-champagne"
              immediate
              delay={0.15}
            />
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/74 sm:text-[15px]">
            {content.hero.intro}
          </p>
        </div>
      </section>

      {/* SECTION 02 & 03 — ENQUIRY FORM & DIRECT CONTACT */}
      <section className="relative z-10 border-t border-white/10 px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Validated WhatsApp-Assisted Form */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                {content.formSection.eyebrow}
              </p>
              <h2 className="mt-2 font-geist text-3xl text-ivory sm:text-4xl">
                {content.formSection.headline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/72">
                {content.formSection.intro}
              </p>
            </div>

            <EnquiryForm
              courses={courses}
              whatsappNotice={content.formSection.whatsappNotice}
            />
          </div>

          {/* Right: Direct Contact & Campus Location */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                02 — Direct Contact
              </p>
              <h2 className="mt-2 font-geist text-3xl text-ivory">
                Direct Contact Desks
              </h2>
            </div>

            <div className="space-y-4">
              {content.directContact.phones.map((phone) => (
                <div
                  key={phone.display}
                  className="glass-panel rounded-2xl p-6 transition-colors hover:bg-white/[0.11]"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                    {phone.label}
                  </p>
                  <p className="mt-1.5 font-geist text-2xl text-ivory">
                    {phone.display}
                  </p>
                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                    <a
                      href={phone.telHref}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-ivory transition-colors hover:bg-white/10 sm:w-auto"
                    >
                      <Phone className="h-3.5 w-3.5 text-gold" />
                      <span>Call Desk</span>
                    </a>
                    <a
                      href={phone.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-medium text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* SECTION 04 — CAMPUS LOCATION */}
            <div className="glass-panel-gold rounded-2xl p-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
                {content.campusLocation.eyebrow}
              </p>
              <h3 className="mt-1.5 font-geist text-2xl text-ivory">
                {content.campusLocation.headline}
              </h3>
              <p className="mt-3 flex items-start gap-2.5 text-sm text-ivory/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  {content.campusLocation.address} (
                  {content.campusLocation.postalCode})
                </span>
              </p>
              <p className="mt-3 text-xs leading-relaxed text-ivory/70">
                {content.campusLocation.visitNote}
              </p>
              <a
                href={content.campusLocation.mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-4 py-2 text-xs font-medium text-gold-champagne transition-colors hover:bg-gold hover:text-forest-night sm:w-auto"
              >
                <span>{content.campusLocation.mapsLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — FINAL CONTACT CTA */}
      <section className="relative z-10 px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="glass-panel rounded-[28px] p-8 text-center sm:p-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-champagne">
            {content.closingCta.eyebrow}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-geist text-3xl text-ivory sm:text-4xl">
            {content.closingCta.headline}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ivory/75">
            {content.closingCta.intro}
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link
              href={content.closingCta.primaryCta.href}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-forest-night transition-transform hover:scale-[1.03] hover:bg-gold-champagne sm:w-auto"
            >
              <span>{content.closingCta.primaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href={content.closingCta.secondaryCta.href}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/5 px-6 py-3 text-sm font-medium text-ivory/90 transition-colors hover:bg-white/10 sm:w-auto"
            >
              <span>{content.closingCta.secondaryCta.label}</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
