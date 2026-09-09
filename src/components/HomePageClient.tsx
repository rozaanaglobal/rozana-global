"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageSquare, ShieldCheck, Truck, Star, Award, Compass, ChevronRight, Leaf, Package, Globe, Phone, MapPin, FileText, Download } from "lucide-react";
import { useShop, Product } from "@/context/ShopContext";
import ProductCard from "./ProductCard";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
}

interface KuwaitBannerData {
  title1?: string;
  title2?: string;
  description?: string;
  stat1Val?: string;
  stat1Label?: string;
  stat2Val?: string;
  stat2Label?: string;
  stat3Val?: string;
  stat3Label?: string;
  whatsapp?: string;
  imageUrl?: string;
  pdfUrl?: string;
  pdfButtonText?: string;
}

interface HeroImageData {
  slide0?: string;
  slide1?: string;
  slide2?: string;
}

interface HomePageProps {
  categories: Category[];
  featuredProducts: Product[];
  globalPromoBanner?: string;
  kuwaitBanner?: KuwaitBannerData | null;
  heroImages?: HeroImageData | null;
}

export default function HomePageClient({ categories, featuredProducts, globalPromoBanner = "🚚 Express Shipping Across India  |  WhatsApp Orders: +91 6300 859 856  |  Ships to Kuwait 🇰🇼", kuwaitBanner, heroImages }: HomePageProps) {
  const { currency } = useShop();
  const [showLoader, setShowLoader] = useState(false);
  const [loaderFadeOut, setLoaderFadeOut] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; color: string; w: number; h: number; delay: number; duration: number; drift: number; rotate: number; shape: string }>>([]);
  const confettiRef = useRef(false);

  // Custom category display order
  const CATEGORY_ORDER = ["honey", "dry-fruits", "dates", "spices", "chocolates", "imported-foods", "perfumes-saffron"];
  const sortedCategories = [...categories].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.slug);
    const bi = CATEGORY_ORDER.indexOf(b.slug);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // ── Confetti on every page load/refresh ──
  useEffect(() => {
    if (confettiRef.current) return;
    confettiRef.current = true;
    const COLORS = ['#7A1C26','#1B3B22','#F4C542','#E87C4E','#4EA7F4','#B44FD4','#F45F8C','#4FD48A','#F4E14F','#D4AF37'];
    const SHAPES = ['rect','circle','ribbon'];
    const pieces = Array.from({ length: 130 }, (_, i) => {
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const base = 6 + Math.random() * 10;
      return {
        id: i,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        w: shape === 'ribbon' ? base * 0.4 : base,
        h: shape === 'ribbon' ? base * 3 : base,
        delay: Math.random() * 700,
        duration: 2000 + Math.random() * 1500,
        drift: -80 + Math.random() * 160,
        rotate: 360 + Math.random() * 720,
        shape,
      };
    });
    setConfetti(pieces);
    const timer = setTimeout(() => setConfetti([]), 4200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const heroSlides = [
    {
      img: heroImages?.slide0 || "/images/hero/dates-saffron.png",
      label: "Saudi Dates & Saffron",
      heading: "Finest Saudi Dates,\nStraight to Your Door",
      sub: "Authentic Ajwa, Mabroom & Safawi dates sourced directly from Madinah farms.",
    },
    {
      img: heroImages?.slide1 || "/images/hero/spices.png",
      label: "Premium Spices",
      heading: "Guntur Spices &\nAromatic Blends",
      sub: "Hand-ground biryani masalas, cardamom, and exotic spice blends for the finest cooking.",
    },
    {
      img: heroImages?.slide2 || "/images/hero/honey.png",
      label: "Pure Wild Honey",
      heading: "100% Pure Honey,\nNature's Gold",
      sub: "Wild-harvested pure honey, rich in flavour and packed with natural goodness.",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const shown = sessionStorage.getItem("rozana_loading_shown");
      if (shown !== "true") {
        queueMicrotask(() => {
          setShowLoader(true);
        });
        // Begin fade out after 500ms
        const fadeTimer = setTimeout(() => {
          setLoaderFadeOut(true);
          // Unmount loader after transition duration (500ms)
          const removeTimer = setTimeout(() => {
            setShowLoader(false);
            sessionStorage.setItem("rozana_loading_shown", "true");
          }, 500);
          return () => clearTimeout(removeTimer);
        }, 500);
        return () => clearTimeout(fadeTimer);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const trustBadges = [
    { icon: <Truck className="h-4 w-4" />, text: "Express Shipping Across India" },
    { icon: <ShieldCheck className="h-4 w-4" />, text: "100% Genuine Imports" },
    { icon: <Globe className="h-4 w-4" />, text: "Ships to Kuwait & India" },
    { icon: <Package className="h-4 w-4" />, text: "Secure Airtight Packaging" },
    { icon: <Leaf className="h-4 w-4" />, text: "Natural & Organic Products" },
    { icon: <Phone className="h-4 w-4" />, text: "WhatsApp Order Support" },
  ];

  const CATEGORY_IMAGES: Record<string, string> = {
    honey: "/images/categories/honey.png",
    "dry-fruits": "/images/categories/dry-fruits.png",
    dates: "/images/categories/dates.png",
    spices: "/images/categories/spices.png",
    chocolates: "/images/categories/chocolates.png",
    "imported-foods": "/images/categories/imported-foods.png",
    "perfumes-saffron": "/images/categories/perfumes-saffron.png",
    default: "/images/categories/honey.png",
  };

  const getCategoryImage = (cat: { slug: string; imageUrl?: string | null }) => {
    const localDefault = CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES["default"];
    if (!cat.imageUrl) return localDefault;
    if (cat.imageUrl.startsWith("/images/categories/") && cat.imageUrl.endsWith(".jpg")) {
      return localDefault;
    }
    return cat.imageUrl;
  };

  const whyChooseUs = [
    {
      icon: <Award className="h-7 w-7" />,
      title: "Premium Quality",
      desc: "Handpicked, grade-A dry fruits, dates and saffron sourced from the world's finest farms.",
    },
    {
      icon: <Compass className="h-7 w-7" />,
      title: "Kuwait Direct",
      desc: "Authentic Gulf chocolates, perfume oils, and premium edibles imported straight from Kuwait.",
    },
    {
      icon: <Truck className="h-7 w-7" />,
      title: "Pan-India Delivery",
      desc: "Dedicated order desk in Guntur, AP. Secure, insured shipping across India and globally.",
    },
    {
      icon: <ShieldCheck className="h-7 w-7" />,
      title: "Trusted & Tested",
      desc: "Double-inspected, vacuum-sealed packaging ensures maximum freshness in every order.",
    },
  ];

  const testimonials = [
    {
      name: "Srinivas Rao",
      role: "Guntur, Andhra Pradesh",
      quote: "The Ajwa dates and Jeedipappu Gold cashews are outstanding — absolutely fresh with premium packaging. My entire family now orders only from Rozana Global.",
      rating: 5,
      avatar: "SR",
    },
    {
      name: "Fatima Al-Mutairi",
      role: "Customer from Kuwait",
      quote: "Amazing service! I ordered customized dry fruit packs and saffron for gifting. They coordinate beautifully over WhatsApp — truly world-class.",
      rating: 5,
      avatar: "FA",
    },
    {
      name: "Anjali Sharma",
      role: "Hyderabad, Telangana",
      quote: "The biryani masala spices completely transformed the flavour of my cooking. So fragrant and pure. Strongly recommend their Spices collection.",
      rating: 5,
      avatar: "AS",
    },
    {
      name: "Mohammed Al-Salem",
      role: "Kuwait City",
      quote: "Quick dispatch, well-packaged, and the quality of dates and honey is exactly like what you get in the Gulf. Will order again without hesitation.",
      rating: 5,
      avatar: "MS",
    },
  ];

  const showcaseItems = [
    {
      name: "Special Ajwa Dates",
      category: "Dates",
      price: currency === "INR" ? "₹1,280" : "KD 3.84",
      desc: "Premium Ajwa dates from Madinah. Dark, soft, and fruity — revered for their health benefits.",
      img: "/images/products/updated dates ajwa.png",
      origin: "🇸🇦 Madinah, Saudi Arabia",
    },
    {
      name: "Jeedipappu Gold Cashews",
      category: "Dry Fruits",
      price: currency === "INR" ? "₹1,080" : "KD 3.47",
      desc: "Premium large-sized golden cashews. Perfectly crunchy, creamy, and packed with nutrition.",
      img: "/images/products/Kaju 1.png",
      origin: "🇮🇳 Guntur Order Desk",
    },
    {
      name: "Natural Wild Honey",
      category: "Honey",
      price: currency === "INR" ? "₹680" : "KD 1.88",
      desc: "100% natural pure honey, harvested from premium quality forest hives. Rich in flavour.",
      img: "/images/products/updated Honey 1.png",
      origin: "🇮🇳 Local Forest Farms",
    },
    {
      name: "Organic Saffron Gold",
      category: "Saffron",
      price: currency === "INR" ? "₹480" : "KD 1.44",
      desc: "100% pure premium saffron threads. Rich flavour and deep golden colour from organic farms.",
      img: "/images/products/updated saffron.png",
      origin: "🌿 Premium Organic",
    },
  ];

  return (
    <>
      {/* ── CONFETTI ── */}
      {confetti.length > 0 && (
        <div className="fixed inset-0 z-[99999] pointer-events-none overflow-hidden">
          <style>{`
            @keyframes confettiFall {
              0%   { opacity: 1; }
              85%  { opacity: 1; }
              100% { opacity: 0; }
            }
          `}</style>
          {confetti.map((p) => (
            <div
              key={p.id}
              style={{
                position: 'absolute',
                left: `${p.x}%`,
                top: '-24px',
                width: p.w,
                height: p.h,
                backgroundColor: p.color,
                borderRadius: p.shape === 'circle' ? '50%' : '2px',
                opacity: 0,
                animation: `confettiFall ${p.duration}ms ease-in ${p.delay}ms forwards`,
                transform: 'translateY(0)',
                transition: `transform ${p.duration}ms ease-in ${p.delay}ms`,
                willChange: 'transform',
              }}
              ref={(el) => {
                if (!el) return;
                const dur = p.duration;
                const delay = p.delay;
                const drift = p.drift;
                const rotate = p.rotate;
                requestAnimationFrame(() => {
                  setTimeout(() => {
                    if (el) el.style.transform = `translateY(110vh) translateX(${drift}px) rotate(${rotate}deg)`;
                  }, delay + 20);
                });
              }}
            />
          ))}
        </div>
      )}

      {/* Startup Loader */}
      {showLoader && (
        <div 
          className={`fixed inset-0 z-[9999] flex items-center justify-center select-none transition-opacity duration-500 ease-out ${loaderFadeOut ? "opacity-0 pointer-events-none" : "opacity-100"}`} 
          style={{ backgroundColor: '#7A1C26' }}
        >
          <div className="flex flex-col items-center gap-6">
            <div className="relative w-32 h-32 animate-[spin_18s_linear_infinite]">
              <svg className="size-full overflow-visible" viewBox="0 0 200 200">
                <defs>
                  <path id="loaderCirclePath" d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" fill="none"></path>
                </defs>
                <text style={{ fontFamily: "'Google Sans', sans-serif", fontSize: '14px' }}>
                  <textPath href="#loaderCirclePath" startOffset="0%" textLength="471">
                    <tspan fill="#FAF8F5" fontWeight="700">ROZANA GLOBAL • PREMIUM IMPORTS • </tspan>
                  </textPath>
                </text>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">🌴</span>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-bold tracking-widest text-white uppercase" style={{ fontFamily: "'Google Sans', sans-serif" }}>
                ROZANA GLOBAL
              </h1>
              <div className="w-24 h-[2px] mx-auto" style={{ backgroundColor: '#FAF8F5', opacity: 0.4 }}></div>
              <p className="text-xs tracking-[0.3em] text-white/70 uppercase" style={{ fontFamily: "'Google Sans', sans-serif" }}>
                Premium Imported Foods
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen flex flex-col bg-brand-cream relative overflow-hidden">
        {/* Subtle background grain */}
        <div className="grain absolute inset-0 pointer-events-none z-0"></div>

        {/* Parallax botanical SVGs */}
        <div
          className="absolute top-48 left-[-80px] w-[350px] h-[350px] opacity-[0.03] pointer-events-none transition-transform duration-700 ease-out select-none hidden lg:block z-0"
          style={{
            color: '#7A1C26',
            transform: `translate(${mousePos.x * -25}px, ${mousePos.y * -25}px) rotate(${mousePos.x * -4}deg)`
          }}
        >
          <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="0.75" className="size-full">
            <path d="M10,110 Q50,70 100,10" /><path d="M25,95 Q5,85 0,90 Q25,95 25,95" />
            <path d="M40,80 Q10,72 5,78 Q40,80 40,80" /><path d="M55,65 Q30,48 25,54 Q55,65 55,65" />
            <path d="M70,50 Q42,38 38,43 Q70,50 70,50" /><path d="M85,35 Q68,20 62,24 Q85,35 85,35" />
          </svg>
        </div>
        <div
          className="absolute top-[60vh] right-[-80px] w-[400px] h-[400px] opacity-[0.03] pointer-events-none transition-transform duration-700 ease-out select-none hidden lg:block z-0"
          style={{
            color: '#1B3B22',
            transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px) rotate(${mousePos.x * 4}deg)`
          }}
        >
          <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="0.75" className="size-full">
            <path d="M10,10 Q50,40 100,105" /><path d="M28,24 Q15,10 8,20 Q22,28 28,24" />
            <path d="M48,44 Q35,32 30,42 Q42,50 48,44" /><path d="M72,70 Q60,60 55,70 Q68,78 72,70" />
          </svg>
        </div>

        {/* Navigation */}
        <Navbar />

        {/* ═══════════════════════════════════════════════
            ANNOUNCEMENT BANNER
        ═══════════════════════════════════════════════ */}
        <div className="md:pt-[110px]">
          <div className="text-brand-cream text-center text-[11px] font-semibold tracking-[0.2em] uppercase py-2.5 px-4 overflow-hidden" style={{ backgroundColor: '#7A1C26' }}>
            <div className="flex animate-marquee whitespace-nowrap group-hover:[animation-play-state:paused]">
            <span className="mx-4 font-black tracking-widest uppercase">
              {globalPromoBanner}
            </span>
            <span className="mx-4 font-black tracking-widest uppercase">
              {globalPromoBanner}
            </span>
            <span className="mx-4 font-black tracking-widest uppercase">
              {globalPromoBanner}
            </span>
          </div>
          </div>
        </div>

        {/* ── QUICK CATEGORY BUBBLE STRIP ── */}
        <div className="bg-brand-cream border-b border-brand-brown/8 py-5">
          <div className="flex items-start justify-center flex-wrap gap-x-6 gap-y-4 px-4 sm:px-8 max-w-5xl mx-auto">
            {sortedCategories.map((cat) => {
              const img = getCategoryImage(cat);
              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="flex flex-col items-center gap-2.5 group cursor-pointer"
                >
                  <div className="relative w-20 h-20 sm:w-[88px] sm:h-[88px] rounded-full overflow-hidden border-2 border-brand-brown/15 group-hover:border-[#7A1C26] transition-all duration-300 group-hover:scale-110 shadow-md bg-brand-beige">
                    <img
                      src={img}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => {
                        const t = e.currentTarget;
                        if (!t.dataset.fallback) {
                          t.dataset.fallback = 'true';
                          t.src = CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES['default'];
                        }
                      }}
                    />
                  </div>
                  <span className="text-[11px] sm:text-[12px] font-bold text-center text-brand-brown/75 group-hover:text-[#7A1C26] transition-colors uppercase tracking-wide leading-tight max-w-[88px]">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <main id="main-content" className="flex-1">

          {/* ═══════════════════════════════════════════════
              HERO SECTION
          ═══════════════════════════════════════════════ */}
          <section className="relative h-[88vh] min-h-[580px] overflow-hidden group/hero">
            {/* Sliding backgrounds */}
            {heroSlides.map((slide, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${heroIndex === idx ? "opacity-100" : "opacity-0"}`}
              >
                <Image
                  src={slide.img}
                  alt={slide.label}
                  fill
                  priority={idx === 0}
                  className="object-cover object-center"
                />
              </div>
            ))}
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent z-10"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 z-10"></div>

            {/* Hero Content */}
            <div className="relative z-20 h-full flex flex-col justify-center px-6 sm:px-12 lg:px-20 max-w-5xl">
              {/* Label pill */}
              <div className="inline-flex items-center gap-2 mb-6 w-fit">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                <span className="text-white/80 text-[10px] font-semibold tracking-[0.3em] uppercase">
                  {heroSlides[heroIndex].label}
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-white font-bold leading-[1.1] tracking-tight mb-5"
                style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)', fontFamily: "'Google Sans', sans-serif" }}>
                {heroSlides[heroIndex].heading.split('\n').map((line, i) => (
                  <span key={i}>{line}{i === 0 && <br />}</span>
                ))}
              </h1>

              {/* Subtext */}
              <p className="text-white/70 text-base sm:text-lg max-w-xl leading-relaxed mb-8 font-normal">
                {heroSlides[heroIndex].sub}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-white font-semibold text-sm px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  style={{ backgroundColor: '#7A1C26' }}
                >
                  Shop Now <ChevronRight className="h-4 w-4" />
                </Link>
                <a
                  href="https://wa.me/916300859856"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/25 text-white font-semibold text-sm px-8 py-3.5 rounded-full hover:bg-white/20 transition-all duration-300"
                >
                  <MessageSquare className="h-4 w-4" /> Order on WhatsApp
                </a>
              </div>

              {/* Hero slide dots */}
              <div className="flex gap-2 mt-10">
                {heroSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHeroIndex(idx)}
                    className={`rounded-full transition-all duration-300 cursor-pointer ${heroIndex === idx ? "w-8 h-2" : "w-2 h-2 bg-white/40"}`}
                    style={heroIndex === idx ? { backgroundColor: '#FAF8F5', width: '2rem', height: '0.5rem' } : {}}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Floating Stamp Badge */}
            <div className="absolute top-10 right-8 md:top-14 md:right-14 z-20 hidden md:block select-none pointer-events-none animate-float-stamp">
              <div className="relative p-3">
                <div className="absolute inset-0 animate-[spin_22s_linear_infinite] group-hover/hero:animate-[spin_10s_linear_infinite] transition-all duration-1000">
                  <svg className="size-28 overflow-visible drop-shadow-md" viewBox="0 0 200 200">
                    <defs>
                      <path id="heroCirclePath" d="M 100, 100 m -94, 0 a 94,94 0 1,1 188,0 a 94,94 0 1,1 -188,0" fill="none"></path>
                    </defs>
                    <text style={{ fontFamily: "'Google Sans', sans-serif", fontSize: '14px' }}>
                      <textPath href="#heroCirclePath" startOffset="0%" textLength="590">
                        <tspan fill="#FAF8F5" fontWeight="700">ROZANA GLOBAL</tspan>
                        <tspan fill="#7A1C26" fontWeight="700"> • PREMIUM IMPORTS • </tspan>
                        <tspan fill="#FAF8F5" fontWeight="700">ROZANA GLOBAL</tspan>
                        <tspan fill="#7A1C26" fontWeight="700"> • PREMIUM IMPORTS • </tspan>
                      </textPath>
                    </text>
                  </svg>
                </div>
                <div className="relative z-10 w-20 h-20 flex items-center justify-center bg-brand-cream rounded-full border border-white/20 shadow-xl group-hover/hero:scale-110 transition-all duration-500">
                  <span className="text-3xl">🌴</span>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              TRUST BADGES STRIP
          ═══════════════════════════════════════════════ */}
          <div className="bg-brand-cream border-y border-brand-brown/10 py-5 overflow-hidden flex">
            <div className="flex items-center gap-10 px-6 w-max animate-marquee">
              {[...trustBadges, ...trustBadges, ...trustBadges, ...trustBadges].map((badge, idx) => (
                <div key={idx} className="flex items-center gap-2.5 shrink-0 text-brand-brown/75 hover:text-brand-brown transition-colors">
                  <div className="shrink-0" style={{ color: '#7A1C26' }}>{badge.icon}</div>
                  <span className="text-xs font-semibold whitespace-nowrap tracking-wide">{badge.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ═══════════════════════════════════════════════
              CATEGORIES SECTION
          ═══════════════════════════════════════════════ */}
          <section id="categories" className="py-20 bg-brand-cream">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Browse Categories</span>
                <h2 className="mt-2 text-3xl sm:text-5xl font-bold text-brand-brown leading-tight">Shop by Category</h2>
                <div className="w-12 h-[3px] mx-auto mt-4 rounded-full" style={{ backgroundColor: '#7A1C26' }}></div>
              </div>

              <div className="flex overflow-x-auto sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                {sortedCategories.map((cat) => {
                  const img = getCategoryImage(cat);
                  return (
                    <div key={cat.id} className="min-w-[40vw] sm:min-w-0 shrink-0 flex">
                      <Link
                        href={`/shop?category=${cat.slug}`}
                        className="group w-full flex flex-col items-center gap-3 p-5 rounded-2xl border border-brand-brown/10 bg-white hover:border-[#7A1C26]/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                      >
                        <div
                          className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden border-2 border-brand-brown/10 group-hover:border-brand-gold/50 group-hover:scale-110 transition-all duration-300 shrink-0 shadow-sm"
                        >
                          <img
                            src={img}
                            alt={cat.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.dataset.fallback) {
                                target.dataset.fallback = "true";
                                const fallback = CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES["default"];
                                if (fallback) {
                                  target.src = fallback;
                                }
                              }
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-bold tracking-wide uppercase text-center text-brand-brown/80 group-hover:text-brand-brown leading-tight">
                          {cat.name}
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              BEST SELLERS SECTION
          ═══════════════════════════════════════════════ */}
          <section className="py-20" style={{ backgroundColor: '#FAF0F1' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Top Rated</span>
                <h2 className="mt-2 text-3xl sm:text-5xl font-bold text-brand-brown">
                  <span className="relative inline-block">
                    Best Sellers
                    <svg className="absolute w-full h-3 -bottom-1 left-0 opacity-80" style={{ color: '#7A1C26' }} viewBox="0 0 100 20" preserveAspectRatio="none">
                      <path d="M0,15 Q40,-5 100,15" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                    </svg>
                  </span>
                </h2>
              </div>

              {featuredProducts.length === 0 ? (
                <div className="text-center py-16 text-brand-brown/40 font-medium">No featured products found.</div>
              ) : (
                <div className="flex flex-col">
                  <div className="mobile-card-grid sm:grid sm:grid-flow-row sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                    {featuredProducts.map((product) => (
                      <div key={product.id} className="w-full">
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex justify-center">
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-white px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                      style={{ backgroundColor: '#7A1C26' }}
                    >
                      View All Products <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              KUWAIT IMPORT BANNER
          ═══════════════════════════════════════════════ */}
          <section className="py-20" style={{ backgroundColor: '#1B3B22' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row items-center gap-14">
                <div className="w-full lg:w-1/2 space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🇰🇼</span>
                    <div className="flex-1 h-[1px] bg-white/20 max-w-[60px]"></div>
                    <span className="text-3xl">🇮🇳</span>
                  </div>
                  <h2 className="text-white font-bold leading-tight text-3xl sm:text-5xl">
                    {kuwaitBanner?.title1 || "Imported from Kuwait,"}<br />
                    <span style={{ color: '#FAF8F5', opacity: 0.8 }}>{kuwaitBanner?.title2 || "Delivered Directly to You"}</span>
                  </h2>
                  <p className="text-white/65 text-base leading-relaxed max-w-md">
                    {kuwaitBanner?.description || "Rozana Global links Indian customers to authentic Gulf products — premium Saudi dates, Gulf chocolates, Axe perfume oils, and more via our direct trade desk."}
                  </p>
                  <div className="flex flex-wrap gap-8">
                    {[
                      { val: kuwaitBanner?.stat1Val || "₹600", label: kuwaitBanner?.stat1Label || "Flat Pack & Ship Charge" },
                      { val: kuwaitBanner?.stat2Val || "100%", label: kuwaitBanner?.stat2Label || "Genuine Import Guarantee" },
                      { val: kuwaitBanner?.stat3Val || "2 Days", label: kuwaitBanner?.stat3Label || "Average Dispatch Time" },
                    ].map((stat, i) => (
                      <div key={i}>
                        <div className="text-2xl font-bold text-white">{stat.val}</div>
                        <div className="text-[10px] text-white/50 uppercase tracking-widest mt-0.5">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <a
                      href={`https://wa.me/${kuwaitBanner?.whatsapp || "916300859856"}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-white px-7 py-3.5 rounded-full hover:bg-[#7A1C26]/90 transition-all duration-300 hover:scale-[1.02] shadow-lg"
                      style={{ backgroundColor: '#7A1C26' }}
                    >
                      <MessageSquare className="h-4 w-4" /> Order via WhatsApp
                    </a>

                    <a
                      href={kuwaitBanner?.pdfUrl || "/Rozana_Global_Product_Catalog.pdf"}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 px-6 py-3.5 rounded-full transition-all duration-300 hover:scale-[1.02] shadow-lg backdrop-blur-sm"
                    >
                      <Download className="h-4 w-4" /> {kuwaitBanner?.pdfButtonText || "Download Catalog (PDF)"}
                    </a>
                  </div>
                </div>
                <div className="w-full lg:w-1/2">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[4/3]">
                    <Image
                      src={kuwaitBanner?.imageUrl || "/images/products/Dates Mabroom saudi.jpg"}
                      alt="Import Banner"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              PRODUCT SHOWCASE STRIP
          ═══════════════════════════════════════════════ */}
          <section className="py-20 bg-brand-cream border-y border-brand-brown/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Editor&apos;s Pick</span>
                <h2 className="mt-2 text-3xl sm:text-5xl font-bold text-brand-brown">
                  <span className="relative inline-block">
                    Our Finest Selection
                    <svg className="absolute w-full h-3 -bottom-1 left-0 opacity-80" style={{ color: '#7A1C26' }} viewBox="0 0 100 20" preserveAspectRatio="none">
                      <path d="M0,15 Q40,-5 100,15" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                    </svg>
                  </span>
                </h2>
              </div>

              <div className="mobile-card-grid sm:grid sm:grid-flow-row sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                {showcaseItems.map((item, idx) => (
                  <div key={idx} className="w-full flex flex-col">
                    <Link href="/shop" className="group relative h-full w-full flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white hover:shadow-xl transition-all duration-500 cursor-pointer">
                      <div className="relative aspect-square overflow-hidden shrink-0">
                        <Image
                          src={item.img}
                          alt={item.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute top-0 right-0">
                          <span className="text-[10px] font-bold tracking-widest uppercase text-white px-3 py-1.5" style={{ backgroundColor: '#D62F3A' }}>
                            BESTSELLER
                          </span>
                        </div>
                      </div>
                      <div className="flex-grow flex flex-col justify-between text-center pt-5">
                        <div className="px-4">
                          <h3 className="font-serif text-[17px] leading-snug mb-2" style={{ color: '#D62F3A' }}>{item.name}</h3>
                          <div className="flex items-center justify-center gap-2 mb-4">
                            <span className="font-bold text-gray-800 text-lg">{item.price}</span>
                          </div>
                        </div>
                        <div className="w-full py-3 text-white text-[11px] font-bold uppercase tracking-widest transition-colors mt-auto" style={{ backgroundColor: '#3e2723' }}>
                          SHOP NOW
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              WHY CHOOSE US
          ═══════════════════════════════════════════════ */}
          <section className="py-20 bg-brand-cream">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16 flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-bold text-[#8b7d6b]">Our promise.</span>
                <div className="relative inline-block mt-1 sm:mt-2 pr-6 sm:pr-8">
                  <h2 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight">
                    <span style={{ color: '#7A1C26' }}>Why Choose</span> <span style={{ color: '#1B3B22' }}>Rozana.</span>
                  </h2>
                  <svg className="absolute -bottom-2 sm:-bottom-4 left-0 w-[95%] h-3 sm:h-5 text-[#D62F3A]" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path d="M2,16 Q50,4 98,14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                  <svg className="absolute right-0 sm:right-0 top-1 sm:top-4 w-6 sm:w-10 h-6 sm:h-10 text-[#D62F3A]" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
                    <path d="M20,30 L60,0" />
                    <path d="M10,60 L60,40" />
                    <path d="M20,90 L60,80" />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {whyChooseUs.map((item, idx) => (
                  <div
                    key={idx}
                    className="group bg-white rounded-2xl p-8 border border-brand-brown/10 hover:border-[#7A1C26]/20 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center gap-4"
                  >
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300"
                      style={{ backgroundColor: '#7A1C26' }}
                    >
                      {item.icon}
                    </div>
                    <h3 className="font-bold text-brand-brown text-lg tracking-wide">{item.title}</h3>
                    <p className="text-sm text-brand-brown/60 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              TESTIMONIALS
          ═══════════════════════════════════════════════ */}
          <section className="py-20 border-t border-brand-brown/10" style={{ backgroundColor: '#FAF0F1' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Customer Love</span>
                <h2 className="mt-2 text-3xl sm:text-5xl font-bold text-brand-brown">What Our Clients Say</h2>
              </div>

              {/* Active testimonial large */}
              <div className="max-w-3xl mx-auto text-center mb-10">
                <div className="bg-white rounded-3xl p-10 shadow-xl border border-brand-brown/10 relative">
                  <div className="text-6xl absolute -top-5 left-10 opacity-20 font-serif" style={{ color: '#7A1C26' }}>&quot;</div>
                  <div className="flex items-center justify-center gap-1 mb-5">
                    {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-brand-brown/80 text-lg leading-relaxed italic mb-6">
                    &quot;{testimonials[activeTestimonial].quote}&quot;
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: '#7A1C26' }}
                    >
                      {testimonials[activeTestimonial].avatar}
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-brand-brown text-sm">{testimonials[activeTestimonial].name}</p>
                      <p className="text-[11px] text-brand-brown/50 tracking-wide">{testimonials[activeTestimonial].role}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Testimonial dots */}
              <div className="flex items-center justify-center gap-3">
                {testimonials.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTestimonial(idx)}
                    className={`rounded-full transition-all duration-300 cursor-pointer ${activeTestimonial === idx ? "w-8 h-2.5" : "w-2.5 h-2.5 bg-brand-brown/20"}`}
                    style={activeTestimonial === idx ? { backgroundColor: '#7A1C26', width: '2rem', height: '0.625rem' } : {}}
                    aria-label={`Testimonial from ${t.name}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              TRACK YOUR ORDER SECTION
          ═══════════════════════════════════════════════ */}
          <section id="track-order" className="py-16 bg-brand-beige/30 border-t border-brand-brown/10 scroll-mt-20 md:scroll-mt-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Shipping</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-brand-brown mb-3">Track Your Order</h2>
              <p className="text-brand-brown/60 text-sm max-w-lg mx-auto mb-10">
                Use the links below to track your shipment with our logistics partners. Enter your tracking number on their portal to get real-time updates.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch">
                {/* TGSRTC Logistics */}
                <a
                  href="https://tgsrtclogistics.co.in/tsrtc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex-1 max-w-xs mx-auto sm:mx-0 flex flex-col items-center gap-4 bg-brand-cream border border-brand-brown/10 rounded-2xl px-6 py-7 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center justify-center size-14 rounded-full border-2 border-brand-brown/10 bg-brand-beige/60 group-hover:border-brand-gold transition-colors duration-300" style={{ borderColor: '#7A1C2620' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6 text-brand-brown">
                      <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-display font-bold text-sm uppercase tracking-widest text-brand-brown group-hover:text-brand-gold transition-colors">TGSRTC Logistics</p>
                    <p className="text-[11px] text-brand-brown/50 mt-1">Telangana State Road Transport</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-cream px-4 py-1.5 rounded-full transition-all group-hover:brightness-110" style={{ backgroundColor: '#7A1C26' }}>
                    Track Now
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-3">
                      <path d="M7 17 17 7M7 7h10v10"/>
                    </svg>
                  </span>
                </a>

                {/* APSRTC Logistics */}
                <a
                  href="https://logistics.apsrtconline.in/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex-1 max-w-xs mx-auto sm:mx-0 flex flex-col items-center gap-4 bg-brand-cream border border-brand-brown/10 rounded-2xl px-6 py-7 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center justify-center size-14 rounded-full border-2 border-brand-brown/10 bg-brand-beige/60 group-hover:border-brand-gold transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6 text-brand-brown">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-display font-bold text-sm uppercase tracking-widest text-brand-brown group-hover:text-brand-gold transition-colors">APSRTC Logistics</p>
                    <p className="text-[11px] text-brand-brown/50 mt-1">Andhra Pradesh State Road Transport</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-cream px-4 py-1.5 rounded-full transition-all group-hover:brightness-110" style={{ backgroundColor: '#7A1C26' }}>
                    Track Now
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-3">
                      <path d="M7 17 17 7M7 7h10v10"/>
                    </svg>
                  </span>
                </a>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════
              CONTACT SECTION
          ═══════════════════════════════════════════════ */}
          <section id="contact" className="py-20 bg-brand-cream border-t border-brand-brown/10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: '#7A1C26' }}>Get in Touch</span>
              <h2 className="mt-2 text-3xl sm:text-5xl font-bold text-brand-brown mb-4">Place Your Order Today</h2>
              <p className="text-brand-brown/60 text-base max-w-xl mx-auto mb-10">
                Reach us via WhatsApp for custom orders, bulk enquiries, wedding packs, or any questions — we respond fast.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
                <a
                  href="https://wa.me/916300859856"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 text-white font-semibold text-sm px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  style={{ backgroundColor: '#7A1C26' }}
                >
                  <MessageSquare className="h-4 w-4" /> Chat on WhatsApp
                </a>
                <a
                  href="tel:+916300859856"
                  className="inline-flex items-center justify-center gap-2 border-2 font-semibold text-sm px-8 py-4 rounded-full transition-all duration-300 hover:bg-brand-brown/5"
                  style={{ borderColor: '#7A1C26', color: '#7A1C26' }}
                >
                  <Phone className="h-4 w-4" /> Call +91 6300 859 856
                </a>
              </div>

              {/* Address Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto text-left">
                {/* Kuwait */}
                <div className="rounded-2xl border border-brand-brown/10 bg-white/60 p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(122,28,38,0.1)' }}>
                      <MapPin className="h-4 w-4" style={{ color: '#7A1C26' }} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#7A1C26' }}>Kuwait Office</p>
                      <p className="text-sm font-bold text-brand-brown">🇰🇼 Abu Halifa, Kuwait</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-brand-brown leading-relaxed pl-12">
                    Block 1, Dubai Street<br />
                    Opp. Majid, Old Day Fresh Back Side<br />
                    Building No: 15, F1<br />
                    Kuwait<br />
                    Ph: +965 6066 3909
                  </p>
                </div>

                {/* Guntur */}
                <div className="rounded-2xl border border-brand-brown/10 bg-white/60 p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(122,28,38,0.1)' }}>
                      <MapPin className="h-4 w-4" style={{ color: '#7A1C26' }} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#7A1C26' }}>India Office</p>
                      <p className="text-sm font-bold text-brand-brown">🇮🇳 Guntur, Andhra Pradesh, India</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-brand-brown leading-relaxed pl-12">
                    Vasavinagar Main Road<br />
                    Guntur – 522001, Andhra Pradesh, India<br />
                    Ph: +91 6300 859 856
                  </p>
                </div>
              </div>
            </div>
          </section>

        </main>

        {/* WhatsApp Floating Button */}
        <a
          href="https://wa.me/916300859856"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex fixed bottom-6 right-6 z-40 text-white p-4 rounded-full shadow-xl items-center justify-center transition-all duration-300 hover:scale-110"
          style={{ backgroundColor: '#25D366' }}
          title="Order via WhatsApp"
        >
          <MessageSquare className="h-6 w-6" />
        </a>

        <Footer />
      </div>
    </>
  );
}
