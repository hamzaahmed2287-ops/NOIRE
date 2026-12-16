"use client";

import React, { useEffect, useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { lang } = useLanguage();
  const [isMobile, setIsMobile] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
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

  const content = {
    ar: {
      eyebrow: "خدمة العملاء",
      title: "تواصل مع نواريه",
      subtitle:
        "لديك استفسار حول الإهداء الخاص، أو الطلبات، أو اختيار النفحة العطرية المناسبة؟ يسعد فريقنا بمساعدتك.",
      info: [
        {
          icon: Mail,
          label: "البريد الإلكتروني",
          value: "concierge@noirecandles.com",
          href: "mailto:concierge@noirecandles.com",
          ltrValue: true,
        },
        {
          icon: Phone,
          label: "واتساب / الهاتف",
          value: "+20 100 000 0000",
          href: "tel:+201000000000",
          ltrValue: true,
        },
        {
          icon: MapPin,
          label: "المشغل",
          value: "الزمالك، القاهرة، مصر",
          href: null,
          ltrValue: false,
        },
      ],
      nameLabel: "الاسم الكامل",
      namePlaceholder: "اكتب اسمك هنا",
      emailLabel: "البريد الإلكتروني",
      emailPlaceholder: "you@example.com",
      messageLabel: "الرسالة",
      messagePlaceholder: "اكتب تفاصيل استفسارك أو طلبك الخاص...",
      submitBtn: "إرسال الرسالة",
      sentTitle: "تم استلام رسالتك بنجاح",
      sentDesc:
        "شكراً لتواصلك مع نواريه. سيقوم فريقنا بالرد عليك في أقرب وقت ممكن.",
      sendAnother: "إرسال رسالة أخرى",
    },
    en: {
      eyebrow: "CONCIERGE",
      title: "Contact NOIRÉ",
      subtitle:
        "Questions about custom gifting, orders, or scent pairing? Our team is happy to assist.",
      info: [
        {
          icon: Mail,
          label: "Email",
          value: "concierge@noirecandles.com",
          href: "mailto:concierge@noirecandles.com",
          ltrValue: true,
        },
        {
          icon: Phone,
          label: "WhatsApp / Phone",
          value: "+20 100 000 0000",
          href: "tel:+201000000000",
          ltrValue: true,
        },
        {
          icon: MapPin,
          label: "Atelier",
          value: "Zamalek, Cairo, Egypt",
          href: null,
          ltrValue: true,
        },
      ],
      nameLabel: "Full Name",
      namePlaceholder: "Your name",
      emailLabel: "Email Address",
      emailPlaceholder: "you@example.com",
      messageLabel: "Message",
      messagePlaceholder: "Tell us about your order or custom gifting request...",
      submitBtn: "Send Message",
      sentTitle: "Message Received",
      sentDesc:
        "Thank you for reaching out to NOIRÉ. Our concierge team will get back to you shortly.",
      sendAnother: "Send Another Message",
    },
  };

  const t = lang === "ar" ? content.ar : content.en;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      return;
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData({ name: "", email: "", message: "" });
    setSubmitted(false);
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

  return (
    <section
      style={{
        backgroundColor: "#F7F2EA",
        color: "#252124",
        minHeight: "75vh",
        paddingBlock: isMobile ? "28px" : "60px",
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
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "minmax(0, 0.95fr) minmax(0, 1.05fr)",
          gap: isMobile ? "24px" : "48px",
          alignItems: "start",
          boxSizing: "border-box",
        }}
      >
        {/* Left / Start Column: Header + Contact Details */}
        <div style={{ minWidth: 0, boxSizing: "border-box" }}>
          <div
            style={{
              fontSize: "11.5px",
              fontWeight: 700,
              letterSpacing: lang === "en" ? "0.15em" : "0",
              color: "#591C2C",
              marginBottom: "8px",
            }}
          >
            {t.eyebrow}
          </div>

          <h1
            style={{
              fontSize: isMobile ? "28px" : "42px",
              fontWeight: 700,
              color: "#252124",
              margin: "0 0 10px",
              lineHeight: lang === "ar" ? 1.3 : 1.15,
              letterSpacing: "0",
            }}
          >
            {t.title}
          </h1>

          <p
            style={{
              fontSize: isMobile ? "14px" : "15.5px",
              lineHeight: 1.75,
              color: "rgba(37, 33, 36, 0.82)",
              margin: "0 0 22px",
              maxWidth: "480px",
            }}
          >
            {t.subtitle}
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {t.info.map((item) => {
              const Icon = item.icon;
              const valueNode = (
                <span
                  dir={item.ltrValue ? "ltr" : undefined}
                  style={{
                    display: "inline-block",
                    fontSize: isMobile ? "14px" : "15px",
                    fontWeight: 700,
                    color: "#252124",
                    wordBreak: "break-word",
                  }}
                >
                  {item.value}
                </span>
              );

              return (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: isMobile ? "12px 14px" : "14px 16px",
                    borderRadius: "11px",
                    backgroundColor: "#FCF9F4",
                    border: "1px solid rgba(37, 33, 36, 0.12)",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "9px",
                      backgroundColor: "rgba(89, 28, 44, 0.09)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} color="#591C2C" />
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: "11.5px",
                        fontWeight: 600,
                        color: "rgba(37, 33, 36, 0.65)",
                        marginBottom: "2px",
                      }}
                    >
                      {item.label}
                    </div>
                    {item.href ? (
                      <a
                        href={item.href}
                        style={{ textDecoration: "none", color: "inherit" }}
                      >
                        {valueNode}
                      </a>
                    ) : (
                      valueNode
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right / End Column: Form Card */}
        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.14)",
            borderRadius: "14px",
            padding: isMobile ? "20px 16px" : "28px 32px",
            boxSizing: "border-box",
            minWidth: 0,
          }}
        >
          {submitted ? (
            <div
              style={{
                textAlign: "center",
                paddingBlock: "28px",
                paddingInline: "12px",
              }}
            >
              <CheckCircle2
                size={36}
                color="#591C2C"
                style={{ margin: "0 auto 12px" }}
              />
              <h2
                style={{
                  fontSize: isMobile ? "20px" : "24px",
                  fontWeight: 700,
                  margin: "0 0 8px",
                  color: "#252124",
                }}
              >
                {t.sentTitle}
              </h2>
              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.75,
                  color: "rgba(37, 33, 36, 0.78)",
                  margin: "0 0 20px",
                }}
              >
                {t.sentDesc}
              </p>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  padding: "10px 18px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: "#591C2C",
                  color: "#F7F2EA",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t.sendAnother}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <div>
                <label htmlFor="contact-name" style={labelStyle}>
                  {t.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder={t.namePlaceholder}
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="contact-email" style={labelStyle}>
                  {t.emailLabel}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  dir="ltr"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder={t.emailPlaceholder}
                  style={{
                    ...inputStyle,
                    textAlign: lang === "ar" ? "right" : "left",
                  }}
                />
              </div>

              <div>
                <label htmlFor="contact-message" style={labelStyle}>
                  {t.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder={t.messagePlaceholder}
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                    minHeight: "105px",
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px 20px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: "#591C2C",
                  color: "#F7F2EA",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                <Send size={15} />
                <span>{t.submitBtn}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}