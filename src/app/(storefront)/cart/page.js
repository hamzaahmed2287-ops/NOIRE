"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { getStorefrontProducts } from "@/lib/catalogStore";

const FALLBACK_IMAGE = "/images/products/muse-ceramic.jpg";

export default function CartPage() {
  const { lang } = useLanguage();
  const cart = useCart?.();
  const [isMobile, setIsMobile] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState([]);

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

  useEffect(() => {
    const syncCatalog = () => {
      try {
        const list = getStorefrontProducts(true);
        setCatalogProducts(Array.isArray(list) ? list : []);
      } catch {
        setCatalogProducts([]);
      }
    };

    syncCatalog();
    window.addEventListener("storage", syncCatalog);
    window.addEventListener("focus", syncCatalog);
    return () => {
      window.removeEventListener("storage", syncCatalog);
      window.removeEventListener("focus", syncCatalog);
    };
  }, []);

  const catalogByKey = useMemo(() => {
    const map = new Map();
    for (const p of catalogProducts) {
      if (!p) continue;
      if (p.id !== undefined && p.id !== null) {
        map.set(String(p.id).toLowerCase(), p);
      }
      if (p.slug) {
        map.set(String(p.slug).toLowerCase(), p);
      }
    }
    return map;
  }, [catalogProducts]);

  const items = Array.isArray(cart?.items) ? cart.items : [];

  const getMatchedProduct = (item) => {
    const idKey = item?.id ? String(item.id).toLowerCase() : "";
    const slugKey = item?.slug ? String(item.slug).toLowerCase() : "";
    return catalogByKey.get(idKey) || catalogByKey.get(slugKey) || null;
  };

  const subtotal = items.reduce((sum, item) => {
    const matched = getMatchedProduct(item);
    const price = Number(
      matched?.priceEgp ?? matched?.price ?? item.priceEgp ?? item.price ?? 0
    );
    const qty = Number(item.quantity ?? 1);
    return sum + price * qty;
  }, 0);

  const t = {
    eyebrow: lang === "ar" ? "نواريه" : "NOIRÉ",
    title: lang === "ar" ? "حقيبة التسوق" : "Shopping Bag",
    eachSuffix: lang === "ar" ? "ج.م للقطعة" : "EGP each",
    currency: lang === "ar" ? "ج.م" : "EGP",
    summaryTitle: lang === "ar" ? "ملخص الطلب" : "Order Summary",
    subtotal: lang === "ar" ? "المجموع الفرعي" : "Subtotal",
    summaryNote:
      lang === "ar"
        ? "يتم احتساب رسوم الشحن والخصم والإجمالي النهائي في صفحة إتمام الطلب حسب محافظتك."
        : "Shipping fee, coupon discount, and final total are calculated at checkout based on your governorate.",
    proceed: lang === "ar" ? "إتمام الطلب" : "Proceed to Checkout",
    emptyTitle: lang === "ar" ? "حقيبة التسوق فارغة" : "Your Shopping Bag is Empty",
    emptyDesc:
      lang === "ar"
        ? "لم تقم بإضافة أي شموع بعد. استكشف المجموعة واختر ما يناسب مساحتك."
        : "You haven't added any candles yet. Explore our collection to find your signature scent.",
    exploreShop: lang === "ar" ? "استكشف المجموعة" : "Explore Collection",
    removeAria: lang === "ar" ? "حذف المنتج" : "Remove item",
    decreaseAria: lang === "ar" ? "تقليل الكمية" : "Decrease quantity",
    increaseAria: lang === "ar" ? "زيادة الكمية" : "Increase quantity",
  };

  const updateQty = (item, delta) => {
    const currentQty = Number(item.quantity ?? 1);
    const nextQty = currentQty + delta;
    const id = item.id || item.slug;

    if (typeof cart?.updateQuantity === "function") {
      cart.updateQuantity(id, nextQty);
    } else if (nextQty <= 0 && typeof cart?.removeItem === "function") {
      cart.removeItem(id);
    }
  };

  const removeItem = (item) => {
    const id = item.id || item.slug;
    if (typeof cart?.removeItem === "function") {
      cart.removeItem(id);
    }
  };

  return (
    <section
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
        paddingBlock: isMobile ? "28px" : "56px",
        paddingInline: isMobile ? "16px" : "44px",
        width: "100%",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: isMobile ? "20px" : "32px" }}>
          <div
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.16em" : "0",
              color: "#591C2C",
              marginBottom: "6px",
            }}
          >
            {t.eyebrow}
          </div>
          <h1
            style={{
              fontSize: isMobile ? "30px" : "44px",
              fontWeight: 700,
              color: "#252124",
              margin: 0,
              lineHeight: lang === "ar" ? 1.28 : 1.15,
            }}
          >
            {t.title}
          </h1>
        </div>

        {items.length === 0 ? (
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.14)",
              borderRadius: "14px",
              padding: isMobile ? "36px 20px" : "52px 36px",
              textAlign: "center",
              maxWidth: "560px",
              marginInline: "auto",
              boxSizing: "border-box",
            }}
          >
            <ShoppingBag
              size={36}
              color="#591C2C"
              style={{ margin: "0 auto 12px" }}
            />
            <h2
              style={{
                fontSize: isMobile ? "22px" : "28px",
                fontWeight: 700,
                margin: "0 0 8px",
              }}
            >
              {t.emptyTitle}
            </h2>
            <p
              style={{
                fontSize: "14px",
                lineHeight: 1.75,
                color: "rgba(37, 33, 36, 0.78)",
                margin: "0 0 22px",
              }}
            >
              {t.emptyDesc}
            </p>
            <Link
              href="/shop"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 22px",
                borderRadius: "9px",
                backgroundColor: "#591C2C",
                color: "#F7F2EA",
                fontSize: "13.5px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              <span>{t.exploreShop}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "minmax(0, 1fr)"
                : "minmax(0, 1.4fr) minmax(0, 0.85fr)",
              gap: isMobile ? "24px" : "40px",
              alignItems: "start",
            }}
          >
            {/* Items List */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                minWidth: 0,
              }}
            >
              {items.map((item, idx) => {
                const matched = getMatchedProduct(item);
                const resolvedImage =
                  matched?.image || item.image || FALLBACK_IMAGE;
                const name =
                  lang === "ar"
                    ? matched?.nameAr ||
                      matched?.name ||
                      item.nameAr ||
                      item.name
                    : matched?.name ||
                      matched?.nameAr ||
                      item.name ||
                      item.nameAr;
                const unitPrice = Number(
                  matched?.priceEgp ??
                    matched?.price ??
                    item.priceEgp ??
                    item.price ??
                    0
                );
                const qty = Number(item.quantity ?? 1);
                const lineTotal = unitPrice * qty;

                return (
                  <div
                    key={`${item.id || item.slug || "cart-item"}-${idx}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile
                        ? "82px minmax(0, 1fr)"
                        : "104px minmax(0, 1fr) auto",
                      gap: isMobile ? "14px" : "20px",
                      alignItems: "center",
                      backgroundColor: "#FCF9F4",
                      border: "1px solid rgba(37, 33, 36, 0.14)",
                      borderRadius: "14px",
                      padding: isMobile ? "12px" : "16px",
                      boxSizing: "border-box",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "1 / 1",
                        borderRadius: "10px",
                        overflow: "hidden",
                        backgroundColor: "#EFE8DC",
                      }}
                    >
                      <img
                        src={resolvedImage}
                        alt={name || "Product"}
                        onError={(e) => {
                          if (e.currentTarget.src !== window.location.origin + FALLBACK_IMAGE) {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }
                        }}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <h2
                        style={{
                          fontSize: isMobile ? "17px" : "21px",
                          fontWeight: 700,
                          margin: "0 0 4px",
                          color: "#252124",
                        }}
                      >
                        {name}
                      </h2>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "rgba(37, 33, 36, 0.72)",
                          marginBottom: "12px",
                        }}
                      >
                        {unitPrice.toLocaleString()} {t.eachSuffix}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        {/* Quantity Stepper */}
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            borderRadius: "8px",
                            border: "1px solid rgba(37, 33, 36, 0.18)",
                            backgroundColor: "#F7F2EA",
                          }}
                        >
                          <button
                            type="button"
                            aria-label={t.decreaseAria}
                            onClick={() => updateQty(item, -1)}
                            style={{
                              width: "30px",
                              height: "30px",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "none",
                              background: "transparent",
                              color: "#252124",
                              cursor: "pointer",
                            }}
                          >
                            <Minus size={13} />
                          </button>
                          <span
                            style={{
                              paddingInline: "10px",
                              fontSize: "13.5px",
                              fontWeight: 700,
                            }}
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={t.increaseAria}
                            onClick={() => updateQty(item, 1)}
                            style={{
                              width: "30px",
                              height: "30px",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "none",
                              background: "transparent",
                              color: "#252124",
                              cursor: "pointer",
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {/* Line Total + Delete */}
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          <span
                            style={{
                              fontSize: isMobile ? "14px" : "15.5px",
                              fontWeight: 700,
                              color: "#252124",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lineTotal.toLocaleString()} {t.currency}
                          </span>
                          <button
                            type="button"
                            aria-label={t.removeAria}
                            onClick={() => removeItem(item)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              padding: "6px",
                              borderRadius: "7px",
                              border: "1px solid rgba(89, 28, 44, 0.18)",
                              backgroundColor: "transparent",
                              color: "#591C2C",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Card */}
            <div
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37, 33, 36, 0.14)",
                borderRadius: "14px",
                padding: isMobile ? "20px 16px" : "28px 32px",
                boxSizing: "border-box",
              }}
            >
              <h2
                style={{
                  fontSize: isMobile ? "20px" : "26px",
                  fontWeight: 700,
                  margin: "0 0 18px",
                  color: "#252124",
                }}
              >
                {t.summaryTitle}
              </h2>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: "14px",
                  borderBottom: "1px solid rgba(37, 33, 36, 0.12)",
                  fontSize: "14.5px",
                }}
              >
                <span style={{ fontWeight: 600 }}>{t.subtotal}</span>
                <span style={{ fontWeight: 700 }}>
                  {subtotal.toLocaleString()} {t.currency}
                </span>
              </div>

              <p
                style={{
                  fontSize: "13px",
                  lineHeight: 1.75,
                  color: "rgba(37, 33, 36, 0.74)",
                  margin: "14px 0 22px",
                }}
              >
                {t.summaryNote}
              </p>

              <Link
                href="/checkout"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  width: "100%",
                  padding: "13px 20px",
                  borderRadius: "10px",
                  backgroundColor: "#591C2C",
                  color: "#F7F2EA",
                  fontSize: "14px",
                  fontWeight: 700,
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                <span>{t.proceed}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}