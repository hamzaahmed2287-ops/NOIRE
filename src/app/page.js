"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Sparkles, ShieldCheck, Truck } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";
import Footer from "@/components/storefront/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { ADMIN_STORAGE_KEY } from "@/lib/catalogStore";

const DEFAULT_PRODUCTS = [
  {
    id: "muse-ceramic",
    slug: "muse-ceramic",
    name: "Muse Ceramic Candle",
    nameAr: "شمعة ميوز الخزفية",
    subtitle: "Sculptural vessel · Smoked Fig & Cedar",
    category: "Signature Vessels",
    priceEgp: 1850,
    price: 1850,
    compareAtPriceEgp: 2200,
    burnTime: "65 hrs",
    weightGrams: 340,
    scentNotes: ["Smoked Fig", "Atlas Cedar", "Tonka Bean"],
    image: "/images/products/muse-ceramic.jpg",
    featured: true,
    inStock: true,
    active: true,
    stock: 15,
  },
  {
    id: "velours-burgundy",
    slug: "velours-burgundy",
    name: "Velours Burgundy Noir",
    nameAr: "فيلور بورغندي نوار",
    subtitle: "Deep wine glass · Black Cherry & Oud",
    category: "Nocturne Editions",
    priceEgp: 2100,
    price: 2100,
    compareAtPriceEgp: null,
    burnTime: "70 hrs",
    weightGrams: 380,
    scentNotes: ["Black Cherry", "Smoked Oud", "Velvet Rose"],
    image: "/images/products/velours-burgundy.jpg",
    featured: true,
    inStock: true,
    active: true,
    stock: 12,
  },
  {
    id: "soleil-citrus",
    slug: "soleil-citrus",
    name: "Soleil Ambre & Neroli",
    nameAr: "سوليل عنبر ونيرولي",
    subtitle: "Matte stoneware · Bitter Neroli & Amber",
    category: "Botanical Reserve",
    priceEgp: 1750,
    price: 1750,
    compareAtPriceEgp: null,
    burnTime: "60 hrs",
    weightGrams: 320,
    scentNotes: ["Bitter Neroli", "Golden Amber", "Petitgrain"],
    image: "/images/products/soleil-citrus.jpg",
    featured: true,
    inStock: true,
    active: true,
    stock: 20,
  },
  {
    id: "ambre-fluted",
    slug: "ambre-fluted",
    name: "Ambre Fluted Vessel",
    nameAr: "إناء أمبر المضلع",
    subtitle: "Fluted amber glass · Warm Resin & Myrrh",
    category: "Signature Vessels",
    priceEgp: 1950,
    price: 1950,
    compareAtPriceEgp: 2350,
    burnTime: "68 hrs",
    weightGrams: 360,
    scentNotes: ["Warm Resin", "Somali Myrrh", "Sandalwood"],
    image: "/images/products/ambre-fluted.jpg",
    featured: true,
    inStock: true,
    active: true,
    stock: 10,
  },
];

function normalizeProduct(raw, index) {
  const fallback = DEFAULT_PRODUCTS[index % DEFAULT_PRODUCTS.length];
  const validPrice =
    Number(raw.priceEgp) > 0
      ? Number(raw.priceEgp)
      : Number(raw.price) > 0
      ? Number(raw.price)
      : fallback.priceEgp;

  const stockNum =
    raw.stock !== undefined && raw.stock !== null ? Number(raw.stock) : 10;

  const hasCustomImage =
    typeof raw.image === "string" && raw.image.trim().length > 0;

  return {
    ...fallback,
    ...raw,
    id: raw.id || fallback.id,
    slug: raw.slug || raw.id || fallback.slug,
    name: raw.name || raw.nameAr || fallback.name,
    nameAr: raw.nameAr || raw.name || fallback.nameAr,
    subtitle:
      raw.subtitle ||
      raw.scent ||
      raw.scentNotesAr ||
      raw.scentNotes ||
      fallback.subtitle,
    priceEgp: validPrice,
    price: validPrice,
    inStock: stockNum > 0,
    stock: stockNum,
    image: hasCustomImage ? raw.image : fallback.image,
  };
}

function readSyncedHomeData() {
  if (typeof window === "undefined") {
    return { products: DEFAULT_PRODUCTS, hero: null };
  }

  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) {
      return { products: DEFAULT_PRODUCTS, hero: null };
    }

    const parsed = JSON.parse(raw);
    const syncedProducts = Array.isArray(parsed?.products)
      ? parsed.products
          .filter((item) => item && item.active !== false)
          .map((item, idx) => normalizeProduct(item, idx))
      : DEFAULT_PRODUCTS;

    return {
      products: syncedProducts,
      hero: parsed?.hero || null,
    };
  } catch {
    return { products: DEFAULT_PRODUCTS, hero: null };
  }
}

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [heroData, setHeroData] = useState(null);
  const [heroImgOk, setHeroImgOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 640);
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  useEffect(() => {
    const syncStorefront = () => {
      const { products: nextProducts, hero: nextHero } = readSyncedHomeData();
      setProducts(nextProducts);
      setHeroData(nextHero);
      setHeroImgOk(true);
    };

    syncStorefront();
    window.addEventListener("storage", syncStorefront);
    window.addEventListener("focus", syncStorefront);

    return () => {
      window.removeEventListener("storage", syncStorefront);
      window.removeEventListener("focus", syncStorefront);
    };
  }, []);

  const count = products.length || 1;
  const productColumns = isMobile
    ? count === 1
      ? "minmax(0, 230px)"
      : "repeat(2, minmax(0, 1fr))"
    : `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`;

  const collections = [
    {
      title: lang === "ar" ? "الأواني التوقيعية" : "Signature Vessels",
      subtitle:
        lang === "ar"
          ? "أواني خزفية وزجاجية مصقولة يدوياً لتبقى قطعة أنيقة بعد انتهاء الشمعة."
          : "Hand-finished ceramic and glass vessels made to stay on your table.",
      tag: "01 · VESSELS",
      href: "/shop?category=Signature%20Vessels",
      accent: "#591C2C",
    },
    {
      title: lang === "ar" ? "أجواء المساء" : "Evening Ritual",
      subtitle:
        lang === "ar"
          ? "نفحات عميقة من الأخشاب الداكنة والراتنجات لأمسيات هادئة."
          : "Deep evening accords of dark woods, resins, and botanicals.",
      tag: "02 · NOCTURNE",
      href: "/shop?category=Evening%20Ritual",
      accent: "#35131D",
    },
    {
      title: lang === "ar" ? "سكينة وبساطة" : "Serene & Minimal",
      subtitle:
        lang === "ar"
          ? "أزهار الحمضيات الدافئة والعنبر الناعم بدفعات موسمية محدودة."
          : "Warm citrus blossoms, herbs, and soft ambers in small batches.",
      tag: "03 · BOTANICAL",
      href: "/shop?category=Serene%20%26%20Minimal",
      accent: "#252124",
    },
  ];

  const heroBadge =
    (lang === "ar" ? heroData?.badgeAr : heroData?.badgeEn) || t.badge;
  const heroTitle =
    (lang === "ar" ? heroData?.titleAr : heroData?.titleEn) || t.heroTitle;
  const heroDesc =
    (lang === "ar" ? heroData?.descAr : heroData?.descEn) || t.heroDesc;
  const primaryBtnText =
    (lang === "ar" ? heroData?.primaryBtnAr : heroData?.primaryBtnEn) ||
    t.exploreCollection;
  const primaryBtnHref = heroData?.primaryBtnLink || "/shop";
  const secondaryBtnText =
    (lang === "ar" ? heroData?.secondaryBtnAr : heroData?.secondaryBtnEn) ||
    t.ourCraft;
  const secondaryBtnHref = heroData?.secondaryBtnLink || "/our-story";
  const featuredTag =
    (lang === "ar" ? heroData?.featuredTagAr : heroData?.featuredTagEn) ||
    t.featuredEdition;
  const featuredName =
    (lang === "ar" ? heroData?.featuredNameAr : heroData?.featuredNameEn) ||
    t.featuredName;
  const featuredPrice = Number(heroData?.featuredPriceEgp || 2100);
  const featuredImage =
    typeof heroData?.featuredImage === "string" &&
    heroData.featuredImage.trim().length > 0
      ? heroData.featuredImage
      : "/images/products/velours-burgundy.jpg";

  return (
    <div
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        width: "100%",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      {/* Hero */}
      <section
        style={{
          background:
            "radial-gradient(circle at 85% 20%, rgba(198, 167, 123, 0.16), transparent 42%), linear-gradient(145deg, #210A11 0%, #35131D 52%, #591C2C 100%)",
          color: "#F7F2EA",
          paddingBlock: isMobile ? "30px" : "58px",
          paddingInline: isMobile ? "18px" : "36px",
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
              : "minmax(0, 1.05fr) minmax(0, 0.95fr)",
            gap: isMobile ? "24px" : "44px",
            alignItems: "center",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              minWidth: 0,
              textAlign: isMobile ? "center" : "start",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                padding: "5px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(198, 167, 123, 0.38)",
                backgroundColor: "rgba(198, 167, 123, 0.09)",
                color: "#E8D3B5",
                fontSize: "10.5px",
                fontWeight: 700,
                letterSpacing: lang === "en" ? "0.12em" : "0",
                marginBottom: "14px",
                maxWidth: "100%",
              }}
            >
              <Flame size={12} color="#C6A77B" style={{ flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {heroBadge}
              </span>
            </div>

            <h1
              style={{
                fontSize: isMobile ? "34px" : "56px",
                fontWeight: 700,
                color: "#F7F2EA",
                margin: "0 0 12px",
                lineHeight: 1.12,
              }}
            >
              {heroTitle}
            </h1>

            <p
              style={{
                fontSize: isMobile ? "13.5px" : "15.5px",
                lineHeight: 1.75,
                color: "rgba(247, 242, 234, 0.86)",
                margin: isMobile ? "0 auto 20px" : "0 0 22px",
                maxWidth: "470px",
              }}
            >
              {heroDesc}
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: isMobile ? "center" : "flex-start",
                gap: "10px",
              }}
            >
              <Link
                href={primaryBtnHref}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: isMobile ? "10px 16px" : "12px 22px",
                  borderRadius: "9px",
                  backgroundColor: "#C6A77B",
                  color: "#252124",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  textDecoration: "none",
                  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.18)",
                }}
              >
                <span>{primaryBtnText}</span>
                <ArrowRight size={14} />
              </Link>

              <Link
                href={secondaryBtnHref}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: isMobile ? "10px 16px" : "12px 20px",
                  borderRadius: "9px",
                  backgroundColor: "rgba(247, 242, 234, 0.08)",
                  color: "#F7F2EA",
                  border: "1px solid rgba(247, 242, 234, 0.28)",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <span>{secondaryBtnText}</span>
              </Link>
            </div>
          </div>

          {/* Centered Slightly Larger Featured Card */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              width: "100%",
              minWidth: 0,
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(247, 242, 234, 0.06)",
                border: "1px solid rgba(198, 167, 123, 0.28)",
                borderRadius: "15px",
                padding: "11px",
                width: "100%",
                maxWidth: isMobile ? "296px" : "375px",
                marginInline: "auto",
                boxShadow: "0 16px 36px rgba(0, 0, 0, 0.28)",
                minWidth: 0,
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  borderRadius: "10px",
                  overflow: "hidden",
                  aspectRatio: "16 / 11",
                  backgroundColor: "#241117",
                  marginBottom: "11px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {heroImgOk ? (
                  <img
                    src={featuredImage}
                    alt={featuredName}
                    onError={() => setHeroImgOk(false)}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ color: "#C6A77B", fontSize: "11px" }}>
                    {featuredImage}
                  </span>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  padding: "2px 4px",
                }}
              >
                <div style={{ minWidth: 0, textAlign: "start" }}>
                  <div
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      letterSpacing: lang === "en" ? "0.11em" : "0",
                      color: "#C6A77B",
                      marginBottom: "2px",
                    }}
                  >
                    {featuredTag}
                  </div>
                  <div
                    style={{
                      fontSize: isMobile ? "15px" : "19px",
                      fontWeight: 700,
                      color: "#F7F2EA",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {featuredName}
                  </div>
                </div>

                <span
                  style={{
                    padding: "4px 9px",
                    borderRadius: "999px",
                    backgroundColor: "rgba(198, 167, 123, 0.16)",
                    border: "1px solid rgba(198, 167, 123, 0.3)",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    color: "#F3DEC0",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {featuredPrice.toLocaleString()} {t.currency}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Strip */}
      <div
        style={{
          backgroundColor: "#EFE8DC",
          borderBottom: "1px solid rgba(37, 33, 36, 0.12)",
          paddingBlock: isMobile ? "14px" : "16px",
          paddingInline: isMobile ? "18px" : "36px",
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
              : "repeat(3, minmax(0, 1fr))",
            gap: isMobile ? "10px" : "16px",
            fontSize: "12.5px",
            color: "#252124",
          }}
        >
          {[
            { icon: Sparkles, title: t.val1Title, desc: t.val1Desc },
            { icon: ShieldCheck, title: t.val2Title, desc: t.val2Desc },
            { icon: Truck, title: t.val3Title, desc: t.val3Desc },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: isMobile ? "8px 12px" : "6px 10px",
                borderRadius: "8px",
                backgroundColor: "rgba(252, 249, 244, 0.72)",
                border: "1px solid rgba(37, 33, 36, 0.08)",
              }}
            >
              <Icon size={15} color="#591C2C" style={{ flexShrink: 0 }} />
              <span style={{ lineHeight: 1.45 }}>
                <strong>{title}:</strong> {desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Adaptive Products Grid */}
      <section
        style={{
          paddingBlock: isMobile ? "32px" : "56px",
          paddingInline: isMobile ? "16px" : "36px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ maxWidth: "1440px", marginInline: "auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "10.5px",
                  fontWeight: 700,
                  color: "#591C2C",
                  marginBottom: "2px",
                }}
              >
                {t.curatedEyebrow}
              </div>
              <h2
                style={{
                  fontSize: isMobile ? "22px" : "36px",
                  fontWeight: 700,
                  color: "#252124",
                  margin: 0,
                }}
              >
                {t.signatureTitle}
              </h2>
            </div>

            <Link
              href="/shop"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "7px 12px",
                borderRadius: "7px",
                border: "1px solid rgba(37, 33, 36, 0.2)",
                backgroundColor: "#FCF9F4",
                color: "#252124",
                fontSize: "11.5px",
                fontWeight: 700,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              <span>{t.viewAll}</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {products.length === 0 ? (
            <div
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37, 33, 36, 0.12)",
                borderRadius: "14px",
                padding: "36px 20px",
                textAlign: "center",
                fontSize: "13.5px",
                color: "rgba(37, 33, 36, 0.72)",
              }}
            >
              {lang === "ar"
                ? "لا توجد منتجات معروضة حالياً. يمكنك إضافتها أو تفعيلها من لوحة السوبر أدمن."
                : "No active candles right now. Add or activate products from the Super Admin panel."}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: productColumns,
                justifyContent: count === 1 && isMobile ? "center" : "stretch",
                gap: isMobile ? "12px" : "24px",
                alignItems: "stretch",
              }}
            >
              {products.map((product, index) => (
                <div
                  key={`${product.id || "p"}-${product.slug || "s"}-${index}`}
                  style={{
                    minWidth: 0,
                    maxWidth: count === 1 && !isMobile ? "320px" : "100%",
                    width: "100%",
                    justifySelf: count === 1 && !isMobile ? "center" : "stretch",
                  }}
                >
                  <ProductCard product={product} compact={isMobile} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Collections */}
      <section
        style={{
          paddingBlock: isMobile ? "32px" : "56px",
          paddingInline: isMobile ? "16px" : "36px",
          backgroundColor: "#EFE8DC",
          borderTop: "1px solid rgba(37, 33, 36, 0.14)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ maxWidth: "1440px", marginInline: "auto" }}>
          <div style={{ marginBottom: "18px" }}>
            <div
              style={{
                fontSize: "10.5px",
                fontWeight: 700,
                color: "#591C2C",
                marginBottom: "2px",
              }}
            >
              {t.archiveEyebrow}
            </div>
            <h2
              style={{
                fontSize: isMobile ? "22px" : "36px",
                fontWeight: 700,
                color: "#252124",
                margin: "0 0 4px",
              }}
            >
              {t.archiveTitle}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                color: "rgba(37, 33, 36, 0.78)",
              }}
            >
              {t.archiveDesc}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "minmax(0, 1fr)"
                : `repeat(${Math.min(collections.length, 3)}, minmax(0, 1fr))`,
              gap: isMobile ? "12px" : "24px",
            }}
          >
            {collections.map((col) => (
              <Link
                key={col.title}
                href={col.href}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  backgroundColor: col.accent,
                  color: "#F7F2EA",
                  borderRadius: "12px",
                  padding: isMobile ? "16px" : "22px",
                  textDecoration: "none",
                  minWidth: 0,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      color: "#C6A77B",
                      marginBottom: "6px",
                    }}
                  >
                    {col.tag}
                  </div>
                  <div
                    style={{
                      fontSize: isMobile ? "19px" : "24px",
                      fontWeight: 700,
                      color: "#F7F2EA",
                      marginBottom: "6px",
                    }}
                  >
                    {col.title}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "12.5px",
                      lineHeight: 1.6,
                      color: "rgba(247, 242, 234, 0.88)",
                    }}
                  >
                    {col.subtitle}
                  </p>
                </div>

                <div
                  style={{
                    marginTop: "14px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#E5CFAF",
                  }}
                >
                  <span>{t.discover}</span>
                  <ArrowRight size={13} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}