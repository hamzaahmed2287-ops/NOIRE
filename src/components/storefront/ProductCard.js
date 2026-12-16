"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { lang } = useLanguage?.() || { lang: "en" };
  const cart = useCart?.();
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const displayName =
    lang === "ar" ? product.nameAr || product.name : product.name;
  const displayCategory =
    lang === "ar"
      ? product.categoryAr || product.category
      : product.category;
  const displayScent =
    lang === "ar" ? product.scentAr || product.scent : product.scent;

  const displayImage =
    typeof product.image === "string" && product.image.trim().length > 0
      ? product.image
      : "/images/products/muse-ceramic.jpg";

  const productHref = `/product/${product.slug || product.id}`;
  const isOutOfStock = Number(product.stock ?? 10) <= 0;
  const priceValue = Number(product.priceEgp ?? product.price ?? 0);

  const t = {
    currency: lang === "ar" ? "ج.م" : "EGP",
    addToBag: lang === "ar" ? "أضف إلى الحقيبة" : "Add to Bag",
    added: lang === "ar" ? "تمت الإضافة" : "Added",
    outOfStock: lang === "ar" ? "نفدت الكمية" : "Sold Out",
    viewDetails: lang === "ar" ? "التفاصيل" : "Details",
    featured: lang === "ar" ? "مميز" : "Featured",
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    const payload = {
      id: product.id,
      slug: product.slug || product.id,
      name: product.name,
      nameAr: product.nameAr || product.name,
      title: displayName,
      price: priceValue,
      priceEgp: priceValue,
      image: displayImage,
      quantity: 1,
      qty: 1,
    };

    if (typeof cart?.addToCart === "function") {
      cart.addToCart(payload);
    } else if (typeof cart?.addItem === "function") {
      cart.addItem(payload);
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#FCF9F4",
        border: "1px solid rgba(37, 33, 36, 0.12)",
        borderRadius: "16px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
      }}
    >
      <div>
        <Link
          href={productHref}
          style={{
            position: "relative",
            display: "block",
            height: "230px",
            backgroundColor: "#EFE8DC",
            overflow: "hidden",
          }}
        >
          <img
            src={displayImage}
            alt={displayName || "NOIRÉ Candle"}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />

          {product.featured && (
            <span
              style={{
                position: "absolute",
                top: "12px",
                insetInlineStart: "12px",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 10px",
                borderRadius: "999px",
                backgroundColor: "rgba(53, 19, 29, 0.88)",
                color: "#F7F2EA",
                fontSize: "11px",
                fontWeight: 700,
              }}
            >
              <Sparkles size={11} color="#C6A77B" />
              <span>{t.featured}</span>
            </span>
          )}
        </Link>

        <div style={{ padding: "18px 20px" }}>
          {displayCategory && (
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "#591C2C",
                marginBottom: "5px",
              }}
            >
              {displayCategory}
            </div>
          )}

          <Link
            href={productHref}
            style={{ textDecoration: "none", color: "#252124" }}
          >
            <h3
              style={{
                fontSize: "20px",
                fontWeight: 700,
                margin: "0 0 6px",
                lineHeight: 1.3,
              }}
            >
              {displayName}
            </h3>
          </Link>

          {displayScent && (
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.6,
                color: "rgba(37, 33, 36, 0.72)",
                margin: "0 0 14px",
              }}
            >
              {displayScent}
            </p>
          )}

          <div
            style={{
              fontSize: "17px",
              fontWeight: 700,
              color: "#35131D",
            }}
          >
            {priceValue.toLocaleString()} {t.currency}
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "12px 20px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          style={{
            flex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "7px",
            padding: "10px 14px",
            borderRadius: "9px",
            border: "none",
            backgroundColor: isOutOfStock
              ? "rgba(37, 33, 36, 0.25)"
              : added
              ? "#35131D"
              : "#591C2C",
            color: "#F7F2EA",
            fontSize: "13px",
            fontWeight: 700,
            cursor: isOutOfStock ? "not-allowed" : "pointer",
          }}
        >
          <ShoppingBag size={15} color="#C6A77B" />
          <span>{isOutOfStock ? t.outOfStock : added ? t.added : t.addToBag}</span>
        </button>

        <Link
          href={productHref}
          style={{
            padding: "10px 13px",
            borderRadius: "9px",
            border: "1px solid rgba(37, 33, 36, 0.2)",
            backgroundColor: "#F7F2EA",
            color: "#252124",
            fontSize: "12.5px",
            fontWeight: 700,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          {t.viewDetails}
        </Link>
      </div>
    </div>
  );
}