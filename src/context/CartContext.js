"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
export const CART_STORAGE_KEY = "noire_cart_v1";

const FALLBACK_IMAGE = "/images/products/muse-ceramic.jpg";

function resolveProductImage(product) {
  if (!product) return FALLBACK_IMAGE;
  if (typeof product.image === "string" && product.image.trim()) {
    return product.image.trim();
  }
  if (Array.isArray(product.images) && product.images.length > 0) {
    const first = product.images[0];
    if (typeof first === "string" && first.trim()) return first.trim();
    if (first?.url) return first.url;
  }
  return FALLBACK_IMAGE;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // تجاهل البيانات التالفة في التخزين المحلي
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // تجاهل خطأ امتلاء مساحة التخزين
    }
  }, [items, hydrated]);

  const addItem = (product, qty = 1) => {
    if (!product) return;

    const addAmount = Math.max(1, Number(qty) || 1);
    const rawPrice =
      product.salePrice && Number(product.salePrice) > 0
        ? Number(product.salePrice)
        : Number(product.priceEgp ?? product.price ?? 0);
    const effectivePrice = Number.isFinite(rawPrice) ? rawPrice : 0;
    const maxStock =
      Number(product.stock) > 0 ? Number(product.stock) : 99;
    const resolvedImg = resolveProductImage(product);

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          String(item.id) === String(product.id) ||
          (product.slug && String(item.slug) === String(product.slug))
      );

      if (existingIndex !== -1) {
        const existing = prev[existingIndex];
        const currentQty = Number(existing.qty ?? existing.quantity ?? 1);
        const nextQty = Math.min(currentQty + addAmount, maxStock);

        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                qty: nextQty,
                quantity: nextQty,
                price: effectivePrice,
                priceEgp: effectivePrice,
                image: resolvedImg || item.image || FALLBACK_IMAGE,
                name: product.name || item.name,
                nameAr: product.nameAr || item.nameAr,
                stock: maxStock,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id ?? product.slug ?? `item-${Date.now()}`,
          slug: product.slug || "",
          name: product.name || product.nameAr || "",
          nameAr: product.nameAr || product.name || "",
          price: effectivePrice,
          priceEgp: effectivePrice,
          size: product.size || "",
          image: resolvedImg,
          stock: maxStock,
          qty: Math.min(addAmount, maxStock),
          quantity: Math.min(addAmount, maxStock),
        },
      ];
    });
  };

  const updateQty = (id, qty) => {
    const nextQty = Number(qty);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      removeItem(id);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        const matches =
          String(item.id) === String(id) ||
          (item.slug && String(item.slug) === String(id));
        if (!matches) return item;

        const maxStock = Number(item.stock) > 0 ? Number(item.stock) : 99;
        const clamped = Math.min(nextQty, maxStock);
        return {
          ...item,
          qty: clamped,
          quantity: clamped,
        };
      })
    );
  };

  const removeItem = (id) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          String(item.id) !== String(id) &&
          String(item.slug || "") !== String(id)
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.price ?? item.priceEgp ?? 0);
    const qty = Number(item.qty ?? item.quantity ?? 1);
    return sum + price * qty;
  }, 0);

  const totalCount = items.reduce((sum, item) => {
    const qty = Number(item.qty ?? item.quantity ?? 1);
    return sum + qty;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        hydrated,
        addItem,
        updateQty,
        updateQuantity: updateQty,
        removeItem,
        clearCart,
        subtotal,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);