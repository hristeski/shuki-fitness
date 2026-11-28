import Link from "next/link";
import { SITE_CONFIG } from "@/utils/siteConfig";
import { ArrowLeft, ShieldCheck, FileText, Lock, AlertCircle } from "lucide-react";

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-evo-surface text-stone-950 py-10 md:py-16 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-stone-500 hover:text-red-800 mb-4"
          >
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <p className="text-[11px] font-black uppercase tracking-widest text-red-800">
            {SITE_CONFIG.name} • Compliance &amp; Licensing
          </p>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mt-1">
            Legal &amp; <span className="text-red-800">Policies</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-2">
            Last updated: November 2026 • Operated by {SITE_CONFIG.name} (
            {SITE_CONFIG.coach}), Skopje, North Macedonia. Contact:{" "}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-red-800 font-bold">
              {SITE_CONFIG.email}
            </a>
          </p>
        </div>

        <section
          id="terms"
          className="scroll-mt-24 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2.5 text-red-800">
            <FileText size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-stone-950">
              1. Terms of Service &amp; Digital Content License
            </h2>
          </div>
          <p className="text-sm text-stone-600 leading-relaxed">
            By creating an account or purchasing a training or nutrition plan on{" "}
            {SITE_CONFIG.name} ({SITE_CONFIG.domain}), you receive a personal,
            non-transferable, non-commercial license to access your purchased
            PDFs, interactive workout schedules, videos, and meal blueprints
            through your My Profile dashboard.
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            Redistribution, reselling, or public sharing of any paid materials
            from {SITE_CONFIG.name} is strictly prohibited under intellectual
            property and copyright law. Access to purchased plans remains active
            for the duration stated on your order (standard 3-month active
            portal access plus downloadable PDF guides).
          </p>
        </section>

        <section
          id="privacy"
          className="scroll-mt-24 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2.5 text-emerald-700">
            <Lock size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-stone-950">
              2. Privacy Policy &amp; Data Protection (GDPR)
            </h2>
          </div>
          <p className="text-sm text-stone-600 leading-relaxed">
            We collect only the information required to provide your account and
            verify orders: your name, email address (managed securely via Clerk
            authentication), order details, and payment confirmation receipts.
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            We never sell, rent, or trade your personal data to third parties.
            All database access is protected with encrypted HTTPS connections
            and server-side authentication. To request deletion of your account
            or order records at any time, email{" "}
            <strong>{SITE_CONFIG.email}</strong>.
          </p>
        </section>

        <section
          id="refund"
          className="scroll-mt-24 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2.5 text-blue-700">
            <ShieldCheck size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-stone-950">
              3. Digital Delivery &amp; Refund Policy
            </h2>
          </div>
          <p className="text-sm text-stone-600 leading-relaxed">
            <strong>Delivery:</strong> Card orders unlock automatically upon
            confirmation. Bank Transfer and USDT Crypto orders are manually
            verified by our team (typically within a few hours, maximum 24
            hours), after which your selected program unlocks automatically in
            My Profile.
          </p>
          <p className="text-sm text-stone-600 leading-relaxed">
            <strong>Refunds:</strong> Due to the instant nature of digital
            downloadable fitness and nutrition guides, purchases are generally
            non-refundable once digital content has been unlocked or downloaded.
            If you made a duplicate payment or experienced a technical issue
            before access was granted, contact us within 7 days at{" "}
            <strong>{SITE_CONFIG.email}</strong> for a full resolution or
            refund.
          </p>
        </section>

        <section
          id="disclaimer"
          className="scroll-mt-24 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2.5 text-amber-600">
            <AlertCircle size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-stone-950">
              4. Health &amp; Fitness Disclaimer
            </h2>
          </div>
          <p className="text-sm text-stone-600 leading-relaxed">
            {SITE_CONFIG.name} provides general fitness training and nutritional
            education designed for healthy adults. Content on this platform does
            not constitute medical advice, diagnosis, or treatment. Always
            consult a qualified healthcare professional before starting any
            exercise regimen or dietary change, especially if you have existing
            injuries or medical conditions.
          </p>
        </section>
      </div>
    </main>
  );
}