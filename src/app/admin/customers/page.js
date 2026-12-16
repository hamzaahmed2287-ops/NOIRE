"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Users, Search } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminCustomersPage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const { orders = [] } = useAdmin();

  const [isMobile, setIsMobile] = useState(false);
  const [search, setSearch] = useState("");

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

  const customersList = useMemo(() => {
    const map = new Map();
    const list = Array.isArray(orders) ? orders : [];

    list.forEach((order) => {
      const phoneKey = String(order.phone || "").trim();
      const emailKey = String(order.email || "").trim().toLowerCase();
      const nameKey = String(order.customerName || "").trim().toLowerCase();
      const key = phoneKey || emailKey || nameKey || `guest-${order.id}`;

      const orderTotal = Number(order.total ?? order.subtotal ?? 0);
      const isCancelled = order.status === "cancelled";

      if (!map.has(key)) {
        map.set(key, {
          key,
          name: order.customerName || (lang === "ar" ? "عميل" : "Customer"),
          phone: order.phone || "—",
          email: order.email || "—",
          governorate: order.governorate || "—",
          ordersCount: 1,
          spent: isCancelled ? 0 : orderTotal,
          lastOrderAt: order.createdAt || "—",
        });
      } else {
        const current = map.get(key);
        map.set(key, {
          ...current,
          name: current.name || order.customerName,
          phone: current.phone !== "—" ? current.phone : order.phone || "—",
          email: current.email !== "—" ? current.email : order.email || "—",
          governorate: order.governorate || current.governorate,
          ordersCount: current.ordersCount + 1,
          spent: current.spent + (isCancelled ? 0 : orderTotal),
          lastOrderAt: order.createdAt || current.lastOrderAt,
        });
      }
    });

    const all = Array.from(map.values()).sort((a, b) => b.spent - a.spent);
    const q = search.trim().toLowerCase();
    if (!q) return all;

    return all.filter(
      (c) =>
        String(c.name || "").toLowerCase().includes(q) ||
        String(c.phone || "").toLowerCase().includes(q) ||
        String(c.email || "").toLowerCase().includes(q) ||
        String(c.governorate || "").toLowerCase().includes(q)
    );
  }, [orders, search, lang]);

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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: isMobile ? "stretch" : "center",
          flexDirection: isMobile ? "column" : "row",
          gap: "12px",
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
            {lang === "ar" ? "قاعدة العملاء" : "CUSTOMERS DIRECTORY"}
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: isMobile ? "22px" : "30px",
              fontWeight: 700,
              color: "#252124",
            }}
          >
            {lang === "ar" ? "العملاء" : "Customers"}
          </h1>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: "13px",
              color: "rgba(37, 33, 36, 0.72)",
            }}
          >
            {lang === "ar"
              ? `إجمالي العملاء: ${customersList.length}`
              : `Total Customers: ${customersList.length}`}
          </p>
        </div>

        <div style={{ position: "relative", minWidth: isMobile ? "100%" : "250px" }}>
          <Search
            size={14}
            color="#591C2C"
            style={{
              position: "absolute",
              top: "50%",
              transform: "translateY(-50%)",
              insetInlineStart: "11px",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "ar"
                ? "ابحث بالاسم أو الهاتف أو المحافظة..."
                : "Search name, phone, governorate..."
            }
            style={{
              width: "100%",
              paddingBlock: "9px",
              paddingInlineStart: "32px",
              paddingInlineEnd: "12px",
              borderRadius: "8px",
              border: "1px solid rgba(37,33,36,0.2)",
              backgroundColor: "#FCF9F4",
              color: "#252124",
              fontSize: "13px",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {customersList.length === 0 ? (
        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37,33,36,0.14)",
            borderRadius: "14px",
            padding: "40px 20px",
            textAlign: "center",
          }}
        >
          <Users size={32} color="#591C2C" style={{ marginBottom: "8px" }} />
          <div style={{ fontSize: "15px", fontWeight: 700 }}>
            {lang === "ar"
              ? "لا يوجد عملاء مسجلون بعد. سيظهر العملاء تلقائياً مع أول طلب."
              : "No customers yet. Customers appear automatically as orders come in."}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "14px",
          }}
        >
          {customersList.map((cust) => (
            <div
              key={cust.key}
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37,33,36,0.14)",
                borderRadius: "12px",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                boxSizing: "border-box",
              }}
            >
              <div style={{ fontSize: "15.5px", fontWeight: 700, color: "#252124" }}>
                {cust.name}
              </div>
              <div style={{ fontSize: "12.5px", opacity: 0.8 }}>
                <strong>{lang === "ar" ? "الهاتف: " : "Phone: "}</strong>
                <span dir="ltr">{cust.phone}</span>
              </div>
              {cust.email !== "—" && (
                <div style={{ fontSize: "12.5px", opacity: 0.8 }}>
                  <strong>{lang === "ar" ? "البريد: " : "Email: "}</strong>
                  <span dir="ltr">{cust.email}</span>
                </div>
              )}
              <div style={{ fontSize: "12.5px", opacity: 0.8 }}>
                <strong>{lang === "ar" ? "المحافظة: " : "Governorate: "}</strong>
                {cust.governorate}
              </div>

              <div
                style={{
                  marginTop: "6px",
                  paddingTop: "10px",
                  borderTop: "1px dashed rgba(37,33,36,0.14)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "13px",
                }}
              >
                <span>
                  {lang === "ar" ? "الطلبات: " : "Orders: "}
                  <strong>{cust.ordersCount}</strong>
                </span>
                <strong style={{ color: "#591C2C" }}>
                  {cust.spent.toLocaleString()} {lang === "ar" ? "ج.م" : "EGP"}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}