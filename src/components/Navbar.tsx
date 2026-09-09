"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User, X } from "lucide-react";
import { useShop } from "@/context/ShopContext";

export default function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency, getCartCount } = useShop();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = getCartCount();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop All", href: "/shop" },
    { name: "About", href: "/about" },
    { name: "Cart", href: "/cart" },
    { name: "Categories", href: "/#categories" },
    { name: "Track Order", href: "/#track-order" },
    { name: "Contact", href: "/#contact" },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* ─── Desktop Header ─── */}
      <header className="hidden md:flex fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 border border-brand-brown/10 rounded-full items-center gap-4 lg:gap-6 pl-[240px] lg:pl-[270px] pr-5 lg:pr-6 h-[60px] top-6 bg-brand-cream/90 backdrop-blur-md shadow-lg">
        {/* Logo */}
        <Link href="/" className="absolute left-6 lg:left-8 top-1/2 -translate-y-1/2 group select-none flex items-center h-full">
          <img src="/images/logo.png" alt="Rozana Global" className="h-[56px] lg:h-[64px] w-auto object-contain transition-transform group-hover:scale-105" />
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Main Navigation" className="flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`font-display tracking-widest text-[11px] lg:text-xs px-3.5 lg:px-4 py-2 rounded-full uppercase whitespace-nowrap transition-all duration-200 ${
                isActive(link.href)
                  ? "text-brand-cream shadow-sm"
                  : "text-brand-brown hover:text-brand-gold hover:bg-brand-beige/40"
              }`}
              style={isActive(link.href) ? { backgroundColor: '#7A1C26' } : {}}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Currency Switcher */}
        <div className="flex items-center border border-brand-brown/15 rounded-full bg-brand-cream p-0.5 shrink-0">
          <button
            onClick={() => setCurrency("INR")}
            className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-sans font-black rounded-full transition-all cursor-pointer whitespace-nowrap ${
              currency === "INR"
                ? "text-brand-cream shadow-sm"
                : "bg-transparent text-brand-brown hover:bg-brand-beige/40"
            }`}
            style={currency === "INR" ? { backgroundColor: '#7A1C26' } : {}}
          >
            INR
          </button>
          <button
            onClick={() => setCurrency("KWD")}
            className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-sans font-black rounded-full transition-all cursor-pointer whitespace-nowrap ${
              currency === "KWD"
                ? "text-brand-cream shadow-sm"
                : "bg-transparent text-brand-brown hover:bg-brand-beige/40"
            }`}
            style={currency === "KWD" ? { backgroundColor: '#7A1C26' } : {}}
          >
            KWD
          </button>
        </div>

        {/* Cart Icon */}
        <Link
          href="/cart"
          className="relative flex items-center justify-center size-9 rounded-full border border-brand-brown/10 bg-brand-cream text-brand-brown hover:bg-brand-brown hover:text-brand-cream transition-colors shadow-sm cursor-pointer"
          aria-label="Open cart"
        >
          <ShoppingBag className="size-4 stroke-[2]" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-brand-gold text-brand-cream font-sans font-bold text-[8px] w-4.5 h-4.5 flex items-center justify-center rounded-full border border-brand-cream shadow-sm">
              {cartCount}
            </span>
          )}
        </Link>

        {/* Admin Access Icon */}
        <Link
          href="/admin"
          className="relative flex items-center justify-center size-9 rounded-full border border-brand-brown/10 bg-brand-cream text-brand-brown hover:bg-brand-brown hover:text-brand-cream transition-colors shadow-sm cursor-pointer"
          title="Admin Dashboard"
        >
          <User className="size-4 stroke-[2]" />
        </Link>
      </header>

      {/* ─── Mobile Top Bar ─── */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-brand-cream/95 backdrop-blur-md border-b border-brand-brown/10 flex items-center justify-between px-4 shadow-sm">
        {/* Logo */}
        <Link href="/" className="flex items-center select-none" onClick={() => setMobileMenuOpen(false)}>
          <img src="/images/logo.png" alt="Rozana Global" className="h-[48px] w-auto object-contain" />
        </Link>

        {/* Right side: cart + hamburger */}
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative flex items-center justify-center size-9 rounded-full border border-brand-brown/10 text-brand-brown bg-brand-cream/80 transition-colors"
            aria-label="Open cart"
          >
            <ShoppingBag className="size-4 stroke-[2]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-gold text-brand-cream font-sans font-bold text-[8px] w-4 h-4 flex items-center justify-center rounded-full border border-brand-cream shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex flex-col items-center justify-center size-9 gap-[5px] rounded-full border border-brand-brown/10 bg-brand-cream/80 text-brand-brown transition-colors active:scale-95"
          >
            <span className="block w-4.5 h-[1.5px] bg-brand-brown rounded-full" />
            <span className="block w-4.5 h-[1.5px] bg-brand-brown rounded-full" />
            <span className="block w-4.5 h-[1.5px] bg-brand-brown rounded-full" />
          </button>
        </div>
      </header>

      {/* ─── Mobile Drawer Overlay ─── */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-brand-brown/40 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ─── Mobile Drawer Panel ─── */}
      <div
        className={`md:hidden fixed top-0 right-0 z-50 h-full w-[75%] max-w-[300px] bg-brand-cream shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-brown/10">
          <Link href="/" onClick={() => setMobileMenuOpen(false)}>
            <img src="/images/logo.png" alt="Rozana Global" className="h-[44px] w-auto object-contain" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="flex items-center justify-center size-8 rounded-full border border-brand-brown/10 text-brand-brown hover:bg-brand-beige/40 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col px-5 py-6 gap-1 overflow-y-auto">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`font-display tracking-widest text-xs px-4 py-3 rounded-xl uppercase transition-all duration-200 ${
                isActive(link.href)
                  ? "text-brand-cream"
                  : "text-brand-brown hover:bg-brand-beige/40"
              }`}
              style={isActive(link.href) ? { backgroundColor: '#7A1C26' } : {}}
            >
              {link.name}
            </Link>
          ))}

          {/* WhatsApp Order */}
          <a
            href="https://wa.me/916300859856"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-emerald-700 hover:bg-emerald-50 transition-colors mt-2"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span className="font-display tracking-widest text-xs uppercase font-bold">Order on WhatsApp</span>
          </a>
        </nav>

        {/* Currency Switcher at Bottom */}
        <div className="px-5 py-5 border-t border-brand-brown/10">
          <p className="text-[9px] uppercase tracking-widest text-brand-brown/40 font-sans font-black mb-2">Currency</p>
          <div className="flex items-center border border-brand-brown/15 rounded-full bg-brand-beige/30 p-0.5 w-fit">
            <button
              onClick={() => { setCurrency("INR"); }}
              className={`px-4 py-1.5 text-[9px] uppercase tracking-wider font-sans font-black rounded-full transition-all cursor-pointer ${
                currency === "INR" ? "text-brand-cream shadow-sm" : "bg-transparent text-brand-brown"
              }`}
              style={currency === "INR" ? { backgroundColor: '#7A1C26' } : {}}
            >
              INR
            </button>
            <button
              onClick={() => { setCurrency("KWD"); }}
              className={`px-4 py-1.5 text-[9px] uppercase tracking-wider font-sans font-black rounded-full transition-all cursor-pointer ${
                currency === "KWD" ? "text-brand-cream shadow-sm" : "bg-transparent text-brand-brown"
              }`}
              style={currency === "KWD" ? { backgroundColor: '#7A1C26' } : {}}
            >
              KWD
            </button>
          </div>
        </div>
      </div>

      {/* Mobile spacer so content doesn't hide under top bar */}
      <div className="md:hidden h-14" />
    </>
  );
}
