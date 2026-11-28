import Link from "next/link";
import { SITE_CONFIG } from "@/utils/siteConfig";
import {
  ShieldCheck,
  Award,
  Lock,
  Mail,
  Phone,
  MapPin,
  FileCheck2,
} from "lucide-react";

const JSON_LD_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: `${SITE_CONFIG.name} by ${SITE_CONFIG.coach}`,
  url: SITE_CONFIG.url,
  email: SITE_CONFIG.email,
  telephone: `+${SITE_CONFIG.phoneRaw}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Skopje",
    addressCountry: "MK",
  },
  founder: {
    "@type": "Person",
    name: SITE_CONFIG.coach,
    jobTitle: "Certified Personal Trainer & Nutrition Coach",
  },
  sameAs: [SITE_CONFIG.instagramUrl],
  priceRange: "$$",
  description:
    "Certified online fitness coaching, structured gym & home training blueprints, and personalized Bulking, Cutting, and Vegan nutrition plans.",
};

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 pb-24 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_SCHEMA) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* TOP TRUST & LICENSE STRIP */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-10 mb-10 border-b border-stone-800/90">
          <div className="flex items-center gap-3 bg-stone-900/80 border border-stone-800 rounded-2xl p-4">
            <div className="w-10 h-10 rounded-xl bg-red-800/20 text-red-500 flex items-center justify-center flex-shrink-0">
              <Award size={20} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-white">
                Certified Coaching
              </p>
              <p className="text-[11px] text-stone-400">
                Licensed Personal Training &amp; Nutrition Methodology
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-stone-900/80 border border-stone-800 rounded-2xl p-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Lock size={19} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-white">
                256-Bit SSL Checkout
              </p>
              <p className="text-[11px] text-stone-400">
                Verified Card, Bank Transfer &amp; USDT Payments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-stone-900/80 border border-stone-800 rounded-2xl p-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-white">
                Verified Digital Platform
              </p>
              <p className="text-[11px] text-stone-400">
                Transparent Policies &amp; Direct Coach Support
              </p>
            </div>
          </div>
        </div>

        {/* MAIN FOOTER COLUMNS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-stone-800/90">
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex flex-col leading-none">
              <span className="text-2xl font-black uppercase tracking-tighter text-white">
                EVOLUTION <span className="text-red-600">BODY</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mt-1">
                by {SITE_CONFIG.coach}
              </span>
            </Link>

            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              Official digital fitness and nutrition platform operated by Coach{" "}
              {SITE_CONFIG.coach}. Structured gym &amp; home programs, macro-based
              meal plans, and 1-on-1 online mentorship worldwide.
            </p>

            <div className="inline-flex items-center gap-2 bg-stone-900 border border-stone-800 rounded-xl px-3.5 py-2 text-[10px] font-bold text-stone-300">
              <FileCheck2 size={14} className="text-red-500 flex-shrink-0" />
              <span>Copyright &amp; Digital Content License • Evolution Body™</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-white">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-stone-400">
              <li>
                <Link href="/#programs" className="hover:text-white transition-colors">
                  Training Programs
                </Link>
              </li>
              <li>
                <Link href="/#programs" className="hover:text-white transition-colors">
                  Nutrition Plans
                </Link>
              </li>
              <li>
                <Link href="/coaching" className="hover:text-white transition-colors">
                  1-on-1 Online Coaching
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-white">
              Legal &amp; Compliance
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-stone-400">
              <li>
                <Link href="/legal#terms" className="hover:text-white transition-colors">
                  Terms of Service &amp; License
                </Link>
              </li>
              <li>
                <Link href="/legal#privacy" className="hover:text-white transition-colors">
                  Privacy Policy (GDPR)
                </Link>
              </li>
              <li>
                <Link href="/legal#refund" className="hover:text-white transition-colors">
                  Digital Delivery &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/legal#disclaimer" className="hover:text-white transition-colors">
                  Health &amp; Fitness Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-white">
              Verified Contact
            </h3>
            <ul className="space-y-3 text-xs text-stone-400">
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-red-500 flex-shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={14} className="text-red-500 flex-shrink-0" />
                <span>{SITE_CONFIG.phoneDisplay} (WhatsApp / Viber)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin size={14} className="text-red-500 flex-shrink-0" />
                <span>Skopje, North Macedonia</span>
              </li>
            </ul>

            <div className="pt-2 flex flex-wrap gap-1.5">
              {["VISA", "Mastercard", "Bank Transfer", "USDT"].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-[9px] font-black uppercase tracking-wider text-stone-300"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM LEGAL DISCLAIMER & COPYRIGHT */}
        <div className="pt-8 space-y-3">
          <p className="text-[11px] text-stone-500 leading-relaxed">
            <strong className="text-stone-400">Health &amp; Content Notice:</strong>{" "}
            All workout programs, videos, and nutrition plans provided on
            Evolution Body are original intellectual property licensed strictly
            for personal, non-commercial use by registered members. Results vary
            based on individual consistency and effort. Consult a licensed
            physician before beginning any new exercise or nutrition program.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-stone-500 pt-2">
            <p>
              © {currentYear} {SITE_CONFIG.name} — {SITE_CONFIG.coach}. All rights
              reserved.
            </p>
            <p className="font-semibold text-stone-400">
              Platform: {SITE_CONFIG.domain}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}