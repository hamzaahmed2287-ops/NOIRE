import React from "react";
import { Cormorant_Garamond, Manrope, Cairo } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import { AdminProvider } from "@/context/AdminContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/storefront/Navbar";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

export const metadata = {
  title: "NOIRÉ — Beyond the Flame",
  description: "Artisanal candles poured in small batches.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${cormorant.variable} ${manrope.variable} ${cairo.variable}`}
    >
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#F7F2EA",
          color: "#252124",
          overflowX: "clip",
          boxSizing: "border-box",
        }}
      >
        <LanguageProvider>
          <AdminProvider>
            <CartProvider>
              <Navbar />
              <main style={{ minHeight: "70vh", boxSizing: "border-box" }}>
                {children}
              </main>
            </CartProvider>
          </AdminProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}