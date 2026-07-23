"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

export default function FestivalPopup() {
  const [popup, setPopup] = useState<{ isActive: boolean; imageUrl: string; linkUrl: string } | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const isDismissed = sessionStorage.getItem("rozana_festival_dismissed");
    if (isDismissed === "true") return;

    // Fetch popup settings
    const fetchPopupSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings?key=FESTIVAL_POPUP_SETTINGS");
        const data = await res.json();
        if (res.ok && data.setting?.value) {
          const parsed = JSON.parse(data.setting.value);
          if (parsed.isActive && parsed.imageUrl) {
            setPopup(parsed);
            // Small delay for better UX before showing popup
            setTimeout(() => setIsOpen(true), 1500);
          }
        }
      } catch (err) {
        console.error("Failed to load festival popup", err);
      }
    };

    fetchPopupSettings();
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem("rozana_festival_dismissed", "true");
  };

  if (!isOpen || !popup) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-brand-brown/60 backdrop-blur-[2px] animate-in fade-in duration-300" 
        onClick={handleDismiss} 
      />
      
      {/* Modal Container */}
      <div className="relative z-10 max-w-md w-full bg-brand-cream border-[3px] border-brand-brown shadow-[8px_8px_0_0_var(--brand-gold)] animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute -top-3 -right-3 z-20 bg-brand-brown text-brand-cream hover:bg-brand-gold p-2 rounded-full border-2 border-brand-cream shadow-md transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Poster Content */}
        {popup.linkUrl ? (
          <Link href={popup.linkUrl} onClick={handleDismiss} className="block group">
            <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] overflow-hidden bg-brand-brown/5">
              <img 
                src={popup.imageUrl} 
                alt="Festival Offer" 
                className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
            <div className="p-4 bg-brand-green group-hover:bg-[#153017] transition-colors border-t-[3px] border-brand-brown text-center">
              <span className="font-heading font-black text-brand-cream tracking-widest uppercase text-sm sm:text-base">
                Shop Now
              </span>
            </div>
          </Link>
        ) : (
          <div>
            <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] overflow-hidden bg-brand-brown/5">
              <img 
                src={popup.imageUrl} 
                alt="Festival Offer" 
                className="w-full h-full object-contain"
              />
            </div>
            <button 
              onClick={handleDismiss}
              className="w-full p-4 bg-brand-green hover:bg-[#153017] transition-colors border-t-[3px] border-brand-brown text-center block cursor-pointer"
            >
              <span className="font-heading font-black text-brand-cream tracking-widest uppercase text-sm sm:text-base">
                Shop Now
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
