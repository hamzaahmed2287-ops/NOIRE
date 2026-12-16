"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  RotateCcw,
  Check,
  X,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useLanguage } from "@/context/LanguageContext";
import ImageUploader from "@/components/admin/ImageUploader";

const EMPTY_FORM = {
  name: "",
  nameAr: "",
  slug: "",
  category: "Signature Candles",
  categoryAr: "شموع مميزة",
  priceEgp: 1850,
  stock: 15,
  burnTime: "55 hrs",
  size: "240g",
  scentNotes: "",
  scentNotesAr: "",
  description: "",
  descriptionAr: "",
  image: "/images/products/muse-ceramic.jpg",
  featured: true,
  visible: true,
  active: true,
};

function slugifyText(str = "") {
  return str
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AdminProductsPage() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductVisibility,
    resetProducts,
  } = useAdmin();
  const { lang } = useLanguage?.() || { lang: "ar" };

  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== "undefined") {
        setIsMobile(window.innerWidth < 860);
      }
    };
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      slug: "",
    });
    setFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      nameAr: product.nameAr || "",
      slug: product.slug || "",
      category: product.category || "Signature Candles",
      categoryAr: product.categoryAr || "شموع مميزة",
      priceEgp: Number(product.priceEgp) || 0,
      stock: Number(product.stock) || 0,
      burnTime: product.burnTime || "55 hrs",
      size: product.size || "240g",
      scentNotes: product.scentNotes || product.scent || "",
      scentNotesAr: product.scentNotesAr || product.scentAr || "",
      description: product.description || "",
      descriptionAr: product.descriptionAr || "",
      image: product.image || "/images/products/muse-ceramic.jpg",
      featured: Boolean(product.featured),
      visible: product.visible !== false && product.active !== false,
      active: product.active !== false && product.visible !== false,
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() && !form.nameAr.trim()) return;

    const finalNameEn = form.name.trim() || form.nameAr.trim();
    const finalNameAr = form.nameAr.trim() || form.name.trim();
    const baseSlug = form.slug.trim() || slugifyText(finalNameEn) || "candle";
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const finalSlug = editingId ? baseSlug : `${baseSlug}-${uniqueSuffix}`;

    const isItemVisible = Boolean(form.visible);

    const payload = {
      ...form,
      name: finalNameEn,
      nameAr: finalNameAr,
      slug: finalSlug,
      scent: form.scentNotes || "",
      scentAr: form.scentNotesAr || "",
      priceEgp: Number(form.priceEgp) || 0,
      stock: Number(form.stock) || 0,
      visible: isItemVisible,
      active: isItemVisible,
    };

    if (editingId) {
      updateProduct(editingId, payload);
      showToast(
        lang === "ar"
          ? "تم تحديث المنتج ومزامنته مع المتجر!"
          : "Product updated and synced with storefront!"
      );
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } else {
      addProduct({
        ...payload,
        id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });
      showToast(
        lang === "ar"
          ? "تم إضافة المنتج! يمكنك إضافة منتج آخر الآن."
          : "Product added! You can add another one now."
      );
      // نعيد ضبط الفورم ونبقيه مفتوحاً أو نغلقه حسب رغبتك؛ هنا نبقيه جاهزاً لإضافة منتج جديد فوراً
      setForm({
        ...EMPTY_FORM,
        category: form.category,
        categoryAr: form.categoryAr,
      });
    }
  };

  const handleDelete = (id) => {
    deleteProduct(id);
    showToast(lang === "ar" ? "تم حذف المنتج." : "Product deleted.");
  };

  const handleResetCatalog = () => {
    resetProducts();
    showToast(
      lang === "ar"
        ? "تمت استعادة الكتالوج الافتراضي."
        : "Default catalog restored."
    );
  };

  const safeProducts = Array.isArray(products) ? products : [];

  const categories = Array.from(
    new Set(
      safeProducts
        .map((p) => (lang === "ar" ? p.categoryAr || p.category : p.category))
        .filter(Boolean)
    )
  );

  const filteredProducts = safeProducts.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.name || "").toLowerCase().includes(q) ||
      (p.nameAr || "").toLowerCase().includes(q) ||
      (p.scentNotes || p.scent || "").toLowerCase().includes(q) ||
      (p.scentNotesAr || p.scentAr || "").toLowerCase().includes(q);

    const catLabel = lang === "ar" ? p.categoryAr || p.category : p.category;
    const matchesCat = categoryFilter === "ALL" || catLabel === categoryFilter;

    return matchesSearch && matchesCat;
  });

  const t = {
    eyebrow: lang === "ar" ? "إدارة الكتالوج" : "CATALOG MANAGEMENT",
    title: lang === "ar" ? "المنتجات" : "Products",
    subtitle:
      lang === "ar"
        ? "إضافة وتعديل وإخفاء وحذف الشموع مع رفع الصور من الجهاز ومزامنة فورية مع المتجر."
        : "Add, edit, toggle visibility, and delete candles with device image uploads and live storefront sync.",
    addBtn: lang === "ar" ? "إضافة منتج" : "Add Product",
    resetBtn: lang === "ar" ? "استعادة الافتراضي" : "Reset Default",
    searchPh:
      lang === "ar"
        ? "ابحث باسم الشمعة أو النوتات..."
        : "Search candle or scent notes...",
    allCats: lang === "ar" ? "كل الأقسام" : "All Categories",
    editTitle: lang === "ar" ? "تعديل منتج" : "Edit Product",
    createTitle: lang === "ar" ? "إضافة منتج جديد" : "Create New Product",
    nameEn: lang === "ar" ? "الاسم (إنجليزي)" : "Name (EN)",
    nameAr: lang === "ar" ? "الاسم (عربي)" : "Name (AR)",
    slugLbl: lang === "ar" ? "الرابط المختصر (Slug)" : "Slug",
    catEn: lang === "ar" ? "القسم (إنجليزي)" : "Category (EN)",
    catAr: lang === "ar" ? "القسم (عربي)" : "Category (AR)",
    priceLbl: lang === "ar" ? "السعر (ج.م)" : "Price (EGP)",
    stockLbl: lang === "ar" ? "المخزون" : "Stock",
    burnLbl: lang === "ar" ? "مدة الاشتعال" : "Burn Time",
    sizeLbl: lang === "ar" ? "الحجم" : "Size",
    notesEn: lang === "ar" ? "نوتات العطر (إنجليزي)" : "Scent Notes (EN)",
    notesAr: lang === "ar" ? "نوتات العطر (عربي)" : "Scent Notes (AR)",
    descEn: lang === "ar" ? "الوصف (إنجليزي)" : "Description (EN)",
    descAr: lang === "ar" ? "الوصف (عربي)" : "Description (AR)",
    featuredLbl: lang === "ar" ? "مميز في الرئيسية" : "Featured on Home",
    visibleLbl: lang === "ar" ? "ظاهر في المتجر" : "Visible in Store",
    saveBtn: lang === "ar" ? "حفظ المنتج" : "Save Product",
    cancelBtn: lang === "ar" ? "إغلاق" : "Close",
    currency: lang === "ar" ? "ج.م" : "EGP",
    stockWord: lang === "ar" ? "متاح:" : "Stock:",
    hiddenBadge: lang === "ar" ? "مخفي" : "Hidden",
    featuredBadge: lang === "ar" ? "مميز" : "Featured",
    emptyState:
      lang === "ar"
        ? "لا توجد منتجات مطابقة للبحث أو الفلتر الحالي."
        : "No products match your search or filter.",
  };

  const inputStyle = {
    width: "100%",
    padding: "9px 11px",
    borderRadius: "8px",
    border: "1px solid rgba(37, 33, 36, 0.2)",
    backgroundColor: "#FCF9F4",
    color: "#252124",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
    minWidth: 0,
  };

  const labelStyle = {
    display: "block",
    fontSize: "11.5px",
    fontWeight: 700,
    color: "#252124",
    marginBottom: "4px",
  };

  const pairStyle = {
    display: "grid",
    gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "1fr 1fr",
    gap: "12px",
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
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            insetInlineEnd: "16px",
            zIndex: 80,
            backgroundColor: "#35131D",
            color: "#F7F2EA",
            border: "1px solid #C6A77B",
            padding: "11px 14px",
            borderRadius: "10px",
            fontSize: "12.5px",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Check size={15} color="#C6A77B" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header */}
      <div
        style={{
          display: "flex",
          alignItems: isMobile ? "stretch" : "center",
          justifyContent: "space-between",
          flexDirection: isMobile ? "column" : "row",
          gap: "12px",
        }}
      >
        <div style={{ minWidth: 0 }}>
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
              fontSize: isMobile ? "22px" : "30px",
              fontWeight: 700,
              margin: "0 0 4px",
            }}
          >
            {t.title}
          </h1>
          <p
            style={{
              fontSize: "13px",
              color: "rgba(37, 33, 36, 0.72)",
              margin: 0,
            }}
          >
            {t.subtitle}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={handleResetCatalog}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 13px",
              borderRadius: "8px",
              border: "1px solid rgba(37, 33, 36, 0.2)",
              backgroundColor: "#FCF9F4",
              color: "#252124",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={13} />
            <span>{t.resetBtn}</span>
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 15px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#591C2C",
              color: "#F7F2EA",
              fontSize: "12.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Plus size={15} color="#C6A77B" />
            <span>{t.addBtn}</span>
          </button>
        </div>
      </div>

      {/* Create / Edit Product Panel */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid #C6A77B",
            borderRadius: "14px",
            padding: isMobile ? "14px" : "22px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 700,
                margin: 0,
                color: "#591C2C",
              }}
            >
              {editingId ? t.editTitle : t.createTitle}
            </h2>

            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label={t.cancelBtn}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "30px",
                height: "30px",
                borderRadius: "7px",
                border: "1px solid rgba(37, 33, 36, 0.18)",
                backgroundColor: "#F7F2EA",
                color: "#252124",
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "minmax(0, 1fr)"
                : "minmax(0, 1.35fr) minmax(0, 0.85fr)",
              gap: "18px",
              alignItems: "start",
            }}
          >
            {/* Left Fields */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                minWidth: 0,
              }}
            >
              <div style={pairStyle}>
                <div>
                  <label style={labelStyle}>{t.nameAr}</label>
                  <input
                    type="text"
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.nameEn}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                        slug: editingId
                          ? form.slug
                          : slugifyText(e.target.value),
                      })
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={pairStyle}>
                <div>
                  <label style={labelStyle}>{t.catAr}</label>
                  <input
                    type="text"
                    value={form.categoryAr}
                    onChange={(e) =>
                      setForm({ ...form, categoryAr: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.catEn}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
                  gap: "10px",
                }}
              >
                <div>
                  <label style={labelStyle}>{t.priceLbl}</label>
                  <input
                    type="number"
                    value={form.priceEgp}
                    onChange={(e) =>
                      setForm({ ...form, priceEgp: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.stockLbl}</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.sizeLbl}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.burnLbl}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.burnTime}
                    onChange={(e) =>
                      setForm({ ...form, burnTime: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={pairStyle}>
                <div>
                  <label style={labelStyle}>{t.notesAr}</label>
                  <input
                    type="text"
                    value={form.scentNotesAr}
                    onChange={(e) =>
                      setForm({ ...form, scentNotesAr: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.notesEn}</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.scentNotes}
                    onChange={(e) =>
                      setForm({ ...form, scentNotes: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={pairStyle}>
                <div>
                  <label style={labelStyle}>{t.descAr}</label>
                  <textarea
                    rows={2}
                    value={form.descriptionAr}
                    onChange={(e) =>
                      setForm({ ...form, descriptionAr: e.target.value })
                    }
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t.descEn}</label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>{t.slugLbl}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.visible}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        visible: e.target.checked,
                        active: e.target.checked,
                      })
                    }
                  />
                  <span>{t.visibleLbl}</span>
                </label>

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                  />
                  <span>{t.featuredLbl}</span>
                </label>
              </div>
            </div>

            {/* Right Column: Device Image Uploader */}
            <div
              style={{
                backgroundColor: "#F7F2EA",
                border: "1px solid rgba(37, 33, 36, 0.12)",
                borderRadius: "12px",
                padding: "14px",
                minWidth: 0,
              }}
            >
              <ImageUploader
                value={form.image}
                onChange={(imgUrl) => setForm({ ...form, image: imgUrl })}
                lang={lang}
                previewHeight={175}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              paddingTop: "4px",
            }}
          >
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              style={{
                padding: "10px 16px",
                borderRadius: "8px",
                border: "1px solid rgba(37, 33, 36, 0.2)",
                backgroundColor: "#F7F2EA",
                color: "#252124",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {t.cancelBtn}
            </button>

            <button
              type="submit"
              style={{
                padding: "10px 22px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#591C2C",
                color: "#F7F2EA",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {t.saveBtn}
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Filter */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "minmax(0, 1.4fr) minmax(0, 0.6fr)",
          gap: "10px",
        }}
      >
        <div style={{ position: "relative", minWidth: 0 }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              top: "50%",
              transform: "translateY(-50%)",
              insetInlineStart: "11px",
              color: "rgba(37, 33, 36, 0.5)",
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPh}
            style={{
              ...inputStyle,
              paddingInlineStart: "34px",
            }}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={inputStyle}
        >
          <option value="ALL">{t.allCats}</option>
          {categories.map((cat, idx) => (
            <option key={`${cat}-${idx}`} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div
          style={{
            backgroundColor: "#FCF9F4",
            border: "1px solid rgba(37, 33, 36, 0.12)",
            borderRadius: "12px",
            padding: "32px 18px",
            textAlign: "center",
            fontSize: "13.5px",
            fontWeight: 600,
            color: "rgba(37, 33, 36, 0.7)",
          }}
        >
          {t.emptyState}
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
          {filteredProducts.map((product, index) => {
            const displayName =
              lang === "ar" ? product.nameAr || product.name : product.name;
            const displayNotes =
              lang === "ar"
                ? product.scentNotesAr || product.scentNotes || product.scent
                : product.scentNotes || product.scent;
            const isVisible =
              product.visible !== false && product.active !== false;
            const uniqueKey = `${product.id ?? "prod"}-${
              product.slug ?? "item"
            }-${index}`;

            return (
              <div
                key={uniqueKey}
                style={{
                  backgroundColor: "#FCF9F4",
                  border: "1px solid rgba(37, 33, 36, 0.12)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  opacity: isVisible ? 1 : 0.65,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    height: "170px",
                    backgroundColor: "#241117",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <img
                    src={product.image || "/images/products/muse-ceramic.jpg"}
                    alt={displayName}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />

                  <div
                    style={{
                      position: "absolute",
                      top: "8px",
                      insetInlineStart: "8px",
                      display: "flex",
                      gap: "5px",
                    }}
                  >
                    {product.featured && (
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: "999px",
                          backgroundColor: "#35131D",
                          color: "#C6A77B",
                          fontSize: "10px",
                          fontWeight: 700,
                        }}
                      >
                        {t.featuredBadge}
                      </span>
                    )}
                    {!isVisible && (
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: "999px",
                          backgroundColor: "#9E1B32",
                          color: "#F7F2EA",
                          fontSize: "10px",
                          fontWeight: 700,
                        }}
                      >
                        {t.hiddenBadge}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    padding: "13px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    flex: 1,
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: "8px",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "16px",
                          fontWeight: 700,
                          margin: 0,
                          color: "#252124",
                        }}
                      >
                        {displayName}
                      </h3>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#591C2C",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {Number(product.priceEgp || 0).toLocaleString()}{" "}
                        {t.currency}
                      </span>
                    </div>

                    {displayNotes && (
                      <p
                        style={{
                          fontSize: "12px",
                          color: "rgba(37, 33, 36, 0.68)",
                          margin: "4px 0 0",
                        }}
                      >
                        {displayNotes}
                      </p>
                    )}

                    <div
                      style={{
                        marginTop: "6px",
                        fontSize: "11.5px",
                        color: "rgba(37, 33, 36, 0.72)",
                        fontWeight: 600,
                      }}
                    >
                      {t.stockWord} {product.stock ?? 0} · {product.size || "240g"}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      paddingTop: "8px",
                      borderTop: "1px solid rgba(37, 33, 36, 0.08)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      style={{
                        flex: 1,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "5px",
                        padding: "7px 8px",
                        borderRadius: "7px",
                        border: "1px solid rgba(37, 33, 36, 0.18)",
                        backgroundColor: "#F7F2EA",
                        color: "#252124",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Pencil size={12} />
                      <span>{lang === "ar" ? "تعديل" : "Edit"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleProductVisibility(product.id)}
                      aria-label="Toggle Visibility"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "7px 9px",
                        borderRadius: "7px",
                        border: "1px solid rgba(37, 33, 36, 0.18)",
                        backgroundColor: "#F7F2EA",
                        color: "#591C2C",
                        cursor: "pointer",
                      }}
                    >
                      {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      aria-label="Delete Product"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "7px 9px",
                        borderRadius: "7px",
                        border: "1px solid rgba(158, 27, 50, 0.25)",
                        backgroundColor: "rgba(158, 27, 50, 0.08)",
                        color: "#9E1B32",
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}