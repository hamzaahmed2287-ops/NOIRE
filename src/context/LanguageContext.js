"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export const translations = {
  en: {
    announcement:
      "Complimentary shipping on orders above 2,500 EGP · Beyond the Flame.",
    badge: "SMALL-BATCH ARTISANAL POUR",
    heroTitle: "Sculpted Light & Quiet Scent.",
    heroDesc:
      "Hand-poured candles crafted in small batches inside tactile ceramic and tinted glass vessels.",
    exploreCollection: "Explore Collection",
    ourCraft: "Our Craft",
    featuredEdition: "SIGNATURE EDITION",
    featuredName: "Velours Burgundy Noir",
    currency: "EGP",
    val1Title: "Natural Wax Blend",
    val1Desc: "Clean, even burn for calm spaces.",
    val2Title: "Reusable Vessels",
    val2Desc: "Designed to stay long after the flame.",
    val3Title: "Careful Dispatch",
    val3Desc: "Protective packaging across Egypt.",
    curatedEyebrow: "CURATED SELECTION",
    signatureTitle: "Signature Candles",
    viewAll: "View All",
    archiveEyebrow: "THE ARCHIVE",
    archiveTitle: "Crafted Moods",
    archiveDesc: "Explore scents shaped by time of day and atmosphere.",
    discover: "Discover",
    catalogueEyebrow: "NOIRÉ CATALOGUE",
    catalogueTitle: "The Candle Collection",
    allCandles: "All Candles",
    sereneMinimal: "Serene & Minimal",
    eveningRitual: "Evening Ritual",
    citrusBotanical: "Citrus & Botanical",
    warmAmberSpice: "Warm Amber & Spice",
    searchPlaceholder: "Search scent or name...",
    sortFeatured: "Featured",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    resetFilters: "Reset",
    noResults: "No candles match your current search or filter.",
    showAll: "Show All Candles",
    addToBag: "Add to Bag",
    addedToBag: "Added to Bag",
  },
  ar: {
    announcement: "شحن مجاني للطلبات فوق 2,500 ج.م · ما وراء اللهب.",
    badge: "صُبّ يدوياً بدفعات محدودة",
    heroTitle: "ضوء هادئ وعطر يترك أثراً.",
    heroDesc:
      "شموع تُصب يدوياً بدفعات صغيرة في أواني خزفية وزجاجية مصقولة بعناية لتمنح مساحتك سكينة وحضوراً.",
    exploreCollection: "تصفّح المجموعة",
    ourCraft: "حكايتنا",
    featuredEdition: "إصدار مميز",
    featuredName: "فيلور بورغندي نوار",
    currency: "ج.م",
    val1Title: "تركيبة شمع نقية",
    val1Desc: "احتراق متوازن ونظيف لأجواء مريحة.",
    val2Title: "أواني تدوم طويلاً",
    val2Desc: "مصممة لتبقى قطعة ديكور بعد انتهاء الشمعة.",
    val3Title: "تغليف وشحن بعناية",
    val3Desc: "حماية كاملة للقطع الزجاجية والخزفية.",
    curatedEyebrow: "مختاراتنا",
    signatureTitle: "الشموع التوقيعية",
    viewAll: "عرض الكل",
    archiveEyebrow: "الأرشيف",
    archiveTitle: "عوالم العطر",
    archiveDesc: "اكتشف نفحات مصممة لتناسب لحظات يومك وأجواء المكان.",
    discover: "اكتشف المزيد",
    catalogueEyebrow: "كتالوج نواريه",
    catalogueTitle: "مجموعة الشموع",
    allCandles: "كل الشموع",
    sereneMinimal: "سكينة وبساطة",
    eveningRitual: "أجواء المساء",
    citrusBotanical: "حمضيات ونباتات",
    warmAmberSpice: "عنبر وتوابل دافئة",
    searchPlaceholder: "ابحث عن نفحة عطرية أو اسم...",
    sortFeatured: "الأكثر تميزاً",
    sortPriceAsc: "السعر: من الأقل للأعلى",
    sortPriceDesc: "السعر: من الأعلى للأقل",
    resetFilters: "إعادة ضبط",
    noResults: "لا توجد شموع مطابقة لبحثك أو التصنيف المختار.",
    showAll: "عرض كل الشموع",
    addToBag: "أضف إلى الحقيبة",
    addedToBag: "تمت الإضافة",
  },
};

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: translations.en,
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("noire_lang");
    if (saved === "ar" || saved === "en") {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      window.localStorage.setItem("noire_lang", lang);
    } catch (_) {}
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === "en" ? "ar" : "en"));
  };

  const value = {
    lang,
    setLang,
    toggleLang,
    t: translations[lang] || translations.en,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export default LanguageProvider;