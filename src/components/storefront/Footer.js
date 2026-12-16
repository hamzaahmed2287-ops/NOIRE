"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, Flame } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { lang } = useLanguage();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 768);
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  const brandName = lang === "ar" ? "نواريه" : "NOIRÉ";

  const exploreLinks = [
    {
      label: lang === "ar" ? "كل الشموع" : "All Candles",
      href: "/shop",
    },
    {
      label: lang === "ar" ? "أجواء المساء" : "Evening Ritual",
      href: "/shop?category=Evening%20Ritual",
    },
    {
      label: lang === "ar" ? "سكينة وبساطة" : "Serene & Minimal",
      href: "/shop?category=Serene%20%26%20Minimal",
    },
    {
      label: lang === "ar" ? "حكايتنا" : "Our Story",
      href: "/our-story",
    },
  ];

  const clientCareLinks = [
    {
      label: lang === "ar" ? "حقيبة التسوق" : "Shopping Cart",
      href: "/cart",
    },
    {
      label: lang === "ar" ? "إتمام الطلب والدفع" : "Checkout & Payment",
      href: "/checkout",
    },
    {
      label: lang === "ar" ? "تواصل معنا" : "Contact Concierge",
      href: "/contact",
    },
  ];

  const linkStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "rgba(247, 242, 234, 0.86)",
    textDecoration: "none",
    fontSize: isMobile ? "13.5px" : "15px",
    lineHeight: 1.7,
    fontWeight: 500,
  };

  return (
    <footer
      style={{
        background:
          "radial-gradient(circle at 15% 15%, rgba(198, 167, 123, 0.16), transparent 42%), linear-gradient(160deg, #210A11 0%, #35131D 58%, #260D15 100%)",
        color: "#F7F2EA",
        borderTop: "1px solid rgba(198, 167, 123, 0.32)",
        width: "100%",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          paddingBlock: isMobile ? "38px" : "74px",
          paddingInline: isMobile ? "18px" : "44px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "minmax(0, 1.5fr) repeat(2, minmax(0, 1fr))",
            gap: isMobile ? "28px" : "52px",
            alignItems: "start",
          }}
        >
          {/* Brand Column */}
          <div style={{ minWidth: 0, boxSizing: "border-box" }}>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                color: "#F7F2EA",
                marginBottom: "14px",
              }}
            >
              <span
                style={{
                  fontSize: isMobile ? "26px" : "36px",
                  fontWeight: 700,
                  letterSpacing: lang === "en" ? "0.18em" : "0",
                  lineHeight: 1.1,
                }}
              >
                {brandName}
              </span>
              <Flame size={isMobile ? 18 : 22} color="#C6A77B" />
            </Link>

            <p
              style={{
                margin: "0 0 18px",
                fontSize: isMobile ? "13.5px" : "15px",
                lineHeight: 1.8,
                color: "rgba(247, 242, 234, 0.82)",
                maxWidth: "430px",
              }}
            >
              {lang === "ar"
                ? "شموع حرفية تُصب يدوياً بدفعات صغيرة في أواني مصقولة بعناية لتمنح مساحتك سكينة وحضوراً لا يُنسى."
                : "Artisanal candles hand-poured in small batches into sculptural vessels crafted to elevate quiet evenings."}
            </p>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: isMobile ? "7px 14px" : "8px 16px",
                borderRadius: "999px",
                backgroundColor: "rgba(198, 167, 123, 0.14)",
                border: "1px solid rgba(198, 167, 123, 0.36)",
                color: "#E8D3B5",
                fontSize: isMobile ? "11.5px" : "12.5px",
                fontWeight: 600,
              }}
            >
              <Sparkles size={14} color="#C6A77B" />
              <span>
                {lang === "ar"
                  ? "شحن مجاني للطلبات فوق 2,500 ج.م"
                  : "Complimentary shipping over 2,500 EGP"}
              </span>
            </div>
          </div>

          {/* Explore Column */}
          <div style={{ minWidth: 0, boxSizing: "border-box" }}>
            <div
              style={{
                fontSize: isMobile ? "11.5px" : "12.5px",
                fontWeight: 700,
                letterSpacing: lang === "en" ? "0.14em" : "0",
                textTransform: "uppercase",
                color: "#C6A77B",
                marginBottom: "14px",
              }}
            >
              {lang === "ar" ? "استكشف" : "Explore"}
            </div>
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} style={linkStyle}>
                    <span>{item.label}</span>
                    <ArrowUpRight size={14} color="#C6A77B" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Care Column */}
          <div style={{ minWidth: 0, boxSizing: "border-box" }}>
            <div
              style={{
                fontSize: isMobile ? "11.5px" : "12.5px",
                fontWeight: 700,
                letterSpacing: lang === "en" ? "0.14em" : "0",
                textTransform: "uppercase",
                color: "#C6A77B",
                marginBottom: "14px",
              }}
            >
              {lang === "ar" ? "خدمة العملاء" : "Client Care"}
            </div>
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {clientCareLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} style={linkStyle}>
                    <span>{item.label}</span>
                    <ArrowUpRight size={14} color="#C6A77B" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            marginTop: isMobile ? "32px" : "52px",
            paddingTop: "22px",
            borderTop: "1px solid rgba(247, 242, 234, 0.16)",
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: isMobile ? "flex-start" : "center",
            justifyContent: "space-between",
            gap: "12px",
            fontSize: isMobile ? "12px" : "13px",
            color: "rgba(247, 242, 234, 0.72)",
          }}
        >
          <span>
            © {new Date().getFullYear()} {brandName}.{" "}
            {lang === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </span>
          <span style={{ color: "#D9C09A" }}>
            {lang === "ar" ? "نوراي" : "Beyond the Flame"}
          </span>
        </div>
      </div>
    </footer>
  );
}