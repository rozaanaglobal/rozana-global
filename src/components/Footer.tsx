"use client";

import React from "react";
import Link from "next/link";
import { Phone, MapPin, MessageSquare, Share2, Send } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: "All Products", href: "/shop" },
    { label: "Dry Fruits", href: "/shop?category=dry-fruits" },
    { label: "Saudi Dates", href: "/shop?category=dates" },
    { label: "Honey & Saffron", href: "/shop?category=honey" },
    { label: "Spices & Masala", href: "/shop?category=spices" },
    { label: "Chocolates", href: "/shop?category=chocolates" },
  ];

  const supportLinks = [
    { label: "Online Indian Services", href: "/services" },
    { label: "About Us", href: "/about" },
    { label: "Shopping Cart", href: "/cart" },
    { label: "Track Order", href: "/#track-order" },
    { label: "WhatsApp Orders", href: "https://wa.me/916300859856", external: true },
    { label: "Admin Login", href: "/admin" },
  ];

  return (
    <footer className="text-white pt-16 pb-20 md:pb-10 font-sans relative overflow-hidden" style={{ backgroundColor: '#1B3B22' }}>
      {/* Grain */}
      <div className="grain absolute inset-0 pointer-events-none opacity-[0.05]"></div>

      {/* Top wave divider */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-14">

          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-1">
            <Link href="/" className="inline-block group">
              <img src="/images/logo.png" alt="Rozana Global" className="h-16 md:h-20 w-auto object-contain transition-opacity group-hover:opacity-90 bg-brand-cream/10 p-2 rounded-xl border border-white/10" />
            </Link>
            <p className="text-sm text-white/55 leading-relaxed max-w-xs">
              Sourcing the finest dry fruits, authentic Saudi dates, organic honey, exotic spices, and Gulf chocolates — delivered fresh to your door.
            </p>
            {/* Social */}
            <div className="flex gap-3 pt-2">
              <a href="https://wa.me/916300859856" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full flex items-center justify-center border border-white/15 text-white/60 hover:text-white hover:border-white/40 transition-all duration-200">
                <MessageSquare className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center border border-white/15 text-white/60 hover:text-white hover:border-white/40 transition-all duration-200">
                <Share2 className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center border border-white/15 text-white/60 hover:text-white hover:border-white/40 transition-all duration-200">
                <Send className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold tracking-[0.2em] uppercase text-white/40 mb-5">Shop</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/65 hover:text-white transition-colors duration-200 hover:translate-x-0.5 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-sm font-bold tracking-[0.2em] uppercase text-white/40 mb-5">Support</h4>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a href={link.href} target="_blank" rel="noopener noreferrer"
                      className="text-sm text-white/65 hover:text-white transition-colors duration-200">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="text-sm text-white/65 hover:text-white transition-colors duration-200">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-5">
            <h4 className="text-sm font-bold tracking-[0.2em] uppercase text-white/40">Contact Us</h4>
            <div className="space-y-4">
              <a href="tel:+916300859856" className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'rgba(122,28,38,0.3)' }}>
                  <Phone className="h-3.5 w-3.5" style={{ color: '#FAA0A0' }} />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">India Order Desk</p>
                  <p className="text-sm text-white/75 group-hover:text-white transition-colors">+91 6300 859 856</p>
                </div>
              </a>
              <a href="tel:+96560663909" className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'rgba(122,28,38,0.3)' }}>
                  <Phone className="h-3.5 w-3.5" style={{ color: '#FAA0A0' }} />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">Kuwait Order Desk</p>
                  <p className="text-sm text-white/75 group-hover:text-white transition-colors">+965 606 63 909</p>
                </div>
              </a>
              <a href="https://wa.me/916300859856" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'rgba(122,28,38,0.3)' }}>
                  <MessageSquare className="h-3.5 w-3.5" style={{ color: '#FAA0A0' }} />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">WhatsApp</p>
                  <p className="text-sm text-white/75 group-hover:text-white transition-colors">Chat with us</p>
                </div>
              </a>
              {/* Kuwait Address */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'rgba(122,28,38,0.3)' }}>
                  <MapPin className="h-3.5 w-3.5" style={{ color: '#FAA0A0' }} />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">🇰🇼 Kuwait Address</p>
                  <p className="text-sm text-white/65 leading-relaxed">
                    Abu Halifa, Block 1<br />
                    Dubai Street, Opp. Majid<br />
                    Old Day Fresh Back Side<br />
                    Building No: 15, F1<br />
                    Kuwait<br />
                    Ph: +965 6066 3909
                  </p>
                </div>
              </div>

              {/* Guntur Address */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: 'rgba(122,28,38,0.3)' }}>
                  <MapPin className="h-3.5 w-3.5" style={{ color: '#FAA0A0' }} />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">🇮🇳 India Office</p>
                  <p className="text-sm text-white/65 leading-relaxed">
                    Vasavinagar Main Road<br />
                    Guntur – 522001, Andhra Pradesh, India<br />
                    Ph: +91 6300 859 856
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-white/35">
          <p>© {currentYear} Rozana Global. All rights reserved. Premium Imported Foods & Essentials.</p>
          <div className="flex gap-6">
            <span className="hover:text-white/60 transition-colors cursor-default">Privacy Policy</span>
            <span className="hover:text-white/60 transition-colors cursor-default">Terms of Use</span>
            <Link href="/admin" className="hover:text-white/60 transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
