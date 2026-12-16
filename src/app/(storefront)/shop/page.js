"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import ProductCard from "@/components/storefront/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORIES = [
  { key: "all", en: "All Candles", ar: "كل الشموع" },
  { key: "Serene & Minimal", en: "Serene & Minimal", ar: "سكينة وبساطة" },
  { key: "Evening Ritual", en: "Evening Ritual", ar: "أجواء المساء" },
  { key: "Citrus & Botanical", en: "Citrus & Botanical", ar: "حمضيات ونباتات" },
  { key: "Warm Amber & Spice", en: "Warm Amber & Spice", ar: "عنبر وتوابل دافئة" },
];

function resolveProductImage(raw) {
  if (typeof raw?.image === "string" && raw.image.trim().length > 0) {
    return raw.image.trim();
  }
  if (Array.isArray(raw?.images) && raw.images.length > 0) {
    const first = raw.images[0];
    if (typeof first === "string" && first.trim().length > 0) {
      return first.trim();
    }
    if (first && typeof first.url === "string" && first.url.trim().length > 0) {
      return first.url.trim();
    }
  }
  return "";
}

function normalizeProduct(raw, docId, index) {
  const id = String(raw?.id || docId || `prod-${index}`);
  const slug = String(raw?.slug || id);
  const priceVal = Number(raw?.priceEgp ?? raw?.price ?? 0);
  const validPrice = Number.isFinite(priceVal) && priceVal > 0 ? priceVal : 0;
  const stockNum = Number.isFinite(Number(raw?.stock)) ? Number(raw?.stock) : 10;
  const isActive = raw?.active !== false && raw?.visible !== false;

  return {
    ...raw,
    id,
    slug,
    name: raw?.name || raw?.nameAr || "",
    nameAr: raw?.nameAr || raw?.name || "",
    subtitle: raw?.subtitle || raw?.subtitleAr || "",
    category: raw?.category || "",
    priceEgp: validPrice,
    price: validPrice,
    inStock: stockNum > 0,
    stock: stockNum,
    image: resolveProductImage(raw),
    active: isActive,
    visible: isActive,
    sortOrder: raw?.sortOrder ?? index + 1,
  };
}

export default function ShopPage() {
  const { lang } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    if (catParam) {
      const matched = CATEGORIES.find(
        (c) => c.key.toLowerCase() === catParam.trim().toLowerCase()
      );
      if (matched) setSelectedCategory(matched.key);
    }
  }, []);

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
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, "products"));
        if (!active) return;

        const mapped = snapshot.docs
          .map((d, idx) => normalizeProduct(d.data() || {}, d.id, idx))
          .filter((item) => item.active !== false && item.visible !== false);

        setProducts(mapped);
      } catch (err) {
        console.error("Error loading shop products:", err);
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const targetCat = selectedCategory.trim().toLowerCase();

    const list = products.filter((item) => {
      const itemCat = (item.category || "").trim().toLowerCase();
      const matchesCategory =
        selectedCategory === "all" ||
        itemCat === targetCat ||
        itemCat.includes(targetCat);

      if (!matchesCategory) return false;
      if (!q) return true;

      const nameMatch = (item.name || "").toLowerCase().includes(q);
      const nameArMatch = (item.nameAr || "").toLowerCase().includes(q);
      const subtitleMatch = (item.subtitle || "").toLowerCase().includes(q);
      const categoryMatch = itemCat.includes(q);
      const notesMatch = Array.isArray(item.scentNotes)
        ? item.scentNotes.some((n) => String(n).toLowerCase().includes(q))
        : false;

      return (
        nameMatch || nameArMatch || subtitleMatch || categoryMatch || notesMatch
      );
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.priceEgp || 0) - (b.priceEgp || 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.priceEgp || 0) - (a.priceEgp || 0));
    } else {
      sorted.sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
    }

    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const count = filteredProducts.length;
  const gridColumns =
    count === 0
      ? "minmax(0, 1fr)"
      : isMobile
      ? count === 1
        ? "minmax(0, 230px)"
        : "repeat(2, minmax(0, 1fr))"
      : `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`;

  const hasActiveFilters =
    selectedCategory !== "all" ||
    searchQuery.trim().length > 0 ||
    sortBy !== "featured";

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
        paddingBlock: isMobile ? "24px" : "48px",
        paddingInline: isMobile ? "14px" : "36px",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: "20px", boxSizing: "border-box" }}>
          <div
            style={{
              fontSize: "10.5px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.14em" : "0",
              color: "#591C2C",
              marginBottom: "6px",
            }}
          >
            {lang === "ar" ? "كتالوج نواريه" : "NOIRÉ CATALOGUE"}
          </div>
          <h1
            style={{
              fontSize: isMobile ? "28px" : "48px",
              fontWeight: 700,
              color: "#252124",
              margin: 0,
              lineHeight: 1.15,
            }}
          >
            {lang === "ar" ? "مجموعة الشموع" : "The Candle Collection"}
          </h1>
        </div>

        {/* Category Filter Buttons */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
            boxSizing: "border-box",
          }}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                aria-pressed={active}
                style={{
                  padding: isMobile ? "7px 12px" : "8px 16px",
                  borderRadius: "999px",
                  border: active
                    ? "1px solid #591C2C"
                    : "1px solid rgba(37, 33, 36, 0.22)",
                  backgroundColor: active ? "#591C2C" : "#FCF9F4",
                  color: active ? "#F7F2EA" : "#252124",
                  fontSize: "12px",
                  fontWeight: active ? 700 : 600,
                  cursor: "pointer",
                  boxSizing: "border-box",
                  maxWidth: "100%",
                }}
              >
                {lang === "ar" ? cat.ar : cat.en}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "minmax(0, 1fr) 230px auto",
            gap: "12px",
            alignItems: "center",
            width: "100%",
            marginBottom: "22px",
            boxSizing: "border-box",
          }}
        >
          {/* Search Input */}
          <div
            style={{
              position: "relative",
              width: "100%",
              minWidth: 0,
              boxSizing: "border-box",
            }}
          >
            <Search
              size={15}
              color="#591C2C"
              style={{
                position: "absolute",
                top: "50%",
                transform: "translateY(-50%)",
                insetInlineStart: "12px",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === "ar"
                  ? "ابحث عن نفحة عطرية أو اسم..."
                  : "Search scent or name..."
              }
              style={{
                width: "100%",
                maxWidth: "100%",
                paddingBlock: "9px",
                paddingInlineStart: "36px",
                paddingInlineEnd: searchQuery ? "32px" : "12px",
                borderRadius: "8px",
                border: "1px solid rgba(37, 33, 36, 0.2)",
                backgroundColor: "#FCF9F4",
                color: "#252124",
                fontSize: "13px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                style={{
                  position: "absolute",
                  top: "50%",
                  transform: "translateY(-50%)",
                  insetInlineEnd: "8px",
                  background: "transparent",
                  border: "none",
                  color: "#591C2C",
                  cursor: "pointer",
                  display: "inline-flex",
                  padding: "2px",
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort Select */}
          <div
            style={{
              position: "relative",
              width: "100%",
              minWidth: 0,
              boxSizing: "border-box",
            }}
          >
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              style={{
                width: "100%",
                maxWidth: "100%",
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid rgba(37, 33, 36, 0.2)",
                backgroundColor: "#FCF9F4",
                color: "#252124",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                outline: "none",
                boxSizing: "border-box",
              }}
            >
              <option value="featured">
                {lang === "ar" ? "الأكثر تميزاً" : "Featured"}
              </option>
              <option value="price-asc">
                {lang === "ar" ? "السعر: من الأقل للأعلى" : "Price: Low to High"}
              </option>
              <option value="price-desc">
                {lang === "ar" ? "السعر: من الأعلى للأقل" : "Price: High to Low"}
              </option>
            </select>
          </div>

          {/* Reset Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                padding: "9px 14px",
                borderRadius: "8px",
                border: "1px solid rgba(89, 28, 44, 0.3)",
                backgroundColor: "rgba(89, 28, 44, 0.08)",
                color: "#591C2C",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
                boxSizing: "border-box",
              }}
            >
              <SlidersHorizontal size={13} />
              <span>{lang === "ar" ? "إعادة ضبط" : "Reset"}</span>
            </button>
          )}
        </div>

        {/* Results Count */}
        <div
          style={{
            fontSize: "12px",
            color: "rgba(37, 33, 36, 0.72)",
            marginBottom: "14px",
            fontWeight: 600,
          }}
        >
          {lang === "ar"
            ? `عرض ${count} ${count === 1 ? "منتج" : "منتجات"}`
            : `Showing ${count} ${count === 1 ? "product" : "products"}`}
        </div>

        {/* Adaptive Products Grid */}
        {loading ? (
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.14)",
              borderRadius: "12px",
              padding: "36px 20px",
              textAlign: "center",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {lang === "ar" ? "جاري تحميل المنتجات..." : "Loading collection..."}
          </div>
        ) : count === 0 ? (
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.14)",
              borderRadius: "12px",
              padding: "36px 20px",
              textAlign: "center",
              boxSizing: "border-box",
            }}
          >
            <p
              style={{ margin: "0 0 12px", fontSize: "14px", fontWeight: 600 }}
            >
              {lang === "ar"
                ? "لا توجد شموع حالياً. يمكنك إضافة منتجات جديدة من لوحة التحكم."
                : "No candles match your current filter or search."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#591C2C",
                  color: "#F7F2EA",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {lang === "ar" ? "عرض كل الشموع" : "Show All Candles"}
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: gridColumns,
              justifyContent: count === 1 && isMobile ? "center" : "stretch",
              gap: isMobile ? "10px" : "24px",
              alignItems: "stretch",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {filteredProducts.map((product) => (
              <div
                key={product.id || product.slug}
                style={{
                  minWidth: 0,
                  maxWidth: count === 1 && !isMobile ? "320px" : "100%",
                  width: "100%",
                  justifySelf: count === 1 && !isMobile ? "center" : "stretch",
                  boxSizing: "border-box",
                }}
              >
                <ProductCard product={product} compact={isMobile} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}