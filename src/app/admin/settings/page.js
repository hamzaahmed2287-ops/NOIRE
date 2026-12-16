"use client";

import React, { useEffect, useState } from "react";
import { Save, Check } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminSettingsPage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const { settings, updateSettings } = useAdmin();

  const [isMobile, setIsMobile] = useState(false);
  const [form, setForm] = useState(settings || {});
  const [savedToast, setSavedToast] = useState(false);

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
    if (settings) {
      setForm(settings);
    }
  }, [settings]);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      freeShippingThreshold: Math.max(0, Number(form.freeShippingThreshold ?? 2500)),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(37, 33, 36, 0.2)",
    backgroundColor: "#F7F2EA",
    color: "#252124",
    fontSize: "13.5px",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    fontSize: "12.5px",
    fontWeight: 700,
    marginBottom: "6px",
  };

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
      <div>
        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: lang === "en" ? "0.15em" : "0",
            color: "#591C2C",
            marginBottom: "4px",
          }}
        >
          {lang === "ar" ? "إعدادات المتجر" : "STORE CONFIGURATION"}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: isMobile ? "22px" : "30px",
            fontWeight: 700,
            color: "#252124",
          }}
        >
          {lang === "ar" ? "الإعدادات" : "Settings"}
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          backgroundColor: "#FCF9F4",
          border: "1px solid rgba(37,33,36,0.14)",
          borderRadius: "14px",
          padding: isMobile ? "16px" : "24px",
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "repeat(2, minmax(0, 1fr))",
          gap: "14px",
          boxSizing: "border-box",
        }}
      >
        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "اسم البراند (عربي)" : "Brand Name (AR)"}
          </label>
          <input
            type="text"
            value={form.brandNameAr || ""}
            onChange={(e) => setForm({ ...form, brandNameAr: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "اسم البراند (إنجليزي)" : "Brand Name (EN)"}
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.brandNameEn || ""}
            onChange={(e) => setForm({ ...form, brandNameEn: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "رقم فودافون كاش" : "Vodafone Cash Number"}
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.vodafoneCashNumber || ""}
            onChange={(e) =>
              setForm({ ...form, vodafoneCashNumber: e.target.value })
            }
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "حساب إنستا باي" : "InstaPay Identifier"}
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.instapayIdentifier || ""}
            onChange={(e) =>
              setForm({ ...form, instapayIdentifier: e.target.value })
            }
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "حد الشحن المجاني (ج.م)" : "Free Shipping Threshold (EGP)"}
          </label>
          <input
            type="number"
            min="0"
            value={form.freeShippingThreshold ?? 2500}
            onChange={(e) =>
              setForm({ ...form, freeShippingThreshold: e.target.value })
            }
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "واتساب الدعم" : "Support WhatsApp"}
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.supportWhatsApp || ""}
            onChange={(e) => setForm({ ...form, supportWhatsApp: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "البريد الإلكتروني للدعم" : "Support Email"}
          </label>
          <input
            type="email"
            dir="ltr"
            value={form.supportEmail || ""}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {lang === "ar" ? "رمز دخول الأدمن" : "Admin Passcode"}
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.adminPasscode || ""}
            onChange={(e) => setForm({ ...form, adminPasscode: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "12px",
            paddingTop: "8px",
          }}
        >
          {savedToast && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                color: "#15803D",
                fontSize: "13px",
                fontWeight: 700,
              }}
            >
              <Check size={15} />
              <span>{lang === "ar" ? "تم حفظ الإعدادات" : "Settings saved"}</span>
            </span>
          )}

          <button
            type="submit"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "11px 22px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "13.5px",
              fontWeight: 700,
              cursor: "pointer",
              width: isMobile ? "100%" : "auto",
            }}
          >
            <Save size={15} />
            <span>{lang === "ar" ? "حفظ الإعدادات" : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}