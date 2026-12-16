"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  ShoppingBag,
  Flame,
  Users,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminOverviewPage() {
  const { products, orders, coupons } = useAdmin();
  const { lang } = useLanguage?.() || { lang: "ar" };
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

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const uniqueCustomers = new Set(orders.map((o) => o.phone)).size;
  const lowStockProducts = products.filter((p) => Number(p.stock) <= 8);

  const t = {
    eyebrow: lang === "ar" ? "لوحة القيادة" : "EXECUTIVE OVERVIEW",
    title: lang === "ar" ? "مرحباً بك في إدارة نواريه" : "Welcome to NOIRÉ Control",
    subtitle:
      lang === "ar"
        ? "ملخص مباشر للمبيعات، الطلبات، والمخزون في متجرك."
        : "Live snapshot of revenue, orders, and candle inventory.",
    revenueLabel: lang === "ar" ? "إجمالي الإيرادات" : "Total Revenue",
    ordersLabel: lang === "ar" ? "إجمالي الطلبات" : "Total Orders",
    pendingNote:
      lang === "ar"
        ? `${pendingOrders} طلب بانتظار التأكيد`
        : `${pendingOrders} awaiting confirmation`,
    productsLabel: lang === "ar" ? "الشموع النشطة" : "Active Candles",
    couponsNote:
      lang === "ar"
        ? `${coupons.filter((c) => c.active).length} كوبونات مفعّلة`
        : `${coupons.filter((c) => c.active).length} active coupons`,
    customersLabel: lang === "ar" ? "العملاء" : "Customers",
    currency: lang === "ar" ? "ج.م" : "EGP",
    recentOrders: lang === "ar" ? "أحدث الطلبات" : "Recent Orders",
    viewAllOrders: lang === "ar" ? "إدارة كل الطلبات" : "Manage All Orders",
    lowStockTitle: lang === "ar" ? "تنبيهات انخفاض المخزون" : "Low Stock Alerts",
    manageProducts: lang === "ar" ? "تحديث المخزون" : "Update Stock",
    noLowStock:
      lang === "ar"
        ? "جميع الشموع متوفرة بكميات جيدة حالياً."
        : "All candles are well-stocked right now.",
    unitsLeft: lang === "ar" ? "قطعة متبقية" : "left",
    statusMap: {
      pending: lang === "ar" ? "قيد المراجعة" : "Pending",
      confirmed: lang === "ar" ? "تم التأكيد" : "Confirmed",
      shipped: lang === "ar" ? "قيد الشحن" : "Shipped",
      delivered: lang === "ar" ? "تم التسليم" : "Delivered",
      cancelled: lang === "ar" ? "ملغي" : "Cancelled",
    },
  };

  const kpis = [
    {
      label: t.revenueLabel,
      value: `${totalRevenue.toLocaleString()} ${t.currency}`,
      sub: lang === "ar" ? "صافي الطلبات المؤكدة" : "Confirmed & active orders",
      icon: Wallet,
    },
    {
      label: t.ordersLabel,
      value: orders.length,
      sub: t.pendingNote,
      icon: ShoppingBag,
    },
    {
      label: t.productsLabel,
      value: products.length,
      sub: t.couponsNote,
      icon: Flame,
    },
    {
      label: t.customersLabel,
      value: uniqueCustomers,
      sub: lang === "ar" ? "عملاء مسجلون بطلبات" : "Unique ordering clients",
      icon: Users,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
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
          {t.eyebrow}
        </div>
        <h1
          style={{
            fontSize: isMobile ? "24px" : "32px",
            fontWeight: 700,
            margin: "0 0 6px",
            color: "#252124",
          }}
        >
          {t.title}
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "rgba(37, 33, 36, 0.72)",
            margin: 0,
          }}
        >
          {t.subtitle}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "repeat(2, minmax(0, 1fr))"
            : "repeat(4, minmax(0, 1fr))",
          gap: isMobile ? "12px" : "18px",
        }}
      >
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              style={{
                backgroundColor: "#FCF9F4",
                border: "1px solid rgba(37, 33, 36, 0.12)",
                borderRadius: "14px",
                padding: isMobile ? "16px 14px" : "20px 20px",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: "rgba(37, 33, 36, 0.7)",
                  }}
                >
                  {kpi.label}
                </span>
                <Icon size={17} color="#591C2C" />
              </div>

              <div
                style={{
                  fontSize: isMobile ? "19px" : "24px",
                  fontWeight: 700,
                  color: "#252124",
                  marginBottom: "4px",
                }}
              >
                {kpi.value}
              </div>

              <div
                style={{
                  fontSize: "11.5px",
                  color: "rgba(37, 33, 36, 0.62)",
                }}
              >
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "minmax(0, 1.4fr) minmax(0, 0.85fr)",
          gap: "20px",
          alignItems: "start",
        }}
      >
        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.12)",
            borderRadius: "14px",
            padding: isMobile ? "18px 14px" : "22px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: "16px",
            }}
          >
            <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0 }}>
              {t.recentOrders}
            </h2>
            <Link
              href="/admin/orders"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "12.5px",
                fontWeight: 700,
                color: "#591C2C",
                textDecoration: "none",
              }}
            >
              <span>{t.viewAllOrders}</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  backgroundColor: "#F7F2EA",
                  border: "1px solid rgba(37, 33, 36, 0.08)",
                }}
              >
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: 700 }}>
                    {order.customerName}{" "}
                    <span
                      dir="ltr"
                      style={{
                        fontSize: "12px",
                        color: "#591C2C",
                        fontWeight: 700,
                      }}
                    >
                      ({order.id})
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "rgba(37, 33, 36, 0.68)",
                      marginTop: "2px",
                    }}
                  >
                    {order.governorate} • {order.createdAt}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      backgroundColor: "rgba(89, 28, 44, 0.1)",
                      color: "#591C2C",
                    }}
                  >
                    {t.statusMap[order.status] || order.status}
                  </span>
                  <span style={{ fontSize: "13.5px", fontWeight: 700 }}>
                    {Number(order.total).toLocaleString()} {t.currency}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.12)",
            borderRadius: "14px",
            padding: isMobile ? "18px 14px" : "22px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
              <AlertTriangle size={17} color="#591C2C" />
              <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0 }}>
                {t.lowStockTitle}
              </h2>
            </div>
            <Link
              href="/admin/products"
              style={{
                fontSize: "12.5px",
                fontWeight: 700,
                color: "#591C2C",
                textDecoration: "none",
              }}
            >
              {t.manageProducts}
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p
              style={{
                fontSize: "13.5px",
                color: "rgba(37, 33, 36, 0.72)",
                margin: 0,
              }}
            >
              {t.noLowStock}
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    padding: "11px 13px",
                    borderRadius: "10px",
                    backgroundColor: "#F7F2EA",
                    border: "1px solid rgba(158, 27, 50, 0.2)",
                  }}
                >
                  <span style={{ fontSize: "13.5px", fontWeight: 700 }}>
                    {lang === "ar" ? p.nameAr || p.name : p.name}
                  </span>
                  <span
                    style={{
                      padding: "3px 9px",
                      borderRadius: "999px",
                      backgroundColor: "rgba(158, 27, 50, 0.12)",
                      color: "#9E1B32",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.stock} {t.unitsLeft}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}