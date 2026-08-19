"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Star,
  ShieldCheck,
  Leaf,
  Package,
  Gift,
  TrendingDown,
  Headphones,
  MapPin,
  Calendar,
  ArrowRight,
} from "lucide-react";

/* ─── Tiny intersection-observer hook for scroll animations ─── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── Animated counter ─── */
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, visible } = useInView(0.3);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = Math.ceil(target / 60);
    const interval = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(interval); }
      else setCount(start);
    }, 20);
    return () => clearInterval(interval);
  }, [visible, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Section wrapper with fade-up animation ─── */
function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Why Choose Us data ─── */
const whyUs = [
  { icon: Star,        title: "Premium Quality", desc: "Carefully sourced dry fruits & imported chocolates that meet the highest standards." },
  { icon: Leaf,        title: "Freshness Guaranteed", desc: "Every product is fresh, authentic, and delivered at peak flavour & nutrition." },
  { icon: Package,     title: "Wide Variety", desc: "Nuts, seeds, Ajwa & Medjool dates, exotic spices, and Gulf-imported chocolates." },
  { icon: TrendingDown,title: "Wholesale & Retail", desc: "Flexible purchasing options for individuals, families, and bulk business orders." },
  { icon: Gift,        title: "Custom Gift Packs", desc: "Elegant hampers for Eid, Diwali, weddings, and every special occasion." },
  { icon: Headphones,  title: "Excellent Service", desc: "Competitive prices and a team always ready to help you find what you need." },
];

export default function AboutPageClient() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream">
      <Navbar />

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative pt-36 pb-0 overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
        <div className="grain absolute inset-0 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left copy */}
            <div className="space-y-7">
              <FadeUp>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans font-bold uppercase tracking-widest" style={{ borderColor: '#7A1C26', color: '#7A1C26', backgroundColor: 'rgba(122,28,38,0.06)' }}>
                  <Calendar className="size-3.5" />
                  Est. 15 March 2021 · India (Guntur) &amp; Kuwait (Abu Halifa)
                </div>
              </FadeUp>

              <FadeUp delay={100}>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display leading-tight text-brand-gold">
                  Welcome to{" "}
                  <span className="block" style={{ color: '#7A1C26' }}>Rozana Global</span>
                </h1>
              </FadeUp>

              <FadeUp delay={200}>
                <p className="text-base sm:text-lg text-brand-brown/70 leading-relaxed max-w-xl">
                  Formerly <strong>City Agencies</strong>, we import the finest dry fruits, nuts,
                  seeds, dates, chocolates, spices, and healthy snacks from Saudi Arabia to
                  India — bringing health, taste, and happiness to every home.
                </p>
              </FadeUp>

              <FadeUp delay={300}>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-sans font-bold text-white transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5 shadow-md"
                    style={{ backgroundColor: '#7A1C26' }}
                  >
                    Shop Now <ArrowRight className="size-4" />
                  </Link>
                  <a
                    href="https://wa.me/916300859856"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-sans font-bold border transition-all duration-200 hover:bg-brand-beige"
                    style={{ borderColor: '#7A1C26', color: '#7A1C26' }}
                  >
                    WhatsApp Us
                  </a>
                </div>
              </FadeUp>
            </div>

            {/* Right hero image */}
            <FadeUp delay={150} className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[4/3]">
                <img
                  src="/images/about_store_interior.png"
                  alt="Rozana Global Premium Dry Fruits Store"
                  className="w-full h-full object-cover"
                />
                {/* Floating badge */}
                <div className="absolute bottom-5 left-5 glass-panel rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg">
                  <div className="size-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(122,28,38,0.12)' }}>
                    <ShieldCheck className="size-5" style={{ color: '#7A1C26' }} />
                  </div>
                  <div>
                    <p className="text-xs font-sans font-bold text-brand-gold">Trusted Since 2021</p>
                    <p className="text-[10px] text-brand-brown/60">Premium Imports · India (Guntur) &amp; Kuwait (Abu Halifa)</p>
                  </div>
                </div>
              </div>
              {/* Decorative blob */}
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, #7A1C26 0%, transparent 70%)' }} />
            </FadeUp>

          </div>
        </div>

        {/* Wave bottom */}
        <div className="mt-20 overflow-hidden leading-none">
          <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none" style={{ height: 60 }}>
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="#E6EDE5" />
          </svg>
        </div>
      </section>

      {/* ═══════════ STATS STRIP ═══════════ */}
      <section className="py-16" style={{ backgroundColor: '#E6EDE5' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: 2021, suffix: "", label: "Year Founded" },
              { value: 500,  suffix: "+", label: "Happy Customers" },
              { value: 100,  suffix: "+", label: "Premium Products" },
              { value: 2,    suffix: " Hubs", label: "India (Guntur) & Kuwait (Abu Halifa)" },
            ].map((stat, i) => (
              <FadeUp key={stat.label} delay={i * 80}>
                <div className="text-center p-5 rounded-2xl bg-brand-cream shadow-sm border border-brand-brown/8">
                  <p className="text-3xl sm:text-4xl font-display font-black" style={{ color: '#7A1C26' }}>
                    <Counter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-xs text-brand-brown/60 font-sans mt-1 uppercase tracking-wider">{stat.label}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ OUR STORY ═══════════ */}
      <section className="py-24 bg-brand-cream overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <FadeUp className="text-center mb-16">
            <p className="text-xs font-sans font-bold uppercase tracking-widest mb-3" style={{ color: '#7A1C26' }}>Our Story</p>
            <h2 className="text-3xl sm:text-4xl font-display text-brand-gold">From City Agencies to Rozana Global</h2>
          </FadeUp>

          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Image: Saudi dates */}
            <FadeUp className="relative">
              <div className="rounded-3xl overflow-hidden shadow-xl aspect-[4/3]">
                <img
                  src="/images/about_saudi_dates.png"
                  alt="Premium Saudi Dates imported by Rozana Global"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Floating label */}
              <div className="absolute -bottom-5 -right-5 bg-brand-cream rounded-2xl px-5 py-4 shadow-lg border border-brand-brown/10 flex items-center gap-3">
                <span className="text-2xl">🇸🇦</span>
                <div>
                  <p className="text-xs font-sans font-bold text-brand-gold">Saudi Arabia → India</p>
                  <p className="text-[10px] text-brand-brown/55">Direct Import · Premium Quality</p>
                </div>
              </div>
              <div className="absolute -top-6 -left-6 size-24 rounded-full border-2 border-dashed opacity-20 pointer-events-none" style={{ borderColor: '#7A1C26' }} />
            </FadeUp>

            {/* Story text */}
            <FadeUp delay={120}>
              <div className="space-y-5 text-brand-brown/75 leading-relaxed text-[15px]">
                <p>
                  Established on <strong className="text-brand-gold">15 March 2021</strong> in the heart of <strong className="text-brand-gold">India, Guntur, Andhra Pradesh</strong>, and with roots in <strong className="text-brand-gold">Kuwait</strong>, our journey as <em>City Agencies</em> — a humble venture driven by a passion for quality and an eye for authenticity.
                </p>
                <p>
                  We import directly from trusted Saudi suppliers, ensuring every product — from velvety Ajwa dates and premium Medjool dates to exotic spices and Gulf-imported chocolates — arrives in India fresh, authentic, and at its finest.
                </p>
                <p>
                  Today, under the name <strong className="text-brand-gold">Rozana Global Dry Fruits &amp; Chocolates</strong>, we have grown into a trusted destination for premium-quality products across Guntur and beyond — serving everyday healthy snackers, festival shoppers, and bulk wholesale buyers alike.
                </p>
                <p>
                  Our dedication to <strong className="text-brand-gold">quality, honest pricing, and reliable service</strong> has earned the trust of hundreds of families who choose us time and again.
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <div className="h-px flex-1 bg-brand-brown/15" />
                  <MapPin className="size-4" style={{ color: '#7A1C26' }} />
                  <span className="text-xs font-sans font-bold text-brand-brown uppercase tracking-wider">Vasavinagar Main Rd, Guntur, India – 522001</span>
                  <div className="h-px flex-1 bg-brand-brown/15" />
                </div>
              </div>
            </FadeUp>

          </div>
        </div>
      </section>

      {/* ═══════════ PRODUCT SHOWCASE ═══════════ */}
      <section className="py-24 overflow-hidden" style={{ backgroundColor: '#1B3B22' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Copy */}
            <FadeUp>
              <div className="space-y-6">
                <p className="text-xs font-sans font-bold uppercase tracking-widest text-white/40">What We Offer</p>
                <h2 className="text-3xl sm:text-4xl font-display text-white">
                  A World of Premium Flavours, Fresh to Your Door
                </h2>
                <p className="text-white/65 text-[15px] leading-relaxed">
                  We source the finest dry fruits, nuts, seeds, dates, spices, and imported chocolates from trusted suppliers — ensuring freshness, nutrition, and authentic taste in every pack.
                </p>
                <ul className="space-y-3">
                  {["Premium Dry Fruits & Nuts", "Authentic Saudi & Gulf Dates", "Exotic Spices & Seeds", "Imported Luxury Chocolates", "Organic Honey & Saffron", "Healthy Snacks & Superfoods"].map(item => (
                    <li key={item} className="flex items-center gap-3 text-sm text-white/70">
                      <span className="size-5 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(122,28,38,0.5)' }}>
                        <svg viewBox="0 0 12 12" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/shop" className="inline-flex items-center gap-2 mt-2 px-6 py-3 rounded-full text-sm font-sans font-bold text-white transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-lg" style={{ backgroundColor: '#7A1C26' }}>
                  Browse All Products <ArrowRight className="size-4" />
                </Link>
              </div>
            </FadeUp>

            {/* Image: Products flatlay */}
            <FadeUp delay={150} className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl aspect-[4/3]">
                <img
                  src="/images/about_products_flatlay.png"
                  alt="Rozana Global premium dry fruits, nuts and dates selection"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 size-28 rounded-full opacity-15 pointer-events-none" style={{ background: 'radial-gradient(circle, #7A1C26 0%, transparent 70%)' }} />
            </FadeUp>

          </div>
        </div>
      </section>

      {/* ═══════════ WHY CHOOSE US ═══════════ */}
      <section className="py-24 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <p className="text-xs font-sans font-bold uppercase tracking-widest mb-3" style={{ color: '#7A1C26' }}>Why Choose Us</p>
            <h2 className="text-3xl sm:text-4xl font-display text-brand-gold">6 Reasons Customers Trust Rozana Global</h2>
            <p className="mt-4 text-brand-brown/60 max-w-xl mx-auto text-[15px]">
              Since 2021, we have been bringing health, taste, and happiness to every home — one premium product at a time.
            </p>
          </FadeUp>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyUs.map((item, i) => (
              <FadeUp key={item.title} delay={i * 70}>
                <div className="group p-7 rounded-2xl border bg-brand-cream hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-brand-brown/10 hover:border-[rgba(122,28,38,0.25)]">
                  <div className="size-12 rounded-xl flex items-center justify-center mb-5 transition-colors" style={{ backgroundColor: 'rgba(122,28,38,0.08)' }}>
                    <item.icon className="size-6" style={{ color: '#7A1C26' }} />
                  </div>
                  <h3 className="text-base font-display font-bold text-brand-gold mb-2">{item.title}</h3>
                  <p className="text-sm text-brand-brown/65 leading-relaxed">{item.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ GIFT PACKS BANNER ═══════════ */}
      <section className="py-24 overflow-hidden" style={{ backgroundColor: '#E6EDE5' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Image: Gift packs */}
            <FadeUp className="relative order-last lg:order-first">
              <div className="rounded-3xl overflow-hidden shadow-xl aspect-[4/3]">
                <img
                  src="/images/about_gift_packs.png"
                  alt="Custom festival gift packs by Rozana Global"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -top-5 -right-5 size-20 rounded-full border-2 border-dashed opacity-25 pointer-events-none" style={{ borderColor: '#7A1C26' }} />
            </FadeUp>

            {/* Copy */}
            <FadeUp delay={120}>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-sans font-bold uppercase tracking-widest" style={{ backgroundColor: 'rgba(122,28,38,0.1)', color: '#7A1C26' }}>
                  <Gift className="size-3.5" /> Festival &amp; Corporate Gifting
                </div>
                <h2 className="text-3xl sm:text-4xl font-display text-brand-gold">
                  Custom Gift Packs for Every Occasion
                </h2>
                <p className="text-brand-brown/70 text-[15px] leading-relaxed">
                  Make every celebration special with our elegantly curated gift hampers. Whether it&apos;s Eid, Diwali, weddings, or corporate events — we craft the perfect premium gift pack tailored to your needs and budget.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {["Eid & Ramadan Hampers", "Diwali Gift Packs", "Wedding Favours", "Corporate Bulk Orders"].map(label => (
                    <div key={label} className="flex items-center gap-2 text-sm text-brand-brown/70">
                      <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: '#7A1C26' }} />
                      {label}
                    </div>
                  ))}
                </div>
                <a
                  href="https://wa.me/916300859856?text=Hi%2C%20I%20would%20like%20to%20order%20a%20custom%20gift%20pack"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-sans font-bold text-white transition-all hover:opacity-90 hover:-translate-y-0.5 shadow-md"
                  style={{ backgroundColor: '#7A1C26' }}
                >
                  Enquire on WhatsApp <ArrowRight className="size-4" />
                </a>
              </div>
            </FadeUp>

          </div>
        </div>
      </section>

      {/* ═══════════ CTA BANNER ═══════════ */}
      <section className="py-20 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #5A0E16 0%, #7A1C26 50%, #9B2335 100%)' }}>
        <div className="grain absolute inset-0 pointer-events-none opacity-[0.04]" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeUp>
            <p className="text-xs font-sans font-bold uppercase tracking-[0.25em] text-white/50 mb-4">Since 2021</p>
            <h2 className="text-3xl sm:text-4xl font-display text-white mb-6">
              Bringing Health, Taste &amp; Happiness to Every Home
            </h2>
            <p className="text-white/65 text-[15px] mb-10 max-w-xl mx-auto">
              One premium product at a time. Join hundreds of happy families across Guntur and beyond who trust Rozana Global for their daily and festive needs.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-sans font-bold bg-white transition-all hover:bg-white/90 hover:-translate-y-0.5 shadow-lg"
                style={{ color: '#7A1C26' }}
              >
                Shop Premium Products <ArrowRight className="size-4" />
              </Link>
              <a
                href="https://wa.me/916300859856"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-sans font-bold border border-white/30 text-white transition-all hover:bg-white/10 hover:-translate-y-0.5"
              >
                WhatsApp: +91 6300 859 856
              </a>
            </div>
          </FadeUp>
        </div>
      </section>

      <Footer />
    </div>
  );
}
