"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingBag,
  Tag,
  X,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { useAdmin } from "@/context/AdminContext";

const FALLBACK_GOVERNORATES = [
  { id: "cairo", en: "Cairo", ar: "القاهرة", fee: 75 },
  { id: "giza", en: "Giza", ar: "الجيزة", fee: 75 },
  { id: "alexandria", en: "Alexandria", ar: "الإسكندرية", fee: 100 },
  { id: "other", en: "Other Governorates", ar: "محافظات أخرى", fee: 120 },
];

const FALLBACK_COUPONS = {
  NOIRE10: { type: "percent", value: 10 },
  NOIRE200: { type: "fixed", value: 200 },
  FREESHIP: { type: "freeShipping", value: 0 },
};

const INSTAPAY_URL = "https://www.instapay.eg/";

export default function CheckoutPage() {
  const { lang } = useLanguage();
  const cart = useCart?.();
  const admin = useAdmin?.();

  const [isMobile, setIsMobile] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedVodafone, setCopiedVodafone] = useState(false);
  const [copiedInstapay, setCopiedInstapay] = useState(false);
  const [orderRef] = useState(
    () => `NR-${Math.floor(100000 + Math.random() * 900000)}`
  );

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponFeedback, setCouponFeedback] = useState(null);

  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    email: "",
    governorate: "cairo",
    customGovernorate: "",
    address: "",
    notes: "",
    paymentMethod: "cod",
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

  // قراءة أرقام وحسابات الدفع مباشرة من إعدادات السوبر أدمن
  const vodafoneCashNumber = String(
    admin?.settings?.vodafoneCashNumber ??
      admin?.settings?.vodafoneCash ??
      admin?.settings?.vodafone ??
      ""
  ).trim();

  const instapayIdentifier = String(
    admin?.settings?.instapayIdentifier ??
      admin?.settings?.instapayId ??
      admin?.settings?.instapay ??
      ""
  ).trim();

  // قراءة مناطق الشحن من الأدمن مع الاحتفاظ بالبدائل
  const governorates = React.useMemo(() => {
    const zones = Array.isArray(admin?.shippingZones)
      ? admin.shippingZones.filter((z) => z && z.active !== false)
      : [];
    if (zones.length > 0) {
      const hasOther = zones.some(
        (z) => String(z.id).toLowerCase() === "other"
      );
      return hasOther
        ? zones
        : [
            ...zones,
            {
              id: "other",
              en: "Other Governorates",
              ar: "محافظات أخرى",
              fee: 120,
            },
          ];
    }
    return FALLBACK_GOVERNORATES;
  }, [admin?.shippingZones]);

  useEffect(() => {
    if (
      governorates.length > 0 &&
      !governorates.some((g) => g.id === customer.governorate)
    ) {
      setCustomer((prev) => ({ ...prev, governorate: governorates[0].id }));
    }
  }, [governorates, customer.governorate]);

  const items = Array.isArray(cart?.items) ? cart.items : [];

  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.priceEgp ?? item.price ?? 0);
    const qty = Number(item.qty ?? item.quantity ?? 1);
    return sum + price * qty;
  }, 0);

  const isOtherGov = customer.governorate === "other";
  const selectedGov =
    governorates.find((g) => g.id === customer.governorate) ||
    governorates[0] || { id: "cairo", en: "Cairo", ar: "القاهرة", fee: 75 };

  const resolvedGovernorateLabel = isOtherGov
    ? customer.customGovernorate.trim() ||
      (lang === "ar" ? "محافظات أخرى" : "Other Governorates")
    : lang === "ar"
    ? selectedGov.ar || selectedGov.en
    : selectedGov.en || selectedGov.ar;

  const freeShippingThreshold = Number(
    admin?.settings?.freeShippingThreshold ?? 2500
  );

  const baseShippingFee =
    items.length === 0
      ? 0
      : subtotal >= freeShippingThreshold
      ? 0
      : Number(selectedGov.fee ?? 0);

  const shippingFee =
    appliedCoupon?.type === "freeShipping" ? 0 : baseShippingFee;

  const discountAmount = (() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    const val = Number(appliedCoupon.value || 0);
    if (appliedCoupon.type === "percent") {
      return Math.round((subtotal * val) / 100);
    }
    if (appliedCoupon.type === "fixed") {
      return Math.min(subtotal, val);
    }
    return 0;
  })();

  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const t = {
    eyebrow: lang === "ar" ? "إتمام الطلب" : "CHECKOUT",
    title: lang === "ar" ? "تأكيد طلبك من نواريه" : "Complete Your NOIRÉ Order",
    backToCart: lang === "ar" ? "العودة إلى الحقيبة" : "Back to Shopping Bag",
    emptyTitle:
      lang === "ar" ? "حقيبة التسوق فارغة" : "Your Shopping Bag is Empty",
    emptyDesc:
      lang === "ar"
        ? "أضف شمعة أو أكثر من المجموعة قبل إتمام الطلب."
        : "Add one or more candles from the collection before checking out.",
    browseShop: lang === "ar" ? "تصفح المتجر" : "Browse Collection",
    shippingInfo: lang === "ar" ? "بيانات التوصيل" : "Delivery Details",
    fullName: lang === "ar" ? "الاسم الكامل" : "Full Name",
    fullNamePh: lang === "ar" ? "اكتب اسمك الكامل" : "Enter your full name",
    phone: lang === "ar" ? "رقم الهاتف / واتساب" : "Phone / WhatsApp",
    phonePh: "+20 100 000 0000",
    email: lang === "ar" ? "البريد الإلكتروني" : "Email Address",
    emailPh: "you@example.com",
    governorate: lang === "ar" ? "المحافظة" : "Governorate",
    customGovernorate:
      lang === "ar" ? "اكتب اسم المحافظة" : "Enter Governorate Name",
    customGovernoratePh:
      lang === "ar"
        ? "مثال: الدقهلية، المنصورة، الشرقية، بورسعيد..."
        : "e.g. Dakahlia, Mansoura, Sharqia, Port Said...",
    address: lang === "ar" ? "العنوان بالتفصيل" : "Street Address & Building",
    addressPh:
      lang === "ar"
        ? "الحي، اسم الشارع، رقم العمارة والشقة..."
        : "District, street name, building & apartment...",
    notes:
      lang === "ar"
        ? "ملاحظات الإهداء أو التوصيل (اختياري)"
        : "Gift or Delivery Notes (Optional)",
    notesPh:
      lang === "ar"
        ? "اكتب رسالة إهداء أو موعد مفضل للتوصيل..."
        : "Add a gift note or preferred delivery time...",
    payment: lang === "ar" ? "طريقة الدفع" : "Payment Method",
    cod: lang === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery",
    codDesc:
      lang === "ar"
        ? "ادفع نقداً عند استلام طلبك بكل سهولة."
        : "Pay in cash upon delivery of your order.",
    vodafone: lang === "ar" ? "فودافون كاش" : "Vodafone Cash",
    vodafoneDesc:
      lang === "ar"
        ? "اضغط على الرقم لنسخه فوراً ثم حوّل قيمة الطلب."
        : "Tap the number to copy it instantly, then complete your transfer.",
    vodafoneMissing:
      lang === "ar"
        ? "لم يتم تحديد رقم فودافون كاش في الإعدادات بعد."
        : "Vodafone Cash number is not configured yet in Settings.",
    vodafoneCopied: lang === "ar" ? "تم نسخ الرقم" : "Number copied",
    instapayCopied: lang === "ar" ? "تم نسخ الحساب" : "Account copied",
    copyBtn: lang === "ar" ? "نسخ" : "Copy",
    instapay: lang === "ar" ? "إنستا باي" : "InstaPay",
    instapayDesc:
      lang === "ar"
        ? "اضغط على الحساب لنسخه أو افتح إنستا باي لإتمام التحويل."
        : "Tap the account to copy it or open InstaPay to complete transfer.",
    instapayMissing:
      lang === "ar"
        ? "لم يتم تحديد حساب إنستا باي في الإعدادات بعد."
        : "InstaPay identifier is not configured yet in Settings.",
    openInstapay: lang === "ar" ? "فتح إنستا باي" : "Open InstaPay",
    summary: lang === "ar" ? "ملخص الطلب" : "Order Summary",
    couponLabel: lang === "ar" ? "كود الخصم" : "Coupon Code",
    couponPh:
      lang === "ar" ? "أدخل كود الخصم" : "Enter coupon code",
    applyBtn: lang === "ar" ? "تطبيق" : "Apply",
    removeCoupon: lang === "ar" ? "إزالة الكوبون" : "Remove coupon",
    couponInvalid:
      lang === "ar"
        ? "كود الخصم غير صحيح أو غير مفعل."
        : "Invalid or inactive coupon code.",
    couponApplied:
      lang === "ar" ? "تم تطبيق الكوبون بنجاح" : "Coupon applied",
    subtotal: lang === "ar" ? "المجموع الفرعي" : "Subtotal",
    discount: lang === "ar" ? "الخصم" : "Discount",
    shipping: lang === "ar" ? "الشحن" : "Shipping",
    freeShipping: lang === "ar" ? "مجاني" : "Complimentary",
    total: lang === "ar" ? "الإجمالي النهائي" : "Total",
    currency: lang === "ar" ? "ج.م" : "EGP",
    placeOrder: lang === "ar" ? "تأكيد وإرسال الطلب" : "Place Order",
    placingOrder:
      lang === "ar" ? "جاري تسجيل الطلب..." : "Placing Order...",
    doneTitle: lang === "ar" ? "تم تسجيل طلبك بنجاح" : "Order Confirmed",
    doneDesc:
      lang === "ar"
        ? "شكراً لاختيارك نواريه. سنقوم بالتواصل معك قريباً لتأكيد تفاصيل الشحن."
        : "Thank you for choosing NOIRÉ. Our team will reach out shortly to confirm delivery.",
    refLabel: lang === "ar" ? "رقم الطلب" : "Order Reference",
    continueShopping: lang === "ar" ? "العودة للمتجر" : "Continue Shopping",
  };

  const copyTextToClipboard = async (text) => {
    if (!text) return false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      if (typeof document !== "undefined") {
        const temp = document.createElement("textarea");
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        return true;
      }
    } catch {
      return true;
    }
    return false;
  };

  const handleCopyVodafone = async (e) => {
    e?.stopPropagation?.();
    if (!vodafoneCashNumber) return;
    await copyTextToClipboard(vodafoneCashNumber);
    setCopiedVodafone(true);
    setTimeout(() => setCopiedVodafone(false), 2200);
  };

  const handleCopyInstapay = async (e) => {
    e?.stopPropagation?.();
    if (!instapayIdentifier) return;
    await copyTextToClipboard(instapayIdentifier);
    setCopiedInstapay(true);
    setTimeout(() => setCopiedInstapay(false), 2200);
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    const adminCoupons = Array.isArray(admin?.coupons) ? admin.coupons : [];
    const matchedAdmin = adminCoupons.find(
      (c) =>
        c &&
        c.active !== false &&
        String(c.code || "").trim().toUpperCase() === code
    );

    const matched = matchedAdmin || FALLBACK_COUPONS[code] || null;

    if (!matched) {
      setAppliedCoupon(null);
      setCouponFeedback({ type: "error", message: t.couponInvalid });
      return;
    }

    setAppliedCoupon({ code, ...matched });
    setCouponFeedback({
      type: "success",
      message: `${t.couponApplied}: ${code}`,
    });
  };

  const handleClearCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (
      !customer.fullName.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim() ||
      (isOtherGov && !customer.customGovernorate.trim())
    ) {
      return;
    }

    setSubmitting(true);

    const newOrder = {
      id: orderRef,
      customerName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      email: customer.email.trim(),
      governorate: resolvedGovernorateLabel,
      governorateId: customer.governorate,
      address: customer.address.trim(),
      notes: customer.notes.trim(),
      paymentMethod: customer.paymentMethod || "cod",
      paymentTarget:
        customer.paymentMethod === "vodafone"
          ? vodafoneCashNumber
          : customer.paymentMethod === "instapay"
          ? instapayIdentifier
          : "",
      status: "pending",
      items: items.map((item) => {
        const qty = Number(item.qty ?? item.quantity ?? 1);
        const priceEgp = Number(item.priceEgp ?? item.price ?? 0);
        return {
          id: item.id,
          slug: item.slug || "",
          name: item.name || item.nameAr || "",
          nameAr: item.nameAr || item.name || "",
          qty,
          quantity: qty,
          priceEgp,
          price: priceEgp,
          image: item.image || "",
        };
      }),
      subtotal: Number(subtotal),
      discount: Number(discountAmount),
      shippingFee: Number(shippingFee),
      total: Number(total),
      couponCode: appliedCoupon?.code || "",
      createdAt: new Date().toLocaleString("ar-EG", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    try {
      if (typeof admin?.addOrder === "function") {
        await admin.addOrder(newOrder);
      }
      cart?.clearCart?.();
      setOrderPlaced(true);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: isMobile ? "11px 13px" : "12px 14px",
    borderRadius: "9px",
    border: "1px solid rgba(37, 33, 36, 0.2)",
    backgroundColor: "#F7F2EA",
    color: "#252124",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: 700,
    color: "#252124",
    marginBottom: "7px",
  };

  if (orderPlaced) {
    return (
      <section
        style={{
          backgroundColor: "#F7F2EA",
          color: "#252124",
          minHeight: "75vh",
          paddingBlock: isMobile ? "44px" : "76px",
          paddingInline: isMobile ? "16px" : "44px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "600px",
            marginInline: "auto",
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.14)",
            borderRadius: "16px",
            padding: isMobile ? "28px 20px" : "40px 36px",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          <CheckCircle2
            size={42}
            color="#591C2C"
            style={{ margin: "0 auto 14px" }}
          />
          <h1
            style={{
              fontSize: isMobile ? "26px" : "34px",
              fontWeight: 700,
              margin: "0 0 10px",
              color: "#252124",
            }}
          >
            {t.doneTitle}
          </h1>
          <p
            style={{
              fontSize: "14.5px",
              lineHeight: 1.8,
              color: "rgba(37, 33, 36, 0.82)",
              margin: "0 0 18px",
            }}
          >
            {t.doneDesc}
          </p>
          <div
            style={{
              display: "inline-block",
              padding: "8px 16px",
              borderRadius: "999px",
              backgroundColor: "rgba(89, 28, 44, 0.08)",
              color: "#591C2C",
              fontSize: "13px",
              fontWeight: 700,
              marginBottom: "24px",
            }}
          >
            {t.refLabel}: <span dir="ltr">{orderRef}</span>
          </div>
          <div>
            <Link
              href="/shop"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 24px",
                borderRadius: "9px",
                backgroundColor: "#591C2C",
                color: "#F7F2EA",
                fontSize: "13.5px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              {t.continueShopping}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section
        style={{
          backgroundColor: "#F7F2EA",
          color: "#252124",
          minHeight: "70vh",
          paddingBlock: isMobile ? "44px" : "76px",
          paddingInline: isMobile ? "16px" : "44px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "560px",
            marginInline: "auto",
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.14)",
            borderRadius: "16px",
            padding: isMobile ? "32px 20px" : "44px 36px",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          <ShoppingBag
            size={36}
            color="#591C2C"
            style={{ margin: "0 auto 12px" }}
          />
          <h1
            style={{
              fontSize: isMobile ? "24px" : "32px",
              fontWeight: 700,
              margin: "0 0 8px",
            }}
          >
            {t.emptyTitle}
          </h1>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.75,
              color: "rgba(37, 33, 36, 0.78)",
              margin: "0 0 22px",
            }}
          >
            {t.emptyDesc}
          </p>
          <Link
            href="/shop"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "11px 22px",
              borderRadius: "9px",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "13.5px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            {t.browseShop}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
        paddingBlock: isMobile ? "28px" : "56px",
        paddingInline: isMobile ? "16px" : "44px",
        width: "100%",
        overflowX: "clip",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1440px",
          marginInline: "auto",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: isMobile ? "22px" : "32px" }}>
          <Link
            href="/cart"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#591C2C",
              textDecoration: "none",
              fontSize: "13px",
              fontWeight: 700,
              marginBottom: "10px",
            }}
          >
            <ArrowLeft size={14} />
            <span>{t.backToCart}</span>
          </Link>

          <div
            style={{
              fontSize: "11.5px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.15em" : "0",
              color: "#591C2C",
              marginBottom: "6px",
            }}
          >
            {t.eyebrow}
          </div>

          <h1
            style={{
              fontSize: isMobile ? "28px" : "40px",
              fontWeight: 700,
              color: "#252124",
              margin: 0,
              lineHeight: lang === "ar" ? 1.3 : 1.15,
            }}
          >
            {t.title}
          </h1>
        </div>

        {/* Main Grid */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "minmax(0, 1fr)"
              : "minmax(0, 1.35fr) minmax(0, 0.85fr)",
            gap: isMobile ? "22px" : "36px",
            alignItems: "start",
          }}
        >
          {/* Left Column: Shipping & Payment */}
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.14)",
              borderRadius: "14px",
              padding: isMobile ? "20px 16px" : "28px 32px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              boxSizing: "border-box",
            }}
          >
            <h2
              style={{
                fontSize: isMobile ? "18px" : "22px",
                fontWeight: 700,
                margin: "0 0 4px",
                color: "#252124",
              }}
            >
              {t.shippingInfo}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "minmax(0, 1fr)"
                  : "repeat(2, minmax(0, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label htmlFor="checkout-name" style={labelStyle}>
                  {t.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) =>
                    setCustomer({ ...customer, fullName: e.target.value })
                  }
                  placeholder={t.fullNamePh}
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" style={labelStyle}>
                  {t.phone}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer({ ...customer, phone: e.target.value })
                  }
                  placeholder={t.phonePh}
                  style={{
                    ...inputStyle,
                    textAlign: lang === "ar" ? "right" : "left",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "minmax(0, 1fr)"
                  : "repeat(2, minmax(0, 1fr))",
                gap: "14px",
              }}
            >
              <div>
                <label htmlFor="checkout-email" style={labelStyle}>
                  {t.email}
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  dir="ltr"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer({ ...customer, email: e.target.value })
                  }
                  placeholder={t.emailPh}
                  style={{
                    ...inputStyle,
                    textAlign: lang === "ar" ? "right" : "left",
                  }}
                />
              </div>

              <div>
                <label htmlFor="checkout-gov" style={labelStyle}>
                  {t.governorate}
                </label>
                <select
                  id="checkout-gov"
                  value={customer.governorate}
                  onChange={(e) =>
                    setCustomer({
                      ...customer,
                      governorate: e.target.value,
                      customGovernorate:
                        e.target.value === "other"
                          ? customer.customGovernorate
                          : "",
                    })
                  }
                  style={inputStyle}
                >
                  {governorates.map((g) => (
                    <option key={g.id} value={g.id}>
                      {lang === "ar" ? g.ar || g.en : g.en || g.ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isOtherGov && (
              <div>
                <label htmlFor="checkout-custom-gov" style={labelStyle}>
                  {t.customGovernorate}
                </label>
                <input
                  id="checkout-custom-gov"
                  type="text"
                  required
                  value={customer.customGovernorate}
                  onChange={(e) =>
                    setCustomer({
                      ...customer,
                      customGovernorate: e.target.value,
                    })
                  }
                  placeholder={t.customGovernoratePh}
                  style={inputStyle}
                />
              </div>
            )}

            <div>
              <label htmlFor="checkout-address" style={labelStyle}>
                {t.address}
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                value={customer.address}
                onChange={(e) =>
                  setCustomer({ ...customer, address: e.target.value })
                }
                placeholder={t.addressPh}
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="checkout-notes" style={labelStyle}>
                {t.notes}
              </label>
              <textarea
                id="checkout-notes"
                rows={3}
                value={customer.notes}
                onChange={(e) =>
                  setCustomer({ ...customer, notes: e.target.value })
                }
                placeholder={t.notesPh}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            {/* Payment Methods */}
            <div style={{ paddingTop: "6px" }}>
              <div style={labelStyle}>{t.payment}</div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {/* Cash on Delivery */}
                <button
                  type="button"
                  onClick={() =>
                    setCustomer({ ...customer, paymentMethod: "cod" })
                  }
                  style={{
                    textAlign: "start",
                    padding: "14px 15px",
                    borderRadius: "10px",
                    border:
                      customer.paymentMethod === "cod"
                        ? "1.5px solid #591C2C"
                        : "1px solid rgba(37, 33, 36, 0.16)",
                    backgroundColor:
                      customer.paymentMethod === "cod"
                        ? "rgba(89, 28, 44, 0.06)"
                        : "#F7F2EA",
                    cursor: "pointer",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#252124",
                      marginBottom: "3px",
                    }}
                  >
                    {t.cod}
                  </div>
                  <div
                    style={{
                      fontSize: "12.5px",
                      lineHeight: 1.55,
                      color: "rgba(37, 33, 36, 0.72)",
                    }}
                  >
                    {t.codDesc}
                  </div>
                </button>

                {/* Vodafone Cash */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setCustomer({ ...customer, paymentMethod: "vodafone" })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCustomer({ ...customer, paymentMethod: "vodafone" });
                    }
                  }}
                  style={{
                    textAlign: "start",
                    padding: "14px 15px",
                    borderRadius: "10px",
                    border:
                      customer.paymentMethod === "vodafone"
                        ? "1.5px solid #591C2C"
                        : "1px solid rgba(37, 33, 36, 0.16)",
                    backgroundColor:
                      customer.paymentMethod === "vodafone"
                        ? "rgba(89, 28, 44, 0.06)"
                        : "#F7F2EA",
                    cursor: "pointer",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#252124",
                      marginBottom: "3px",
                    }}
                  >
                    {t.vodafone}
                  </div>
                  <div
                    style={{
                      fontSize: "12.5px",
                      lineHeight: 1.55,
                      color: "rgba(37, 33, 36, 0.72)",
                    }}
                  >
                    {t.vodafoneDesc}
                  </div>

                  {customer.paymentMethod === "vodafone" && (
                    <div
                      style={{
                        marginTop: "10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                        flexWrap: "wrap",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#FCF9F4",
                        border: "1px dashed rgba(89, 28, 44, 0.35)",
                      }}
                    >
                      {vodafoneCashNumber ? (
                        <button
                          type="button"
                          onClick={handleCopyVodafone}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            background: "transparent",
                            border: "none",
                            padding: 0,
                            color: "#591C2C",
                            fontSize: "15px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          <span dir="ltr">{vodafoneCashNumber}</span>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "4px 9px",
                              borderRadius: "6px",
                              backgroundColor: "rgba(89, 28, 44, 0.1)",
                              fontSize: "11.5px",
                              fontWeight: 700,
                            }}
                          >
                            {copiedVodafone ? (
                              <>
                                <Check size={13} />
                                <span>{t.vodafoneCopied}</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>{t.copyBtn}</span>
                              </>
                            )}
                          </span>
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: "12.5px",
                            color: "#B91C1C",
                            fontWeight: 600,
                          }}
                        >
                          {t.vodafoneMissing}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* InstaPay */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setCustomer({ ...customer, paymentMethod: "instapay" })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCustomer({ ...customer, paymentMethod: "instapay" });
                    }
                  }}
                  style={{
                    textAlign: "start",
                    padding: "14px 15px",
                    borderRadius: "10px",
                    border:
                      customer.paymentMethod === "instapay"
                        ? "1.5px solid #591C2C"
                        : "1px solid rgba(37, 33, 36, 0.16)",
                    backgroundColor:
                      customer.paymentMethod === "instapay"
                        ? "rgba(89, 28, 44, 0.06)"
                        : "#F7F2EA",
                    cursor: "pointer",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#252124",
                      marginBottom: "3px",
                    }}
                  >
                    {t.instapay}
                  </div>
                  <div
                    style={{
                      fontSize: "12.5px",
                      lineHeight: 1.55,
                      color: "rgba(37, 33, 36, 0.72)",
                    }}
                  >
                    {t.instapayDesc}
                  </div>

                  {customer.paymentMethod === "instapay" && (
                    <div
                      style={{
                        marginTop: "10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                        flexWrap: "wrap",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        backgroundColor: "#FCF9F4",
                        border: "1px dashed rgba(89, 28, 44, 0.35)",
                      }}
                    >
                      {instapayIdentifier ? (
                        <button
                          type="button"
                          onClick={handleCopyInstapay}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            background: "transparent",
                            border: "none",
                            padding: 0,
                            color: "#591C2C",
                            fontSize: "14px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          <span dir="ltr">{instapayIdentifier}</span>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "4px 9px",
                              borderRadius: "6px",
                              backgroundColor: "rgba(89, 28, 44, 0.1)",
                              fontSize: "11.5px",
                              fontWeight: 700,
                            }}
                          >
                            {copiedInstapay ? (
                              <>
                                <Check size={13} />
                                <span>{t.instapayCopied}</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>{t.copyBtn}</span>
                              </>
                            )}
                          </span>
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: "12.5px",
                            color: "#B91C1C",
                            fontWeight: 600,
                          }}
                        >
                          {t.instapayMissing}
                        </span>
                      )}

                      <a
                        href={INSTAPAY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          padding: "6px 11px",
                          borderRadius: "7px",
                          backgroundColor: "#591C2C",
                          color: "#F7F2EA",
                          fontSize: "12px",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        <span>{t.openInstapay}</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div
            style={{
              backgroundColor: "#FCF9F4",
              border: "1px solid rgba(37, 33, 36, 0.14)",
              borderRadius: "14px",
              padding: isMobile ? "20px 16px" : "28px 30px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              boxSizing: "border-box",
            }}
          >
            <h2
              style={{
                fontSize: isMobile ? "18px" : "22px",
                fontWeight: 700,
                margin: 0,
                color: "#252124",
              }}
            >
              {t.summary}
            </h2>

            {/* Items */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                paddingBottom: "12px",
                borderBottom: "1px solid rgba(37, 33, 36, 0.12)",
              }}
            >
              {items.map((item, idx) => {
                const price = Number(item.priceEgp ?? item.price ?? 0);
                const qty = Number(item.qty ?? item.quantity ?? 1);
                return (
                  <div
                    key={`${item.id || item.name || "item"}-${idx}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "13.5px",
                    }}
                  >
                    <span>
                      {lang === "ar"
                        ? item.nameAr || item.name
                        : item.name || item.nameAr}{" "}
                      × {qty}
                    </span>
                    <strong>
                      {(price * qty).toLocaleString()} {t.currency}
                    </strong>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div>
              <label htmlFor="checkout-coupon" style={labelStyle}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Tag size={13} color="#591C2C" />
                  <span>{t.couponLabel}</span>
                </span>
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  id="checkout-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={t.couponPh}
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  style={{
                    padding: "0 16px",
                    borderRadius: "9px",
                    border: "1px solid #591C2C",
                    backgroundColor: "#591C2C",
                    color: "#F7F2EA",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.applyBtn}
                </button>
              </div>

              {appliedCoupon && (
                <div
                  style={{
                    marginTop: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    color: "#15803D",
                    fontWeight: 700,
                  }}
                >
                  <span>{appliedCoupon.code}</span>
                  <button
                    type="button"
                    onClick={handleClearCoupon}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "3px",
                      background: "none",
                      border: "none",
                      color: "#B91C1C",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <X size={13} />
                    <span>{t.removeCoupon}</span>
                  </button>
                </div>
              )}

              {couponFeedback && !appliedCoupon && (
                <div
                  style={{
                    marginTop: "6px",
                    fontSize: "12px",
                    color: "#B91C1C",
                  }}
                >
                  {couponFeedback.message}
                </div>
              )}
            </div>

            {/* Totals */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "9px",
                fontSize: "13.5px",
                paddingTop: "8px",
                borderTop: "1px solid rgba(37, 33, 36, 0.12)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{t.subtotal}</span>
                <strong>
                  {subtotal.toLocaleString()} {t.currency}
                </strong>
              </div>

              {discountAmount > 0 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#15803D",
                  }}
                >
                  <span>{t.discount}</span>
                  <strong>
                    -{discountAmount.toLocaleString()} {t.currency}
                  </strong>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{t.shipping}</span>
                <strong>
                  {shippingFee === 0
                    ? t.freeShipping
                    : `${shippingFee.toLocaleString()} ${t.currency}`}
                </strong>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#591C2C",
                  paddingTop: "10px",
                  borderTop: "1px solid rgba(37, 33, 36, 0.14)",
                }}
              >
                <span>{t.total}</span>
                <span>
                  {total.toLocaleString()} {t.currency}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                padding: "13px 20px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#591C2C",
                color: "#F7F2EA",
                fontSize: "14.5px",
                fontWeight: 700,
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.75 : 1,
              }}
            >
              {submitting ? t.placingOrder : t.placeOrder}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}