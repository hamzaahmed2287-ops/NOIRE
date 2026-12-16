"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Sparkles,
  ShoppingBag,
  Users,
  Ticket,
  Truck,
  Wallet,
  Settings,
  Lock,
  ExternalLink,
  Globe,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { AdminProvider, useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";

const AUTH_SESSION_KEY = "noire_admin_auth_v1";

function AdminShell({ children }) {
  const pathname = usePathname();
  const { settings, hydrated } = useAdmin();
  const { lang, toggleLang } = useLanguage?.() || {
    lang: "ar",
    toggleLang: () => {},
  };

  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        const mobile = window.innerWidth < 900;
        setIsMobile(mobile);
        if (!mobile) {
          setMenuOpen(false);
        }
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedAuth = window.sessionStorage.getItem(AUTH_SESSION_KEY);
      if (savedAuth === "true") {
        setAuthenticated(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const oldHeaders = document.querySelectorAll(
      "header:not([data-admin-header='true'])"
    );
    oldHeaders.forEach((el) => {
      el.style.display = "none";
    });
    return () => {
      oldHeaders.forEach((el) => {
        el.style.display = "";
      });
    };
  }, [pathname]);

  const handleUnlock = (e) => {
    e.preventDefault();
    const expectedCode = settings?.adminPasscode || "noire2026";
    if (passcodeInput.trim() === expectedCode) {
      setAuthenticated(true);
      setAuthError("");
      setPasscodeInput("");
      try {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, "true");
      } catch {
        // ignore
      }
    } else {
      setAuthError(
        lang === "ar"
          ? "رمز المرور غير صحيح. حاول مرة أخرى."
          : "Incorrect passcode. Please try again."
      );
    }
  };

  const handleLock = () => {
    setMenuOpen(false);
    setAuthenticated(false);
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const navItems = [
    { href: "/admin", labelAr: "الرئيسية", labelEn: "Overview", icon: LayoutDashboard },
    { href: "/admin/products", labelAr: "المنتجات", labelEn: "Products", icon: Package },
    { href: "/admin/hero", labelAr: "الهيرو", labelEn: "Hero", icon: Sparkles },
    { href: "/admin/orders", labelAr: "الطلبات", labelEn: "Orders", icon: ShoppingBag },
    { href: "/admin/customers", labelAr: "العملاء", labelEn: "Customers", icon: Users },
    { href: "/admin/coupons", labelAr: "الكوبونات", labelEn: "Coupons", icon: Ticket },
    { href: "/admin/shipping", labelAr: "الشحن", labelEn: "Shipping", icon: Truck },
    { href: "/admin/finance", labelAr: "المالية", labelEn: "Finance", icon: Wallet },
    { href: "/admin/settings", labelAr: "الإعدادات", labelEn: "Settings", icon: Settings },
  ];

  const t = {
    brandDesktop: lang === "ar" ? "نواريه · أدمن" : "NOIRÉ ADMIN",
    brandMobile: "NOIRÉ",
    viewStore: lang === "ar" ? "المتجر" : "Store",
    lockBtn: lang === "ar" ? "قفل" : "Lock",
    gateTitle: lang === "ar" ? "دخول لوحة السوبر أدمن" : "Super Admin Access",
    gateDesc:
      lang === "ar"
        ? "أدخل رمز المرور للوصول إلى إدارة منتجات وهيرو وعمليات نواريه."
        : "Enter your passcode to access NOIRÉ catalog, hero, and operations.",
    gatePlaceholder: lang === "ar" ? "أدخل رمز المرور..." : "Enter passcode...",
    gateSubmit: lang === "ar" ? "دخول اللوحة" : "Unlock Panel",
    loading: lang === "ar" ? "جاري التحميل..." : "Loading...",
  };

  if (!hydrated) {
    return (
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        style={{
          minHeight: "100vh",
          backgroundColor: "#F7F2EA",
          color: "#252124",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        {t.loading}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 80% 20%, rgba(198, 167, 123, 0.16), transparent 45%), linear-gradient(145deg, #210A11 0%, #35131D 55%, #591C2C 100%)",
          color: "#F7F2EA",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          boxSizing: "border-box",
        }}
      >
        <form
          onSubmit={handleUnlock}
          style={{
            width: "100%",
            maxWidth: "410px",
            backgroundColor: "#F7F2EA",
            color: "#252124",
            borderRadius: "16px",
            padding: isMobile ? "24px 20px" : "32px 28px",
            border: "1px solid #C6A77B",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "18px",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "11px",
                fontWeight: 700,
                color: "#591C2C",
                letterSpacing: lang === "en" ? "0.14em" : "0",
              }}
            >
              <Lock size={14} />
              <span>{t.brandDesktop}</span>
            </span>

            <button
              type="button"
              onClick={toggleLang}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                padding: "5px 10px",
                borderRadius: "7px",
                border: "1px solid rgba(37, 33, 36, 0.18)",
                backgroundColor: "#FCF9F4",
                color: "#252124",
                fontSize: "11.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Globe size={12} color="#591C2C" />
              <span>{lang === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>

          <h1 style={{ fontSize: "24px", fontWeight: 700, margin: "0 0 6px" }}>
            {t.gateTitle}
          </h1>
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.6,
              color: "rgba(37, 33, 36, 0.72)",
              margin: "0 0 18px",
            }}
          >
            {t.gateDesc}
          </p>

          <input
            type="password"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            placeholder={t.gatePlaceholder}
            style={{
              width: "100%",
              padding: "11px 13px",
              borderRadius: "9px",
              border: "1px solid rgba(37, 33, 36, 0.22)",
              backgroundColor: "#FCF9F4",
              color: "#252124",
              fontSize: "14px",
              outline: "none",
              boxSizing: "border-box",
            }}
          />

          {authError && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#9E1B32",
              }}
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "14px",
              padding: "11px 16px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "13.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {t.gateSubmit}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      style={{
        minHeight: "100vh",
        backgroundColor: "#F7F2EA",
        color: "#252124",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <header
        data-admin-header="true"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: "#35131D",
          color: "#F7F2EA",
          borderBottom: "1px solid rgba(198, 167, 123, 0.28)",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "1440px",
            marginInline: "auto",
            paddingInline: isMobile ? "12px" : "28px",
            paddingBlock: isMobile ? "10px" : "11px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: isMobile ? "10px" : "12px",
            boxSizing: "border-box",
          }}
        >
          {/* Left: Hamburger + Brand */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? "10px" : "12px",
              minWidth: 0,
            }}
          >
            {isMobile && (
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "30px",
                  height: "30px",
                  borderRadius: "7px",
                  border: "1px solid rgba(198, 167, 123, 0.35)",
                  backgroundColor: menuOpen
                    ? "#C6A77B"
                    : "rgba(247, 242, 234, 0.08)",
                  color: menuOpen ? "#252124" : "#F7F2EA",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {menuOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            )}

            <Link
              href="/admin"
              style={{
                textDecoration: "none",
                color: "#F7F2EA",
                fontSize: isMobile ? "12.5px" : "16px",
                fontWeight: 700,
                letterSpacing: lang === "en" ? "0.1em" : "0",
                whiteSpace: "nowrap",
              }}
            >
              {isMobile ? t.brandMobile : t.brandDesktop}
            </Link>
          </div>

          {/* Right: Compact Action Buttons with Clear Gaps */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? "8px" : "10px",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={toggleLang}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: isMobile ? "4px 7px" : "6px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(198, 167, 123, 0.35)",
                backgroundColor: "rgba(247, 242, 234, 0.08)",
                color: "#F7F2EA",
                fontSize: isMobile ? "10px" : "11.5px",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              <Globe size={11} color="#C6A77B" />
              <span>{lang === "ar" ? "EN" : "عربي"}</span>
            </button>

            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: isMobile ? "4px 8px" : "6px 11px",
                borderRadius: "6px",
                border: "1px solid rgba(198, 167, 123, 0.35)",
                backgroundColor: "#C6A77B",
                color: "#252124",
                fontSize: isMobile ? "10px" : "11.5px",
                fontWeight: 700,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              <span>{t.viewStore}</span>
              <ExternalLink size={10.5} />
            </Link>

            <button
              type="button"
              onClick={handleLock}
              aria-label={t.lockBtn}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                padding: isMobile ? "4px 6px" : "6px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(247, 242, 234, 0.2)",
                backgroundColor: "transparent",
                color: "#F7F2EA",
                fontSize: isMobile ? "10px" : "11.5px",
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              <LogOut size={11} />
              {!isMobile && <span>{t.lockBtn}</span>}
            </button>
          </div>
        </div>

        {/* Desktop Tabs */}
        {!isMobile && (
          <nav
            aria-label="Admin Sections"
            style={{
              maxWidth: "1440px",
              marginInline: "auto",
              paddingInline: "28px",
              paddingBottom: "9px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap",
              boxSizing: "border-box",
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    backgroundColor: isActive
                      ? "#C6A77B"
                      : "rgba(247, 242, 234, 0.06)",
                    color: isActive ? "#252124" : "#F7F2EA",
                    border: isActive
                      ? "1px solid #C6A77B"
                      : "1px solid rgba(247, 242, 234, 0.1)",
                  }}
                >
                  <Icon size={14} />
                  <span>{lang === "ar" ? item.labelAr : item.labelEn}</span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Mobile Collapsible Drawer Menu (☰) */}
        {isMobile && menuOpen && (
          <nav
            aria-label="Mobile Admin Menu"
            style={{
              backgroundColor: "#240C13",
              borderTop: "1px solid rgba(198, 167, 123, 0.25)",
              padding: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "10px",
              boxSizing: "border-box",
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "9px 11px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: 700,
                    textDecoration: "none",
                    backgroundColor: isActive
                      ? "#C6A77B"
                      : "rgba(247, 242, 234, 0.07)",
                    color: isActive ? "#252124" : "#F7F2EA",
                    border: isActive
                      ? "1px solid #C6A77B"
                      : "1px solid rgba(247, 242, 234, 0.1)",
                  }}
                >
                  <Icon size={14} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {lang === "ar" ? item.labelAr : item.labelEn}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <main
        style={{
          flex: 1,
          width: "100%",
          maxWidth: "1440px",
          marginInline: "auto",
          paddingBlock: isMobile ? "18px" : "30px",
          paddingInline: isMobile ? "12px" : "28px",
          boxSizing: "border-box",
        }}
      >
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}