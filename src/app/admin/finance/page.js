"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Wallet, TrendingUp, Truck, Tag } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminFinancePage() {
  const { lang } = useLanguage?.() || { lang: "ar" };
  const { orders = [] } = useAdmin();
  const [isMobile, setIsMobile] = useState(false);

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

  const stats = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const activeOrders = list.filter((o) => o.status !== "cancelled");

    const grossRevenue = activeOrders.reduce(
      (sum, o) => sum + Number(o.total ?? o.subtotal ?? 0),
      0
    );
    const totalDiscounts = activeOrders.reduce(
      (sum, o) => sum + Number(o.discount ?? 0),
      0
    );
    const totalShipping = activeOrders.reduce(
      (sum, o) => sum + Number(o.shippingFee ?? 0),
      0
    );
    const deliveredRevenue = activeOrders
      .filter((o) => o.status === "delivered")
      .reduce((sum, o) => sum + Number(o.total ?? o.subtotal ?? 0), 0);

    const avgOrderValue =
      activeOrders.length > 0 ? Math.round(grossRevenue / activeOrders.length) : 0;

    return {
      ordersCount: list.length,
      activeCount: activeOrders.length,
      grossRevenue,
      deliveredRevenue,
      totalDiscounts,
      totalShipping,
      avgOrderValue,
    };
  }, [orders]);

  const currency = lang === "ar" ? "ج.م" : "EGP";

  const cards = [
    {
      label: lang === "ar" ? "إجمالي الإيرادات" : "Gross Revenue",
      value: `${stats.grossRevenue.toLocaleString()} ${currency}`,
      icon: Wallet,
    },
    {
      label: lang === "ar" ? "إيرادات الطلبات المُسلّمة" : "Delivered Revenue",
      value: `${stats.deliveredRevenue.toLocaleString()} ${currency}`,
      icon: TrendingUp,
    },
    {
      label: lang === "ar" ? "إجمالي رسوم الشحن" : "Shipping Collected",
      value: `${stats.totalShipping.toLocaleString()} ${currency}`,
      icon: Truck,
    },
    {
      label: lang === "ar" ? "إجمالي الخصومات" : "Total Discounts",
      value: `${stats.totalDiscounts.toLocaleString()} ${currency}`,
      icon: Tag,
    },
  ];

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
          {lang === "ar" ? "التقارير المالية" : "FINANCIAL OVERVIEW"}
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: isMobile ? "22px" : "30px",
            fontWeight: 700,
            color: "#252124",
          }}
        >
          {lang === "ar" ? "الماليات" : "Finance"}
        </h1>
        <p
          style={{
            margin: "4px 0 0",
            fontSize: "13px",
            color: "rgba(37, 33, 36, 0.72)",
          }}
        >
          {lang === "ar"
            ? `متوسط قيمة الطلب: ${stats.avgOrderValue.toLocaleString()} ${currency} • عدد الطلبات النشطة: ${stats.activeCount}`
            : `Average Order Value: ${stats.avgOrderValue.toLocaleString()} ${currency} • Active Orders: ${stats.activeCount}`}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
        }}
      >
        {cards.map((item) => {
          const IconComp = item.icon;
          return (
            <div
              key={item.label}
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37,33,36,0.14)",
                borderRadius: "14px",
                padding: "18px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#591C2C",
                  fontSize: "13px",
                  fontWeight: 700,
                }}
              >
                <span>{item.label}</span>
                <IconComp size={17} />
              </div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#252124" }}>
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}