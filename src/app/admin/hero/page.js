"use client";

import React, { useEffect, useState } from "react";
import { Check, Flame, RotateCcw, Sparkles } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";
import ImageUploader from "@/components/admin/ImageUploader";

export default function AdminHeroPage() {
  const { hero, products, updateHero, resetHero } = useAdmin();
  const { lang } = useLanguage?.() || { lang: "ar" };

  const [isMobile, setIsMobile] = useState(false);
  const [form, setForm] = useState(hero || {});
  const [savedToast, setSavedToast] = useState("");

  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 860);
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  useEffect(() => {
    if (hero) {
      setForm({
        ...hero,
        featuredPriceEgp:
          Number(hero.featuredPriceEgp) > 0
            ? Number(hero.featuredPriceEgp)
            : 2100,
      });
    }
  }, [hero]);

  const showToast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(""), 2600);
  };

  const handleSelectProductForCard = (productId) => {
    const selected = products.find((p) => p.id === productId);
    if (!selected) return;
    setForm((prev) => ({
      ...prev,
      featuredNameEn: selected.name || prev.featuredNameEn,
      featuredNameAr: selected.nameAr || selected.name || prev.featuredNameAr,
      featuredPriceEgp:
        Number(selected.priceEgp) > 0
          ? Number(selected.priceEgp)
          : prev.featuredPriceEgp || 2100,
      featuredImage: selected.image || prev.featuredImage,
      featuredLink: `/product/${selected.slug || selected.id}`,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleanPrice =
      Number(form.featuredPriceEgp) > 0 ? Number(form.featuredPriceEgp) : 2100;
    updateHero({
      ...form,
      featuredPriceEgp: cleanPrice,
    });
    showToast(
      lang === "ar"
        ? "تم حفظ تعديلات الهيرو وظهرت في الصفحة الرئيسية فوراً!"
        : "Hero section updated and synced to the homepage!"
    );
  };

  const handleReset = () => {
    resetHero();
    showToast(
      lang === "ar"
        ? "تمت استعادة إعدادات الهيرو الافتراضية."
        : "Hero restored to defaults."
    );
  };

  const t = {
    eyebrow: lang === "ar" ? "تخصيص الواجهة الرئيسية" : "HOMEPAGE HERO CONTROL",
    title: lang === "ar" ? "التحكم في الهيرو (Hero)" : "Homepage Hero Editor",
    subtitle:
      lang === "ar"
        ? "عدّل العنوان الرئيسي، الوصف، الأزرار، والكارت المميز في أول الصفحة الرئيسية."
        : "Customize the main headline, description, buttons, and featured card on the homepage.",
    saveBtn:
      lang === "ar" ? "حفظ ونشر في الصفحة الرئيسية" : "Save & Publish to Homepage",
    resetBtn: lang === "ar" ? "استعادة الافتراضي" : "Reset Default",
    secText: lang === "ar" ? "نصوص الهيرو والأزرار" : "Hero Copy & Buttons",
    secCard:
      lang === "ar" ? "الكارت المميز بجانب العنوان" : "Featured Card Settings",
    pickProduct:
      lang === "ar" ? "تعبئة سريعة من منتجاتك:" : "Quick-fill from your candles:",
    pickPlaceholder:
      lang === "ar" ? "-- اختر شمعة من المتجر --" : "-- Select a candle --",
    badgeAr: lang === "ar" ? "الشارة العلوية (عربي)" : "Top Badge (AR)",
    badgeEn: lang === "ar" ? "الشارة العلوية (إنجليزي)" : "Top Badge (EN)",
    titleAr: lang === "ar" ? "العنوان الرئيسي (عربي)" : "Main Headline (AR)",
    titleEn: lang === "ar" ? "العنوان الرئيسي (إنجليزي)" : "Main Headline (EN)",
    descAr: lang === "ar" ? "الوصف التعريفي (عربي)" : "Description (AR)",
    descEn: lang === "ar" ? "الوصف التعريفي (إنجليزي)" : "Description (EN)",
    btn1Ar: lang === "ar" ? "الزر الأساسي (عربي)" : "Primary Button (AR)",
    btn1En: lang === "ar" ? "الزر الأساسي (إنجليزي)" : "Primary Button (EN)",
    btn2Ar: lang === "ar" ? "الزر الثانوي (عربي)" : "Secondary Button (AR)",
    btn2En: lang === "ar" ? "الزر الثانوي (إنجليزي)" : "Secondary Button (EN)",
    cardTagAr: lang === "ar" ? "عنوان الكارت الصغير (عربي)" : "Card Eyebrow (AR)",
    cardTagEn: lang === "ar" ? "عنوان الكارت الصغير (إنجليزي)" : "Card Eyebrow (EN)",
    cardNameAr: lang === "ar" ? "اسم المنتج بالكارت (عربي)" : "Card Title (AR)",
    cardNameEn: lang === "ar" ? "اسم المنتج بالكارت (إنجليزي)" : "Card Title (EN)",
    cardPrice: lang === "ar" ? "السعر المعروض (ج.م)" : "Displayed Price (EGP)",
    cardImg: lang === "ar" ? "صورة الكارت المميز" : "Featured Card Image",
    previewLabel: lang === "ar" ? "معاينة حية للهيرو" : "LIVE HERO PREVIEW",
    currency: lang === "ar" ? "ج.م" : "EGP",
  };

  const inputStyle = {
    width: "100%",
    padding: "9px 11px",
    borderRadius: "8px",
    border: "1px solid rgba(37, 33, 36, 0.2)",
    backgroundColor: "#FCF9F4",
    color: "#252124",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
    minWidth: 0,
  };

  const labelStyle = {
    display: "block",
    fontSize: "11.5px",
    fontWeight: 700,
    color: "#252124",
    marginBottom: "4px",
  };

  const cardBoxStyle = {
    backgroundColor: "#FCF9F4",
    border: "1px solid rgba(37, 33, 36, 0.12)",
    borderRadius: "14px",
    padding: isMobile ? "14px" : "22px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    minWidth: 0,
    boxSizing: "border-box",
  };

  const pairGridStyle = {
    display: "grid",
    gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "1fr 1fr",
    gap: "10px",
  };

  const previewBadge = lang === "ar" ? form.badgeAr : form.badgeEn;
  const previewTitle = lang === "ar" ? form.titleAr : form.titleEn;
  const previewDesc = lang === "ar" ? form.descAr : form.descEn;
  const previewBtn1 = lang === "ar" ? form.primaryBtnAr : form.primaryBtnEn;
  const previewBtn2 = lang === "ar" ? form.secondaryBtnAr : form.secondaryBtnEn;
  const previewCardTag =
    lang === "ar" ? form.featuredTagAr : form.featuredTagEn;
  const previewCardName =
    lang === "ar" ? form.featuredNameAr : form.featuredNameEn;
  const previewPrice =
    Number(form.featuredPriceEgp) > 0 ? Number(form.featuredPriceEgp) : 2100;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      {savedToast && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            insetInlineEnd: "16px",
            zIndex: 80,
            backgroundColor: "#35131D",
            color: "#F7F2EA",
            border: "1px solid #C6A77B",
            padding: "11px 14px",
            borderRadius: "10px",
            fontSize: "12.5px",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Check size={15} color="#C6A77B" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Page Header */}
      <div
        style={{
          display: "flex",
          alignItems: isMobile ? "stretch" : "center",
          justifyContent: "space-between",
          flexDirection: isMobile ? "column" : "row",
          gap: "12px",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.15em" : "0",
              color: "#591C2C",
              marginBottom: "4px",
            }}
          >
            {t.eyebrow}
          </div>
          <h1
            style={{
              fontSize: isMobile ? "22px" : "30px",
              fontWeight: 700,
              margin: "0 0 4px",
            }}
          >
            {t.title}
          </h1>
          <p
            style={{
              fontSize: "13px",
              color: "rgba(37, 33, 36, 0.72)",
              margin: 0,
            }}
          >
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "9px 14px",
            borderRadius: "8px",
            border: "1px solid rgba(37, 33, 36, 0.2)",
            backgroundColor: "#FCF9F4",
            color: "#252124",
            fontSize: "12.5px",
            fontWeight: 700,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <RotateCcw size={14} />
          <span>{t.resetBtn}</span>
        </button>
      </div>

      {/* Live Preview Banner */}
      <div
        style={{
          background:
            "radial-gradient(circle at 85% 20%, rgba(198, 167, 123, 0.16), transparent 42%), linear-gradient(145deg, #210A11 0%, #35131D 52%, #591C2C 100%)",
          color: "#F7F2EA",
          borderRadius: "16px",
          padding: isMobile ? "16px" : "26px 30px",
          border: "1px solid rgba(198, 167, 123, 0.35)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontSize: "10.5px",
            fontWeight: 700,
            color: "#C6A77B",
            letterSpacing: "0.14em",
            marginBottom: "12px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Sparkles size={13} />
          <span>{t.previewLabel}</span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "minmax(0, 1.2fr) minmax(0, 0.8fr)",
            gap: "18px",
            alignItems: "center",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "4px 10px",
                borderRadius: "999px",
                border: "1px solid rgba(198, 167, 123, 0.4)",
                color: "#E8D3B5",
                fontSize: "10px",
                fontWeight: 700,
                marginBottom: "10px",
              }}
            >
              <Flame size={11} color="#C6A77B" />
              <span>{previewBadge}</span>
            </div>

            <div
              style={{
                fontSize: isMobile ? "22px" : "30px",
                fontWeight: 700,
                marginBottom: "8px",
                lineHeight: 1.2,
              }}
            >
              {previewTitle}
            </div>

            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.65,
                color: "rgba(247, 242, 234, 0.84)",
                margin: "0 0 14px",
              }}
            >
              {previewDesc}
            </p>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span
                style={{
                  padding: "7px 13px",
                  borderRadius: "7px",
                  backgroundColor: "#C6A77B",
                  color: "#252124",
                  fontSize: "12px",
                  fontWeight: 700,
                }}
              >
                {previewBtn1}
              </span>
              <span
                style={{
                  padding: "7px 13px",
                  borderRadius: "7px",
                  backgroundColor: "rgba(247, 242, 234, 0.1)",
                  border: "1px solid rgba(247, 242, 234, 0.25)",
                  color: "#F7F2EA",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {previewBtn2}
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(247, 242, 234, 0.07)",
              border: "1px solid rgba(198, 167, 123, 0.3)",
              borderRadius: "12px",
              padding: "10px",
              maxWidth: "290px",
              width: "100%",
              marginInline: "auto",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                height: "135px",
                borderRadius: "8px",
                overflow: "hidden",
                backgroundColor: "#241117",
                marginBottom: "8px",
              }}
            >
              <img
                src={
                  form.featuredImage || "/images/products/velours-burgundy.jpg"
                }
                alt={previewCardName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "9.5px",
                    color: "#C6A77B",
                    fontWeight: 700,
                  }}
                >
                  {previewCardTag}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {previewCardName}
                </div>
              </div>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(198, 167, 123, 0.18)",
                  color: "#F3DEC0",
                  fontSize: "11px",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {previewPrice.toLocaleString()} {t.currency}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSave}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          width: "100%",
          minWidth: 0,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "repeat(2, minmax(0, 1fr))",
            gap: "16px",
            alignItems: "start",
          }}
        >
          {/* Left Box: Copy & Buttons */}
          <div style={cardBoxStyle}>
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 700,
                margin: 0,
                color: "#591C2C",
              }}
            >
              {t.secText}
            </h2>

            <div style={pairGridStyle}>
              <div>
                <label style={labelStyle}>{t.badgeAr}</label>
                <input
                  type="text"
                  value={form.badgeAr || ""}
                  onChange={(e) => setForm({ ...form, badgeAr: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>{t.badgeEn}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.badgeEn || ""}
                  onChange={(e) => setForm({ ...form, badgeEn: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>{t.titleAr}</label>
              <input
                type="text"
                value={form.titleAr || ""}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>{t.titleEn}</label>
              <input
                type="text"
                dir="ltr"
                value={form.titleEn || ""}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>{t.descAr}</label>
              <textarea
                rows={2}
                value={form.descAr || ""}
                onChange={(e) => setForm({ ...form, descAr: e.target.value })}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            <div>
              <label style={labelStyle}>{t.descEn}</label>
              <textarea
                rows={2}
                dir="ltr"
                value={form.descEn || ""}
                onChange={(e) => setForm({ ...form, descEn: e.target.value })}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            <div style={pairGridStyle}>
              <div>
                <label style={labelStyle}>{t.btn1Ar}</label>
                <input
                  type="text"
                  value={form.primaryBtnAr || ""}
                  onChange={(e) =>
                    setForm({ ...form, primaryBtnAr: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>{t.btn1En}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.primaryBtnEn || ""}
                  onChange={(e) =>
                    setForm({ ...form, primaryBtnEn: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={pairGridStyle}>
              <div>
                <label style={labelStyle}>{t.btn2Ar}</label>
                <input
                  type="text"
                  value={form.secondaryBtnAr || ""}
                  onChange={(e) =>
                    setForm({ ...form, secondaryBtnAr: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>{t.btn2En}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.secondaryBtnEn || ""}
                  onChange={(e) =>
                    setForm({ ...form, secondaryBtnEn: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Right Box: Featured Card */}
          <div style={cardBoxStyle}>
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 700,
                margin: 0,
                color: "#591C2C",
              }}
            >
              {t.secCard}
            </h2>

            <div>
              <label style={labelStyle}>{t.pickProduct}</label>
              <select
                defaultValue=""
                onChange={(e) => handleSelectProductForCard(e.target.value)}
                style={inputStyle}
              >
                <option value="" disabled>
                  {t.pickPlaceholder}
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === "ar" ? p.nameAr || p.name : p.name} (
                    {p.priceEgp} EGP)
                  </option>
                ))}
              </select>
            </div>

            <div style={pairGridStyle}>
              <div>
                <label style={labelStyle}>{t.cardTagAr}</label>
                <input
                  type="text"
                  value={form.featuredTagAr || ""}
                  onChange={(e) =>
                    setForm({ ...form, featuredTagAr: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>{t.cardTagEn}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.featuredTagEn || ""}
                  onChange={(e) =>
                    setForm({ ...form, featuredTagEn: e.target.value })
                  }
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>{t.cardNameAr}</label>
              <input
                type="text"
                value={form.featuredNameAr || ""}
                onChange={(e) =>
                  setForm({ ...form, featuredNameAr: e.target.value })
                }
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>{t.cardNameEn}</label>
              <input
                type="text"
                dir="ltr"
                value={form.featuredNameEn || ""}
                onChange={(e) =>
                  setForm({ ...form, featuredNameEn: e.target.value })
                }
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>{t.cardPrice}</label>
              <input
                type="number"
                value={form.featuredPriceEgp ?? 2100}
                onChange={(e) =>
                  setForm({ ...form, featuredPriceEgp: e.target.value })
                }
                style={inputStyle}
              />
            </div>

            <ImageUploader
              value={form.featuredImage || ""}
              onChange={(imgUrl) => setForm({ ...form, featuredImage: imgUrl })}
              lang={lang}
              label={t.cardImg}
              previewHeight={125}
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            style={{
              width: isMobile ? "100%" : "auto",
              padding: "12px 24px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "14px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {t.saveBtn}
          </button>
        </div>
      </form>
    </div>
  );
}