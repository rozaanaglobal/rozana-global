"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User } from "lucide-react";
import { useShop } from "@/context/ShopContext";

export default function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency, getCartCount } = useShop();

  const cartCount = getCartCount();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop All", href: "/shop" },
    { name: "About", href: "/about" },
    { name: "Cart", href: "/cart" },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 border border-brand-brown/10 rounded-full items-center gap-6 pl-[300px] pr-6 h-[60px] top-6 bg-brand-cream/90 backdrop-blur-md shadow-lg">
        {/* Logo */}
        <Link href="/" className="absolute left-8 top-1/2 -translate-y-1/2 group select-none flex items-center h-full">
          <img src="/images/logo.png" alt="Rozana Global" className="h-[64px] w-auto object-contain transition-transform group-hover:scale-105" />
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Main Navigation" className="flex items-center gap-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`font-display tracking-widest text-xs px-4.5 py-2 rounded-full uppercase whitespace-nowrap transition-all duration-200 ${
                isActive(link.href)
                  ? "text-brand-cream shadow-sm"
                  : "text-brand-brown hover:text-brand-gold hover:bg-brand-beige/40"
              }`}
              style={isActive(link.href) ? { backgroundColor: '#7A1C26' } : {}}
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/#categories"
            className="font-display tracking-widest text-xs px-4.5 py-2 rounded-full uppercase transition-all duration-200 text-brand-brown hover:text-brand-gold hover:bg-brand-beige/40"
          >
            Categories
          </Link>
          <Link
            href="/#contact"
            className="font-display tracking-widest text-xs px-4.5 py-2 rounded-full uppercase transition-all duration-200 text-brand-brown hover:text-brand-gold hover:bg-brand-beige/40"
          >
            Contact
          </Link>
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

      {/* Mobile Top Bar - Rounded Capsule */}
      <div className="md:hidden fixed top-3 inset-x-4 z-40 h-16 bg-brand-cream/90 backdrop-blur-md border border-brand-brown/10 rounded-full flex items-center justify-between px-4 shadow-sm transition-all">
        <Link href="/" className="flex items-center select-none">
          <img src="/images/logo.png" alt="Rozana Global" className="h-[60px] w-auto object-contain" />
        </Link>

        {/* Currency Toggle - Mobile */}
        <div className="flex items-center border border-brand-brown/15 rounded-full bg-brand-cream p-0.5 shrink-0">
          <button
            onClick={() => setCurrency("INR")}
            className={`px-2 py-1 text-[8px] uppercase tracking-wide font-sans font-black rounded-full transition-all cursor-pointer whitespace-nowrap ${
              currency === "INR"
                ? "text-brand-cream shadow-sm"
                : "bg-transparent text-brand-brown"
            }`}
            style={currency === "INR" ? { backgroundColor: '#7A1C26' } : {}}
          >
            INR
          </button>
          <button
            onClick={() => setCurrency("KWD")}
            className={`px-2 py-1 text-[8px] uppercase tracking-wide font-sans font-black rounded-full transition-all cursor-pointer whitespace-nowrap ${
              currency === "KWD"
                ? "text-brand-cream shadow-sm"
                : "bg-transparent text-brand-brown"
            }`}
            style={currency === "KWD" ? { backgroundColor: '#7A1C26' } : {}}
          >
            KWD
          </button>
        </div>

        <Link
          href="/cart"
          className="relative inline-flex items-center justify-center size-8 rounded-full border border-brand-brown/10 text-brand-brown bg-brand-cream hover:text-brand-gold transition-colors shadow-sm"
          aria-label="Open cart"
        >
          <ShoppingBag className="size-3.5 stroke-[2]" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-gold text-brand-cream font-sans font-bold text-[8px] w-4 h-4 flex items-center justify-center rounded-full border border-brand-cream shadow-sm">
              {cartCount}
            </span>
          )}
        </Link>
      </div>

      {/* Mobile Bottom Navigation - Rounded Pill Style */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm px-4 h-[3.6rem] rounded-full bg-brand-cream/90 border border-brand-brown/10 flex items-center justify-between shadow-lg backdrop-blur-md">
        <Link
          aria-label="Home"
          href="/"
          className={`flex flex-col items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shrink-0 ${
            isActive("/") ? "text-brand-gold bg-brand-beige/50" : "text-brand-brown/60 hover:text-brand-brown"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-[1.1rem]"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>
          <span className="text-[8px] font-sans tracking-wide font-bold mt-0.5">Home</span>
        </Link>

        <Link
          aria-label="Shop"
          href="/shop"
          className={`flex flex-col items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shrink-0 ${
            isActive("/shop") && pathname !== "/shop" ? "text-brand-gold bg-brand-beige/50" : "text-brand-brown/60 hover:text-brand-brown"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[1.1rem]"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span className="text-[8px] font-sans tracking-wide font-medium mt-0.5">Search</span>
        </Link>

        {/* Central Elevated Shop Button - Rounded */}
        <Link
          aria-label="Shop Now"
          href="/shop"
          className="relative -top-3.5 flex flex-col items-center justify-center shrink-0 z-50"
        >
          <div className="flex items-center justify-center size-11 text-brand-cream border border-brand-brown/10 rounded-full shadow-md transition-all duration-200 active:scale-95" style={{ backgroundColor: '#7A1C26' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-4.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </div>
        </Link>

        <Link
          aria-label="Cart"
          href="/cart"
          className={`relative flex flex-col items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shrink-0 ${
            isActive("/cart") ? "text-brand-gold bg-brand-beige/50" : "text-brand-brown/60 hover:text-brand-brown"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[1.1rem]"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          {cartCount > 0 && (
            <span className="absolute top-1.5 right-1.5 bg-brand-gold text-brand-cream font-sans font-bold text-[7px] w-3.5 h-3.5 flex items-center justify-center rounded-full border border-brand-cream shadow-sm">
              {cartCount}
            </span>
          )}
          <span className="text-[8px] font-sans tracking-wide font-medium mt-0.5">Cart</span>
        </Link>

        <a
          href="https://wa.me/916300859856"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Order"
          className="flex flex-col items-center justify-center w-10 h-10 rounded-full text-brand-green hover:text-emerald-700 transition-all duration-300 active:scale-95 shrink-0"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-[1.1rem]"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          <span className="text-[8px] font-sans tracking-wide font-bold mt-0.5">Order</span>
        </a>
      </nav>
    </>
  );
}
