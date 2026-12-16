"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  PackageCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  getProductBySlugFromStore,
  getStorefrontProducts,
} from "@/lib/catalogStore";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

const FALLBACK_IMAGE = "/images/products/muse-ceramic.jpg";

function normalizeImageUrl(img) {
  if (typeof img === "string" && img.trim().length > 0) {
    return img.trim();
  }
  if (Array.isArray(img) && img.length > 0) {
    const first = img[0];
    if (typeof first === "string" && first.trim().length > 0) {
      return first.trim();
    }
    if (first && typeof first.url === "string" && first.url.trim().length > 0) {
      return first.url.trim();
    }
  }
  return FALLBACK_IMAGE;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slugParam = params?.slug || "";
  const { lang } = useLanguage?.() || { lang: "en" };
  const cart = useCart?.();

  const [isMobile, setIsMobile] = useState(false);
  const [product, setProduct] = useState(() =>
    getProductBySlugFromStore(slugParam)
  );
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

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
    const syncProductData = () => {
      const current = getProductBySlugFromStore(slugParam);
      setProduct(current);

      const allActive = getStorefrontProducts(false);
      const others = allActive.filter(
        (item) =>
          String(item.id) !== String(current?.id) &&
          String(item.slug) !== String(current?.slug)
      );
      setRelatedProducts(others.slice(0, 3));
    };

    syncProductData();
    setQuantity(1);
    setAddedFeedback(false);

    window.addEventListener("storage", syncProductData);
    window.addEventListener("focus", syncProductData);
    return () => {
      window.removeEventListener("storage", syncProductData);
      window.removeEventListener("focus", syncProductData);
    };
  }, [slugParam]);

  const t = {
    backToShop: lang === "ar" ? "العودة إلى المتجر" : "Back to Shop",
    notFoundTitle: lang === "ar" ? "المنتج غير موجود" : "Candle Not Found",
    notFoundDesc:
      lang === "ar"
        ? "قد يكون هذا المنتج قد أُزيل أو تم تعديل رابطه من لوحة التحكم."
        : "This candle may have been removed or its link updated.",
    currency: lang === "ar" ? "ج.م" : "EGP",
    inStock: lang === "ar" ? "متوفر في المخزون" : "In Stock",
    outOfStock: lang === "ar" ? "نفدت الكمية" : "Sold Out",
    qtyLabel: lang === "ar" ? "الكمية" : "Quantity",
    addToBag: lang === "ar" ? "أضف إلى الحقيبة" : "Add to Bag",
    added: lang === "ar" ? "تمت الإضافة إلى الحقيبة" : "Added to Bag",
    burnTime: lang === "ar" ? "مدة الاشتعال" : "Burn Time",
    size: lang === "ar" ? "الحجم" : "Size",
    scentNotes: lang === "ar" ? "النوتات العطرية" : "Scent Notes",
    descriptionTitle: lang === "ar" ? "عن الشمعة" : "About This Candle",
    defaultDesc:
      lang === "ar"
        ? "مصبوبة يدوياً بكميات صغيرة باستخدام شمع نباتي فاخر وزيوت عطرية مختارة بعناية لتمنح مساحتك حضوراً دافئاً يدوم."
        : "Hand-poured in small batches with clean botanical wax and layered fragrance oils crafted to linger in your space.",
    relatedTitle: lang === "ar" ? "قد يعجبك أيضاً" : "You May Also Like",
    viewDetails: lang === "ar" ? "عرض" : "View",
  };

  if (!product) {
    return (
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        style={{
          minHeight: "70vh",
          backgroundColor: "#F7F2EA",
          color: "#252124",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            width: "100%",
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.14)",
            borderRadius: "16px",
            padding: "32px 24px",
            textAlign: "center",
          }}
        >
          <Sparkles size={28} color="#591C2C" style={{ marginBottom: "10px" }} />
          <h1 style={{ fontSize: "24px", fontWeight: 700, margin: "0 0 8px" }}>
            {t.notFoundTitle}
          </h1>
          <p
            style={{
              fontSize: "13.5px",
              color: "rgba(37, 33, 36, 0.72)",
              margin: "0 0 20px",
            }}
          >
            {t.notFoundDesc}
          </p>
          <Link
            href="/shop"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "9px",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "13px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <span>{t.backToShop}</span>
          </Link>
        </div>
      </div>
    );
  }

  const displayName =
    lang === "ar" ? product.nameAr || product.name : product.name;
  const displayCategory =
    lang === "ar" ? product.categoryAr || product.category : product.category;
  const displayScent =
    lang === "ar"
      ? product.scentAr ||
        product.scent ||
        product.scentNotesAr ||
        (Array.isArray(product.scentNotes)
          ? product.scentNotes.join(" · ")
          : product.scentNotes)
      : product.scent ||
        product.scentNotesAr ||
        (Array.isArray(product.scentNotes)
          ? product.scentNotes.join(" · ")
          : product.scentNotes);
  const displayDesc =
    (lang === "ar"
      ? product.descriptionAr || product.description
      : product.description) || t.defaultDesc;
  const displayBurn =
    (lang === "ar" ? product.burnTimeAr || product.burnTime : product.burnTime) ||
    "60 hrs";
  const displaySize = product.size || "240g";
  const maxStock = Math.max(0, Number(product.stock ?? 99));
  const isOutOfStock = maxStock <= 0;
  const displayImage = normalizeImageUrl(product.image || product.images);

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    const safeQty = Math.min(Math.max(1, Number(quantity) || 1), maxStock);
    const payload = {
      id: product.id,
      slug: product.slug || product.id,
      name: product.name,
      nameAr: product.nameAr || product.name,
      title: displayName,
      price: Number(product.priceEgp ?? product.price ?? 0),
      priceEgp: Number(product.priceEgp ?? product.price ?? 0),
      image: displayImage,
      stock: maxStock,
      quantity: safeQty,
      qty: safeQty,
    };

    if (typeof cart?.addItem === "function") {
      cart.addItem(payload, safeQty);
    } else if (typeof cart?.addToCart === "function") {
      cart.addToCart(payload);
    }

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        minHeight: "80vh",
        backgroundColor: "#F7F2EA",
        color: "#252124",
        paddingBlock: isMobile ? "28px" : "48px",
        paddingInline: isMobile ? "16px" : "36px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1240px",
          marginInline: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "44px",
        }}
      >
        {/* Back Link */}
        <div>
          <Link
            href="/shop"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              color: "#591C2C",
              fontSize: "13px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            {lang === "ar" ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
            <span>{t.backToShop}</span>
          </Link>
        </div>

        {/* Main Product Layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "minmax(0, 1fr) minmax(0, 1.05fr)",
            gap: isMobile ? "24px" : "44px",
            alignItems: "start",
          }}
        >
          {/* Product Image */}
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.12)",
              borderRadius: "18px",
              overflow: "hidden",
              aspectRatio: "4 / 4.3",
              maxHeight: isMobile ? "380px" : "560px",
              width: "100%",
            }}
          >
            <img
              src={displayImage}
              alt={displayName}
              onError={(e) => {
                if (
                  typeof window !== "undefined" &&
                  e.currentTarget.src !== window.location.origin + FALLBACK_IMAGE
                ) {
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

          {/* Product Details */}
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.12)",
              borderRadius: "18px",
              padding: isMobile ? "20px" : "32px",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
            }}
          >
            <div>
              {displayCategory && (
                <div
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    color: "#591C2C",
                    marginBottom: "6px",
                  }}
                >
                  {displayCategory}
                </div>
              )}

              <h1
                style={{
                  fontSize: isMobile ? "28px" : "38px",
                  fontWeight: 700,
                  margin: "0 0 10px",
                  lineHeight: 1.2,
                }}
              >
                {displayName}
              </h1>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: "22px",
                    fontWeight: 700,
                    color: "#35131D",
                  }}
                >
                  {Number(product.priceEgp ?? product.price ?? 0).toLocaleString()}{" "}
                  {t.currency}
                </span>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    backgroundColor: isOutOfStock
                      ? "rgba(158, 27, 50, 0.1)"
                      : "rgba(89, 28, 44, 0.08)",
                    color: isOutOfStock ? "#9E1B32" : "#591C2C",
                  }}
                >
                  <PackageCheck size={13} />
                  <span>{isOutOfStock ? t.outOfStock : t.inStock}</span>
                </span>
              </div>
            </div>

            {displayScent && (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  backgroundColor: "#F7F2EA",
                  border: "1px solid rgba(37, 33, 36, 0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#591C2C",
                    marginBottom: "3px",
                  }}
                >
                  {t.scentNotes}
                </div>
                <div style={{ fontSize: "13.5px", fontWeight: 600 }}>
                  {displayScent}
                </div>
              </div>
            )}

            <div>
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#591C2C",
                  marginBottom: "6px",
                }}
              >
                {t.descriptionTitle}
              </div>
              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.75,
                  color: "rgba(37, 33, 36, 0.8)",
                  margin: 0,
                }}
              >
                {displayDesc}
              </p>
            </div>

            {/* Specs */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div
                style={{
                  padding: "11px 14px",
                  borderRadius: "10px",
                  backgroundColor: "#F7F2EA",
                  border: "1px solid rgba(37, 33, 36, 0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    color: "rgba(37, 33, 36, 0.65)",
                    marginBottom: "2px",
                  }}
                >
                  {t.size}
                </div>
                <div style={{ fontSize: "14px", fontWeight: 700 }}>
                  {displaySize}
                </div>
              </div>

              <div
                style={{
                  padding: "11px 14px",
                  borderRadius: "10px",
                  backgroundColor: "#F7F2EA",
                  border: "1px solid rgba(37, 33, 36, 0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    color: "rgba(37, 33, 36, 0.65)",
                    marginBottom: "2px",
                  }}
                >
                  {t.burnTime}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Flame size={13} color="#C6A77B" />
                  <span>{displayBurn}</span>
                </div>
              </div>
            </div>

            {/* Quantity & Add to Bag */}
            {!isOutOfStock && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  paddingTop: "6px",
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    border: "1px solid rgba(37, 33, 36, 0.2)",
                    borderRadius: "9px",
                    backgroundColor: "#F7F2EA",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{
                      width: "36px",
                      height: "42px",
                      border: "none",
                      background: "transparent",
                      color: "#252124",
                      fontSize: "16px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    -
                  </button>
                  <span
                    style={{
                      minWidth: "36px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: 700,
                    }}
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(maxStock, q + 1))
                    }
                    style={{
                      width: "36px",
                      height: "42px",
                      border: "none",
                      background: "transparent",
                      color: "#252124",
                      fontSize: "16px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  style={{
                    flex: 1,
                    minWidth: "180px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    padding: "12px 20px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: addedFeedback ? "#35131D" : "#591C2C",
                    color: "#F7F2EA",
                    fontSize: "14px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <ShoppingBag size={16} color="#C6A77B" />
                  <span>{addedFeedback ? t.added : t.addToBag}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2
              style={{
                fontSize: isMobile ? "22px" : "28px",
                fontWeight: 700,
                margin: "0 0 18px",
              }}
            >
              {t.relatedTitle}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "minmax(0, 1fr)"
                  : "repeat(3, minmax(0, 1fr))",
                gap: "20px",
              }}
            >
              {relatedProducts.map((item, index) => {
                const itemName =
                  lang === "ar" ? item.nameAr || item.name : item.name;
                const itemImg = normalizeImageUrl(item.image || item.images);
                const itemKey = `${item.id ?? "rel"}-${
                  item.slug ?? "item"
                }-${index}`;

                return (
                  <div
                    key={itemKey}
                    style={{
                      backgroundColor: "#FCF9F4",
                      border: "1px solid rgba(37, 33, 36, 0.12)",
                      borderRadius: "14px",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <Link
                      href={`/product/${item.slug || item.id}`}
                      style={{
                        display: "block",
                        height: "190px",
                        backgroundColor: "#EFE8DC",
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={itemImg}
                        alt={itemName}
                        onError={(e) => {
                          if (
                            typeof window !== "undefined" &&
                            e.currentTarget.src !==
                              window.location.origin + FALLBACK_IMAGE
                          ) {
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
                    </Link>

                    <div
                      style={{
                        padding: "14px 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "16px",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {itemName}
                        </div>
                        <div
                          style={{
                            fontSize: "13.5px",
                            fontWeight: 700,
                            color: "#591C2C",
                            marginTop: "3px",
                          }}
                        >
                          {Number(
                            item.priceEgp ?? item.price ?? 0
                          ).toLocaleString()}{" "}
                          {t.currency}
                        </div>
                      </div>

                      <Link
                        href={`/product/${item.slug || item.id}`}
                        style={{
                          padding: "7px 12px",
                          borderRadius: "8px",
                          border: "1px solid rgba(37, 33, 36, 0.2)",
                          backgroundColor: "#F7F2EA",
                          color: "#252124",
                          fontSize: "12px",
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
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}