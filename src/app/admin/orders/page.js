"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Package, Trash2, CheckCircle2, Clock, Truck, XCircle } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

const STATUS_OPTIONS = [
  { key: "pending", en: "Pending", ar: "قيد الانتظار" },
  { key: "confirmed", en: "Confirmed", ar: "مؤكد" },
  { key: "shipped", en: "Shipped", ar: "تم الشحن" },
  { key: "delivered", en: "Delivered", ar: "تم التسليم" },
  { key: "cancelled", en: "Cancelled", ar: "ملغي" },
];

export default function AdminOrdersPage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const { orders = [], updateOrderStatus, deleteOrder } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("all");
  const [, setTick] = useState(0);

  useEffect(() => {
    const refreshView = () => setTick((t) => t + 1);
    window.addEventListener("noire-orders-updated", refreshView);
    window.addEventListener("storage", refreshView);
    window.addEventListener("focus", refreshView);
    return () => {
      window.removeEventListener("noire-orders-updated", refreshView);
      window.removeEventListener("storage", refreshView);
      window.removeEventListener("focus", refreshView);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    if (statusFilter === "all") return list;
    return list.filter((o) => (o.status || "pending") === statusFilter);
  }, [orders, statusFilter]);

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "confirmed":
        return { bg: "rgba(37, 99, 235, 0.12)", color: "#1D4ED8" };
      case "shipped":
        return { bg: "rgba(180, 83, 9, 0.12)", color: "#B45309" };
      case "delivered":
        return { bg: "rgba(21, 128, 61, 0.12)", color: "#15803D" };
      case "cancelled":
        return { bg: "rgba(185, 28, 28, 0.12)", color: "#B91C1C" };
      default:
        return { bg: "rgba(89, 28, 44, 0.12)", color: "#591C2C" };
    }
  };

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        padding: "24px",
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
      }}
    >
      <div style={{ maxWidth: "1200px", marginInline: "auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>
              {lang === "ar" ? "إدارة الطلبات" : "Orders Management"}
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "13px", opacity: 0.75 }}>
              {lang === "ar"
                ? `إجمالي الطلبات: ${filteredOrders.length}`
                : `Total Orders: ${filteredOrders.length}`}
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              style={{
                padding: "7px 14px",
                borderRadius: "999px",
                border: "1px solid rgba(37,33,36,0.2)",
                backgroundColor: statusFilter === "all" ? "#591C2C" : "#FCF9F4",
                color: statusFilter === "all" ? "#F7F2EA" : "#252124",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {lang === "ar" ? "الكل" : "All"}
            </button>
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setStatusFilter(st.key)}
                style={{
                  padding: "7px 14px",
                  borderRadius: "999px",
                  border: "1px solid rgba(37,33,36,0.2)",
                  backgroundColor: statusFilter === st.key ? "#591C2C" : "#FCF9F4",
                  color: statusFilter === st.key ? "#F7F2EA" : "#252124",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {lang === "ar" ? st.ar : st.en}
              </button>
            ))}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37,33,36,0.14)",
              borderRadius: "14px",
              padding: "40px 20px",
              textAlign: "center",
            }}
          >
            <Package size={32} color="#591C2C" style={{ marginBottom: "8px" }} />
            <div style={{ fontSize: "15px", fontWeight: 700 }}>
              {lang === "ar" ? "لا توجد طلبات حتى الآن" : "No orders yet"}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {filteredOrders.map((order) => {
              const stStyle = getStatusBadgeStyle(order.status || "pending");
              return (
                <div
                  key={order.id}
                  style={{
                    backgroundColor: "#FCF9F4",
                    border: "1px solid rgba(37,33,36,0.14)",
                    borderRadius: "14px",
                    padding: "18px 20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "16px", color: "#591C2C" }}>
                        #{order.id}
                      </strong>
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          backgroundColor: stStyle.bg,
                          color: stStyle.color,
                        }}
                      >
                        {STATUS_OPTIONS.find((s) => s.key === (order.status || "pending"))?.[
                          lang === "ar" ? "ar" : "en"
                        ] || order.status}
                      </span>
                      {order.createdAt && (
                        <span style={{ fontSize: "12px", opacity: 0.7 }}>
                          {order.createdAt}
                        </span>
                      )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <select
                        value={order.status || "pending"}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "8px",
                          border: "1px solid rgba(37,33,36,0.2)",
                          backgroundColor: "#F7F2EA",
                          fontSize: "12.5px",
                          fontWeight: 600,
                        }}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {lang === "ar" ? opt.ar : opt.en}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteOrder(order.id)}
                        aria-label="Delete order"
                        style={{
                          padding: "6px 8px",
                          borderRadius: "8px",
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

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: "10px",
                      fontSize: "13px",
                      backgroundColor: "#F7F2EA",
                      padding: "12px",
                      borderRadius: "10px",
                    }}
                  >
                    <div>
                      <strong>{lang === "ar" ? "العميل: " : "Customer: "}</strong>
                      {order.customerName || "—"}
                    </div>
                    <div>
                      <strong>{lang === "ar" ? "الهاتف: " : "Phone: "}</strong>
                      {order.phone || "—"}
                    </div>
                    <div>
                      <strong>{lang === "ar" ? "المحافظة: " : "Governorate: "}</strong>
                      {order.governorate || "—"}
                    </div>
                    <div>
                      <strong>{lang === "ar" ? "الإجمالي: " : "Total: "}</strong>
                      {Number(order.total ?? order.subtotal ?? 0).toLocaleString()}{" "}
                      {lang === "ar" ? "ج.م" : "EGP"}
                    </div>
                  </div>

                  {order.address && (
                    <div style={{ fontSize: "12.5px", opacity: 0.85 }}>
                      <strong>{lang === "ar" ? "العنوان: " : "Address: "}</strong>
                      {order.address}
                    </div>
                  )}

                  {Array.isArray(order.items) && order.items.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {order.items.map((it, i) => (
                        <div
                          key={`${it.id || it.name || "it"}-${i}`}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "13px",
                            paddingBlock: "4px",
                            borderBottom: "1px dashed rgba(37,33,36,0.1)",
                          }}
                        >
                          <span>
                            {lang === "ar" ? it.nameAr || it.name : it.name || it.nameAr} ×{" "}
                            {it.qty ?? it.quantity ?? 1}
                          </span>
                          <strong>
                            {(
                              Number(it.priceEgp ?? it.price ?? 0) *
                              Number(it.qty ?? it.quantity ?? 1)
                            ).toLocaleString()}{" "}
                            {lang === "ar" ? "ج.م" : "EGP"}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}