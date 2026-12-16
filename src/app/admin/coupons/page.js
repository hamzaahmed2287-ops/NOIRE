"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Tag } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminCouponsPage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const { coupons = [], addCoupon, toggleCoupon, deleteCoupon } = useAdmin();

  const [isMobile, setIsMobile] = useState(false);
  const [form, setForm] = useState({
    code: "",
    type: "percent",
    value: "10",
    minOrder: "0",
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

  const handleAdd = (e) => {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase();
    if (!cleanCode) return;

    addCoupon({
      id: `cp-${Date.now()}`,
      code: cleanCode,
      type: form.type,
      value: form.type === "freeShipping" ? 0 : Math.max(0, Number(form.value || 0)),
      minOrder: Math.max(0, Number(form.minOrder || 0)),
      usedCount: 0,
      active: true,
    });

    setForm({ code: "", type: "percent", value: "10", minOrder: "0" });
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
          {lang === "ar" ? "إدارة الخصومات" : "PROMOTIONS & COUPONS"}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: isMobile ? "22px" : "30px",
            fontWeight: 700,
            color: "#252124",
          }}
        >
          {lang === "ar" ? "الكوبونات" : "Coupons"}
        </h1>
      </div>

      <form
        onSubmit={handleAdd}
        style={{
          backgroundColor: "#FCF9F4",
          border: "1px solid rgba(37,33,36,0.14)",
          borderRadius: "14px",
          padding: isMobile ? "14px" : "20px",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <input
          type="text"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          placeholder={lang === "ar" ? "كود الخصم (مثال: VIP15)" : "Code (e.g. VIP15)"}
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 180px" }}
        />

        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 170px" }}
        >
          <option value="percent">{lang === "ar" ? "نسبة مئوية %" : "Percentage %"}</option>
          <option value="fixed">{lang === "ar" ? "مبلغ ثابت (ج.م)" : "Fixed (EGP)"}</option>
          <option value="freeShipping">{lang === "ar" ? "شحن مجاني" : "Free Shipping"}</option>
        </select>

        {form.type !== "freeShipping" && (
          <input
            type="number"
            min="0"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            placeholder={lang === "ar" ? "قيمة الخصم" : "Value"}
            style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 130px" }}
          />
        )}

        <input
          type="number"
          min="0"
          value={form.minOrder}
          onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
          placeholder={lang === "ar" ? "الحد الأدنى للطلب" : "Min Order"}
          style={{ ...inputStyle, flex: isMobile ? "1 1 100%" : "0 1 140px" }}
        />

        <button
          type="submit"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "9px 18px",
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
          <span>{lang === "ar" ? "إضافة كوبون" : "Add Coupon"}</span>
        </button>
      </form>

      {coupons.length === 0 ? (
        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37,33,36,0.14)",
            borderRadius: "14px",
            padding: "36px 20px",
            textAlign: "center",
          }}
        >
          <Tag size={28} color="#591C2C" style={{ marginBottom: "8px" }} />
          <div style={{ fontSize: "14px", fontWeight: 700 }}>
            {lang === "ar" ? "لا توجد كوبونات حالياً" : "No coupons available"}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {coupons.map((cp) => (
            <div
              key={cp.id}
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37,33,36,0.14)",
                borderRadius: "12px",
                padding: "14px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ fontSize: "13.5px" }}>
                <strong style={{ color: "#591C2C", fontSize: "15px" }}>{cp.code}</strong>{" "}
                —{" "}
                {cp.type === "percent"
                  ? `${cp.value}%`
                  : cp.type === "fixed"
                  ? `${Number(cp.value).toLocaleString()} ${lang === "ar" ? "ج.م" : "EGP"}`
                  : lang === "ar"
                  ? "شحن مجاني"
                  : "Free Shipping"}
                {Number(cp.minOrder) > 0 && (
                  <span style={{ opacity: 0.72, fontSize: "12px" }}>
                    {" "}
                    ({lang === "ar" ? "حد أدنى " : "Min "}
                    {Number(cp.minOrder).toLocaleString()}{" "}
                    {lang === "ar" ? "ج.م" : "EGP"})
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => toggleCoupon(cp.id)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "999px",
                    border: "none",
                    backgroundColor: cp.active
                      ? "rgba(21,128,61,0.14)"
                      : "rgba(37,33,36,0.12)",
                    color: cp.active ? "#15803D" : "#252124",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {cp.active
                    ? lang === "ar"
                      ? "مفعل"
                      : "Active"
                    : lang === "ar"
                    ? "متوقف"
                    : "Inactive"}
                </button>

                <button
                  type="button"
                  onClick={() => deleteCoupon(cp.id)}
                  aria-label="Delete coupon"
                  style={{
                    padding: "6px 8px",
                    borderRadius: "7px",
                    border: "1px solid rgba(185,28,28,0.25)",
                    backgroundColor: "transparent",
                    color: "#B91C1C",
                    cursor: "pointer",
                    display: "inline-flex",
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}