"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Globe } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();
  const cart = useCart?.();
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 768);
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  // إخفاء نيف بار المتجر تماماً داخل لوحة السوبر أدمن
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const activeLang = mounted ? lang : "en";
  const itemCount = mounted
    ? cart?.items?.reduce((acc, item) => acc + (item.quantity || 1), 0) || 0
    : 0;

  const navLinks = [
    { href: "/", label: activeLang === "ar" ? "الرئيسية" : "Home" },
    { href: "/shop", label: activeLang === "ar" ? "المتجر" : "Shop" },
    { href: "/our-story", label: activeLang === "ar" ? "قصتنا" : "Our Story" },
    { href: "/contact", label: activeLang === "ar" ? "تواصل معنا" : "Contact" },
  ];

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 60,
        backgroundColor: "#F7F2EA",
        borderBottom: "1px solid rgba(37, 33, 36, 0.14)",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      {/* Announcement Strip */}
      <div
        style={{
          backgroundColor: "#35131D",
          color: "#F7F2EA",
          textAlign: "center",
          padding: isMobile ? "6px 12px" : "7px 20px",
          fontSize: isMobile ? "10.5px" : "11.5px",
          fontWeight: 500,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          boxSizing: "border-box",
        }}
      >
        {(mounted && t?.announcement) ||
          "Complimentary shipping on orders above 2,500 EGP · Beyond the Flame."}
      </div>

      {/* Main Row */}
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          paddingBlock: isMobile ? "9px" : "12px",
          paddingInline: isMobile ? "14px" : "36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: isMobile ? "8px" : "28px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Brand Logo */}
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "#35131D",
            fontSize: isMobile ? "19px" : "25px",
            fontWeight: 700,
            letterSpacing:
              activeLang === "en" ? (isMobile ? "0.12em" : "0.16em") : "0",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          NOIRÉ
        </Link>

        {/* Desktop Links */}
        {!isMobile && (
          <nav
            aria-label="Primary Navigation"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "32px",
            }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  textDecoration: "none",
                  color: "#252124",
                  fontSize: "14px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Actions: Language + Cart */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: isMobile ? "6px" : "10px",
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={toggleLang}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: isMobile ? "5px 9px" : "6px 13px",
              borderRadius: "8px",
              border: "1px solid rgba(89, 28, 44, 0.35)",
              backgroundColor: "#FCF9F4",
              color: "#35131D",
              fontSize: isMobile ? "11px" : "12px",
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            <Globe size={12.5} color="#591C2C" />
            <span>{activeLang === "ar" ? "English" : "العربية"}</span>
          </button>

          <Link
            href="/cart"
            aria-label="Shopping Bag"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: isMobile ? "5px 9px" : "6px 13px",
              borderRadius: "8px",
              border: "1px solid rgba(37, 33, 36, 0.22)",
              backgroundColor: "#FCF9F4",
              color: "#252124",
              fontSize: isMobile ? "11px" : "12px",
              fontWeight: 700,
              textDecoration: "none",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            <ShoppingBag size={12.5} color="#591C2C" />
            <span>{itemCount}</span>
          </Link>
        </div>
      </div>

      {/* Mobile Links Strip */}
      {isMobile && (
        <nav
          aria-label="Mobile Navigation"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "18px",
            paddingBlock: "6px",
            paddingInline: "12px",
            borderTop: "1px solid rgba(37, 33, 36, 0.08)",
            backgroundColor: "#F2ECE1",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                textDecoration: "none",
                color: "#252124",
                fontSize: "11.5px",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
} 