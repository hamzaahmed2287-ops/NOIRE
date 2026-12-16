"use client";

import React, { useEffect, useState } from "react";
import { Truck, Plus } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminShippingPage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const {
    shippingZones = [],
    updateShippingZone,
    addShippingZone,
  } = useAdmin();

  const [isMobile, setIsMobile] = useState(false);
  const [newZone, setNewZone] = useState({
    en: "",
    ar: "",
    fee: "100",
    estDays: "2-4 Days",
  });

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

  const handleAddZone = (e) => {
    e.preventDefault();
    if (!newZone.en.trim() && !newZone.ar.trim()) return;

    addShippingZone({
      id: `zone-${Date.now()}`,
      en: newZone.en.trim() || newZone.ar.trim(),
      ar: newZone.ar.trim() || newZone.en.trim(),
      fee: Math.max(0, Number(newZone.fee || 0)),
      estDays: newZone.estDays.trim() || "2-4 Days",
      active: true,
    });

    setNewZone({ en: "", ar: "", fee: "100", estDays: "2-4 Days" });
  };

  const inputStyle = {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(37, 33, 36, 0.2)",
    backgroundColor: "#F7F2EA",
    color: "#252124",
    fontSize: "13px",
    boxSizing: "border-box",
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
          {lang === "ar" ? "مناطق التوصيل" : "SHIPPING ZONES"}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: isMobile ? "22px" : "30px",
            fontWeight: 700,
            color: "#252124",
          }}
        >
          {lang === "ar" ? "الشحن" : "Shipping"}
        </h1>
      </div>

      {/* Add Zone */}
      <form
        onSubmit={handleAddZone}
        style={{
          backgroundColor: "#FCF9F4",
          border: "1px solid rgba(37,33,36,0.14)",
          borderRadius: "14px",
          padding: isMobile ? "14px" : "18px",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <input
          type="text"
          value={newZone.ar}
          onChange={(e) => setNewZone({ ...newZone, ar: e.target.value })}
          placeholder={lang === "ar" ? "اسم المحافظة (عربي)" : "Governorate (AR)"}
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 170px" }}
        />

        <input
          type="text"
          dir="ltr"
          value={newZone.en}
          onChange={(e) => setNewZone({ ...newZone, en: e.target.value })}
          placeholder="Governorate (EN)"
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 170px" }}
        />

        <input
          type="number"
          min="0"
          value={newZone.fee}
          onChange={(e) => setNewZone({ ...newZone, fee: e.target.value })}
          placeholder={lang === "ar" ? "الرسوم (ج.م)" : "Fee (EGP)"}
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 120px" }}
        />

        <input
          type="text"
          dir="ltr"
          value={newZone.estDays}
          onChange={(e) => setNewZone({ ...newZone, estDays: e.target.value })}
          placeholder="1-3 Days"
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 130px" }}
        />

        <button
          type="submit"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "9px 16px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "#591C2C",
            color: "#F7F2EA",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            width: isMobile ? "100%" : "auto",
          }}
        >
          <Plus size={15} />
          <span>{lang === "ar" ? "إضافة محافظة" : "Add Zone"}</span>
        </button>
      </form>

      {/* Zones List */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "12px",
        }}
      >
        {shippingZones.map((zone) => (
          <div
            key={zone.id}
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37,33,36,0.14)",
              borderRadius: "12px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                {lang === "ar" ? zone.ar : zone.en}
              </div>
              <Truck size={16} color="#591C2C" />
            </div>

            <div style={{ fontSize: "12px", opacity: 0.75 }}>{zone.estDays || "1-3 Days"}</div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
              <span style={{ fontSize: "12.5px", fontWeight: 600 }}>
                {lang === "ar" ? "رسوم الشحن:" : "Shipping Fee:"}
              </span>
              <input
                type="number"
                min="0"
                value={zone.fee}
                onChange={(e) =>
                  updateShippingZone(zone.id, {
                    fee: Math.max(0, Number(e.target.value || 0)),
                  })
                }
                style={{
                  width: "95px",
                  padding: "7px 10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(37,33,36,0.2)",
                  backgroundColor: "#F7F2EA",
                  color: "#252124",
                  fontWeight: 700,
                  textAlign: "center",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}