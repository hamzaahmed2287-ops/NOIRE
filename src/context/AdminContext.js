"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ADMIN_STORAGE_KEY, DEFAULT_STORE_PRODUCTS } from "@/lib/catalogStore";

const STORAGE_KEY = ADMIN_STORAGE_KEY || "noire_super_admin_v1";

const DEFAULT_HERO = {
  badgeEn: "HAND-POURED IN SMALL BATCHES",
  badgeAr: "مصبوبة يدوياً بكميات محدودة",
  titleEn: "Where Scent Becomes Atmosphere",
  titleAr: "حيث يتحول العطر إلى حالة من السكينة",
  descEn:
    "Sculptural vessels and layered botanical fragrances crafted to linger long after the flame goes out.",
  descAr:
    "أوانٍ منحوتة وتركيبات عطرية نباتية متعددة الطبقات مصممة لتبقى طويلاً بعد انطفاء الشعلة.",
  primaryBtnEn: "Explore Collection",
  primaryBtnAr: "استكشف التشكيلة",
  primaryBtnLink: "/shop",
  secondaryBtnEn: "Our Craft",
  secondaryBtnAr: "حرفتنا",
  secondaryBtnLink: "/our-story",
  featuredTagEn: "FEATURED EDITION",
  featuredTagAr: "إصدار مميز",
  featuredNameEn: "Velours Burgundy Noir",
  featuredNameAr: "فيلور بورغندي نوار",
  featuredPriceEgp: 2100,
  featuredImage: "/images/products/velours-burgundy.jpg",
  featuredLink: "/product/velours-burgundy",
};

const INITIAL_DATA = {
  hero: DEFAULT_HERO,
  products: DEFAULT_STORE_PRODUCTS,
  orders: [],
  coupons: [
    {
      id: "c1",
      code: "NOIRE10",
      type: "percent",
      value: 10,
      minOrder: 500,
      usedCount: 0,
      active: true,
    },
    {
      id: "c2",
      code: "NOIRE200",
      type: "fixed",
      value: 200,
      minOrder: 1500,
      usedCount: 0,
      active: true,
    },
    {
      id: "c3",
      code: "FREESHIP",
      type: "freeShipping",
      value: 0,
      minOrder: 0,
      usedCount: 0,
      active: true,
    },
  ],
  shippingZones: [
    { id: "cairo", en: "Cairo", ar: "القاهرة", fee: 75, estDays: "1-2 Days", active: true },
    { id: "giza", en: "Giza", ar: "الجيزة", fee: 75, estDays: "1-2 Days", active: true },
    { id: "alexandria", en: "Alexandria", ar: "الإسكندرية", fee: 100, estDays: "2-3 Days", active: true },
    { id: "other", en: "Other Governorates", ar: "محافظات أخرى", fee: 120, estDays: "3-5 Days", active: true },
  ],
  settings: {
    brandNameEn: "NOIRÉ",
    brandNameAr: "نواريه",
    freeShippingThreshold: 2500,
    vodafoneCashNumber: "01000000000",
    instapayIdentifier: "noire@instapay",
    instapayUrl: "https://www.instapay.eg/",
    supportWhatsApp: "+20 100 000 0000",
    supportEmail: "concierge@noirecandles.com",
    adminPasscode: "noire2026",
  },
};

const AdminContext = createContext(null);

function normalizeProductDoc(raw, docId, index = 0) {
  const priceVal = Number(raw?.priceEgp ?? raw?.price ?? 0);
  const id = String(raw?.id || docId || `prod-${Date.now()}-${index}`);
  const slug = String(raw?.slug || id);
  const activeFlag = raw?.active !== false && raw?.visible !== false;

  return {
    ...raw,
    id,
    slug,
    name: raw?.name || raw?.nameAr || "",
    nameAr: raw?.nameAr || raw?.name || "",
    priceEgp: Number.isFinite(priceVal) ? priceVal : 0,
    price: Number.isFinite(priceVal) ? priceVal : 0,
    stock: Number.isFinite(Number(raw?.stock)) ? Number(raw?.stock) : 10,
    image: typeof raw?.image === "string" ? raw.image : "",
    active: activeFlag,
    visible: activeFlag,
    sortOrder: raw?.sortOrder ?? index + 1,
  };
}

function safeSaveStorage(key, payload) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
    return true;
  } catch {
    // في حال امتلاء localStorage بسبب حجم صور base64، نحاول حفظ نسخة خفيفة بدون بيانات الصور الكبيرة
    try {
      const lightweightPayload = {
        ...payload,
        products: Array.isArray(payload?.products)
          ? payload.products.map((p) => ({
              ...p,
              image:
                typeof p?.image === "string" && p.image.startsWith("data:")
                  ? ""
                  : p?.image || "",
            }))
          : [],
      };
      window.localStorage.setItem(key, JSON.stringify(lightweightPayload));
      return true;
    } catch {
      return false;
    }
  }
}

export function AdminProvider({ children }) {
  const [data, setData] = useState(INITIAL_DATA);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    async function initStore() {
      let baseState = { ...INITIAL_DATA };

      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          baseState = {
            ...baseState,
            ...parsed,
            products: Array.isArray(parsed?.products) ? parsed.products : [],
            orders: Array.isArray(parsed?.orders) ? parsed.orders : [],
            coupons: Array.isArray(parsed?.coupons)
              ? parsed.coupons
              : baseState.coupons,
            shippingZones: Array.isArray(parsed?.shippingZones)
              ? parsed.shippingZones
              : baseState.shippingZones,
            hero: { ...DEFAULT_HERO, ...(parsed?.hero || {}) },
            settings: { ...baseState.settings, ...(parsed?.settings || {}) },
          };
        }
      } catch {
        // ignore localStorage errors
      }

      try {
        const [prodSnap, orderSnap] = await Promise.all([
          getDocs(collection(db, "products")),
          getDocs(collection(db, "orders")),
        ]);

        if (!active) return;

        const firestoreProducts = prodSnap.docs.map((d, idx) =>
          normalizeProductDoc(d.data(), d.id, idx)
        );
        const firestoreOrders = orderSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() || {}),
        }));

        baseState = {
          ...baseState,
          products:
            firestoreProducts.length > 0 ? firestoreProducts : baseState.products,
          orders:
            firestoreOrders.length > 0 ? firestoreOrders : baseState.orders,
        };
      } catch (err) {
        console.warn("Firestore sync notice in AdminProvider:", err);
      }

      if (!active) return;
      setData(baseState);
      safeSaveStorage(STORAGE_KEY, baseState);
      setHydrated(true);
    }

    initStore();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    safeSaveStorage(STORAGE_KEY, data);
  }, [data, hydrated]);

  // Hero Update
  const updateHero = (updates) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        hero: { ...(prev.hero || DEFAULT_HERO), ...updates },
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  const resetHero = () => {
    setData((prev) => {
      const nextData = {
        ...prev,
        hero: DEFAULT_HERO,
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  // Products CRUD
  const addProduct = async (product) => {
    const id = String(
      product?.id || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    );
    const slug = String(product?.slug || id);
    const priceVal = Number(product?.priceEgp ?? product?.price ?? 0);
    const activeFlag = product?.active !== false && product?.visible !== false;

    const newItem = {
      ...product,
      id,
      slug,
      name: product?.name || product?.nameAr || "",
      nameAr: product?.nameAr || product?.name || "",
      priceEgp: Number.isFinite(priceVal) ? priceVal : 0,
      price: Number.isFinite(priceVal) ? priceVal : 0,
      stock: Number.isFinite(Number(product?.stock)) ? Number(product?.stock) : 10,
      image: typeof product?.image === "string" ? product.image : "",
      active: activeFlag,
      visible: activeFlag,
    };

    setData((prev) => {
      const nextProducts = [newItem, ...(prev.products || [])];
      const nextData = { ...prev, products: nextProducts };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-catalog-updated"));
    }

    try {
      await setDoc(doc(db, "products", id), newItem);
    } catch (err) {
      console.warn("Error adding product to Firestore:", err);
    }
  };

  const updateProduct = async (id, updates) => {
    const targetId = String(id);
    let updatedItem = null;

    setData((prev) => {
      const nextActive =
        updates.active !== undefined
          ? Boolean(updates.active)
          : updates.visible !== undefined
          ? Boolean(updates.visible)
          : undefined;

      const nextProducts = (prev.products || []).map((p) => {
        if (String(p.id) !== targetId) return p;
        const priceVal =
          updates.priceEgp !== undefined || updates.price !== undefined
            ? Number(updates.priceEgp ?? updates.price ?? 0)
            : Number(p.priceEgp ?? p.price ?? 0);

        const merged = {
          ...p,
          ...updates,
          priceEgp: Number.isFinite(priceVal) ? priceVal : 0,
          price: Number.isFinite(priceVal) ? priceVal : 0,
        };
        if (nextActive !== undefined) {
          merged.active = nextActive;
          merged.visible = nextActive;
        }
        updatedItem = merged;
        return merged;
      });

      const nextData = { ...prev, products: nextProducts };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-catalog-updated"));
    }

    if (updatedItem) {
      try {
        await setDoc(doc(db, "products", targetId), updatedItem, { merge: true });
      } catch (err) {
        console.warn("Error updating product in Firestore:", err);
      }
    }
  };

  const toggleProductVisibility = async (id) => {
    const targetId = String(id);
    const current = (data.products || []).find((p) => String(p.id) === targetId);
    if (!current) return;
    const nextState = !(current.active !== false && current.visible !== false);
    await updateProduct(targetId, { active: nextState, visible: nextState });
  };

  const deleteProduct = async (id) => {
    const targetId = String(id);

    setData((prev) => {
      const nextProducts = (prev.products || []).filter(
        (p) => String(p.id) !== targetId
      );
      const nextData = { ...prev, products: nextProducts };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-catalog-updated"));
    }

    try {
      await deleteDoc(doc(db, "products", targetId));
    } catch (err) {
      console.warn("Error deleting product from Firestore:", err);
    }
  };

  const resetProducts = async () => {
    const currentList = data.products || [];

    setData((prev) => {
      const nextData = { ...prev, products: [] };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-catalog-updated"));
    }

    try {
      if (currentList.length > 0) {
        const batch = writeBatch(db);
        currentList.forEach((p) => {
          if (p?.id) {
            batch.delete(doc(db, "products", String(p.id)));
          }
        });
        await batch.commit();
      }
    } catch (err) {
      console.warn("Error clearing products in Firestore:", err);
    }
  };

  // Orders CRUD
  const addOrder = async (order) => {
    const orderId = String(order?.id || `NR-${Date.now().toString().slice(-6)}`);
    const newOrder = {
      ...order,
      id: orderId,
      status: order?.status || "pending",
      items: Array.isArray(order?.items) ? order.items : [],
      subtotal: Number(order?.subtotal ?? 0),
      discount: Number(order?.discount ?? 0),
      shippingFee: Number(order?.shippingFee ?? 0),
      total: Number(order?.total ?? order?.subtotal ?? 0),
      createdAt:
        order?.createdAt ||
        new Date().toLocaleString("ar-EG", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
    };

    let updatedProductsList = [];

    setData((prev) => {
      const existingIds = new Set((prev.orders || []).map((o) => String(o.id)));
      const nextOrders = existingIds.has(orderId)
        ? (prev.orders || []).map((o) => (String(o.id) === orderId ? newOrder : o))
        : [newOrder, ...(prev.orders || [])];

      const updatedProducts = (prev.products || []).map((prod) => {
        const orderedItem = newOrder.items.find(
          (item) =>
            (item.id && String(item.id) === String(prod.id)) ||
            (item.slug && prod.slug && String(item.slug) === String(prod.slug)) ||
            (item.name && prod.name && item.name === prod.name)
        );
        if (!orderedItem) return prod;
        const orderedQty = Number(orderedItem.qty ?? orderedItem.quantity ?? 1);
        const nextStock = Math.max(0, Number(prod.stock ?? 10) - orderedQty);
        return { ...prod, stock: nextStock };
      });

      updatedProductsList = updatedProducts;
      const nextData = {
        ...prev,
        orders: nextOrders,
        products: updatedProducts,
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-orders-updated"));
    }

    try {
      await setDoc(doc(db, "orders", orderId), newOrder);
      for (const prod of updatedProductsList) {
        if (prod?.id) {
          await setDoc(
            doc(db, "products", String(prod.id)),
            { stock: prod.stock },
            { merge: true }
          );
        }
      }
    } catch (err) {
      console.warn("Error saving order to Firestore:", err);
    }
  };

  const updateOrderStatus = async (id, status) => {
    const targetId = String(id);
    setData((prev) => {
      const nextData = {
        ...prev,
        orders: (prev.orders || []).map((o) =>
          String(o.id) === targetId ? { ...o, status } : o
        ),
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-orders-updated"));
    }

    try {
      await setDoc(doc(db, "orders", targetId), { status }, { merge: true });
    } catch (err) {
      console.warn("Error updating order status in Firestore:", err);
    }
  };

  const deleteOrder = async (id) => {
    const targetId = String(id);
    setData((prev) => {
      const nextData = {
        ...prev,
        orders: (prev.orders || []).filter((o) => String(o.id) !== targetId),
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("noire-orders-updated"));
    }

    try {
      await deleteDoc(doc(db, "orders", targetId));
    } catch (err) {
      console.warn("Error deleting order in Firestore:", err);
    }
  };

  // Coupons CRUD
  const addCoupon = (coupon) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        coupons: [coupon, ...(prev.coupons || [])],
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  const toggleCoupon = (id) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        coupons: (prev.coupons || []).map((c) =>
          c.id === id ? { ...c, active: !c.active } : c
        ),
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  const deleteCoupon = (id) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        coupons: (prev.coupons || []).filter((c) => c.id !== id),
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  // Shipping Zones
  const updateShippingZone = (id, updates) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        shippingZones: (prev.shippingZones || []).map((z) =>
          z.id === id ? { ...z, ...updates } : z
        ),
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  const addShippingZone = (zone) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        shippingZones: [...(prev.shippingZones || []), zone],
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  // Settings
  const updateSettings = (updates) => {
    setData((prev) => {
      const nextData = {
        ...prev,
        settings: { ...prev.settings, ...updates },
      };
      safeSaveStorage(STORAGE_KEY, nextData);
      return nextData;
    });
  };

  const resetDemoData = () => {
    const cleanData = {
      ...INITIAL_DATA,
      products: [],
      orders: [],
    };
    setData(cleanData);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AdminContext.Provider
      value={{
        ...data,
        hydrated,
        updateHero,
        resetHero,
        addProduct,
        updateProduct,
        toggleProductVisibility,
        deleteProduct,
        resetProducts,
        addOrder,
        updateOrderStatus,
        deleteOrder,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        updateShippingZone,
        addShippingZone,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }
  return ctx;
}