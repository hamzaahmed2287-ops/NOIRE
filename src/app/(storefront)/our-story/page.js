"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function OurStoryPage() {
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

  const content = {
    ar: {
      eyebrow: "حكايتنا",
      title: "أبعد من الضوء.",
      p1: "بدأت نواريه من ملاحظة هادئة: أجمل اللحظات داخل أي مساحة تولد عندما يبطئ الزمن. نصمم شموعنا ليس كمجرد مصدر للضوء، بل كقطع ملموسة وتكوينات عطرية تحفظ الذاكرة وتمنح المكان هدوءاً خاصاً.",
      p2: "يُختار كل إناء بعناية فائقة من حيث الاتزان والوزن والحضور الدائم — من الخزف المطفي والعنبر المضلع إلى الزجاج العنابي العميق — وتُصب بدفعات صغيرة من مزيج نباتي نقي.",
      cta: "اكتشف المجموعة",
    },
    en: {
      eyebrow: "OUR STORY",
      title: "Beyond the Flame.",
      p1: "NOIRÉ began with a quiet observation: the finest moments in a space happen when time slows down. We design candles not merely as sources of light, but as tactile objects and scent compositions that anchor memory.",
      p2: "Each vessel is selected for balance, weight, and enduring presence—from matte ceramic and fluted amber to deep burgundy glass—poured in small batches with clean botanical wax blends.",
      cta: "Discover the Collection",
    },
  };

  const t = lang === "ar" ? content.ar : content.en;

  return (
    <section
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
        paddingBlock: isMobile ? "34px" : "64px",
        paddingInline: isMobile ? "18px" : "44px",
        width: "100%",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "minmax(0, 1fr) minmax(0, 1.05fr)",
          gap: isMobile ? "26px" : "52px",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        {/* Text & CTA Column */}
        <div style={{ minWidth: 0, boxSizing: "border-box" }}>
          <div
            style={{
              fontSize: isMobile ? "12.5px" : "13.5px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.15em" : "0",
              color: "#591C2C",
              marginBottom: "10px",
              lineHeight: 1.5,
            }}
          >
            {t.eyebrow}
          </div>

          <h1
            style={{
              fontSize: isMobile ? "31px" : "44px",
              fontWeight: 700,
              color: "#252124",
              margin: "0 0 20px",
              lineHeight: lang === "ar" ? 1.32 : 1.15,
              letterSpacing: "0",
            }}
          >
            {t.title}
          </h1>

          <p
            style={{
              fontSize: isMobile ? "15.5px" : "17px",
              lineHeight: 1.9,
              color: "rgba(37, 33, 36, 0.88)",
              margin: "0 0 18px",
              maxWidth: "580px",
            }}
          >
            {t.p1}
          </p>

          <p
            style={{
              fontSize: isMobile ? "15.5px" : "17px",
              lineHeight: 1.9,
              color: "rgba(37, 33, 36, 0.85)",
              margin: "0 0 28px",
              maxWidth: "580px",
            }}
          >
            {t.p2}
          </p>

          <Link
            href="/shop"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "9px",
              padding: isMobile ? "12px 20px" : "13px 24px",
              borderRadius: "9px",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: isMobile ? "13.5px" : "14.5px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <span>{t.cta}</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Visual Column */}
        <div
          style={{
            minWidth: 0,
            borderRadius: "14px",
            overflow: "hidden",
            border: "1px solid rgba(37, 33, 36, 0.14)",
            backgroundColor: "#EFE8DC",
            aspectRatio: "4 / 3",
            boxSizing: "border-box",
          }}
        >
          <img
            src="/images/products/soleil-citrus.jpg"
            alt={t.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>
      </div>
    </section>
  );
}