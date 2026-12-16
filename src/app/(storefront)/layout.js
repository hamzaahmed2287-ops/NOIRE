import React from "react";
import Footer from "@/components/storefront/Footer";

export default function StorefrontLayout({ children }) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      <div style={{ flex: 1, boxSizing: "border-box" }}>{children}</div>
      <Footer />
    </div>
  );
}