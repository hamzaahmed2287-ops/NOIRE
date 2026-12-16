"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { Sparkles, ArrowRight, Star } from "lucide-react";
import { db } from "@/lib/firebase/client";
import ProductCard from "@/components/storefront/ProductCard";

const FALLBACK_PRODUCTS = [
  {
    id: "muse-ceramic-veil",
    name: "Muse Ceramic Veil",
    slug: "muse-ceramic-veil",
    price: 1450,
    salePrice: null,
    images: ["/images/products/muse-ceramic.jpg"],
    scentNotes: ["White Tea", "Cashmere Musk", "Sandalwood"],
    size: "240g · ~50 hrs burn",
    category: "serene-minimal",
    stock: 18,
    isFeatured: true,
    isActive: true,
  },
  {
    id: "velours-rouge-no-02",
    name: "Velours Rouge No. 02",
    slug: "velours-rouge-no-02",
    price: 1750,
    salePrice: 1550,
    images: ["/images/products/velours-burgundy.jpg"],
    scentNotes: ["Dark Plum", "Smoked Oud", "Velvet Amber"],
    size: "260g · ~55 hrs burn",
    category: "evening-ritual",
    stock: 12,
    isFeatured: true,
    isActive: true,
  },
  {
    id: "soleil-citrus-woodwick",
    name: "Soleil Citrus & Woodwick",
    slug: "soleil-citrus-woodwick",
    price: 1300,
    salePrice: null,
    images: ["/images/products/soleil-citrus.jpg"],
    scentNotes: ["Bergamot", "Grapefruit Leaf", "Cedar"],
    size: "220g · ~45 hrs burn",
    category: "citrus-botanical",
    stock: 25,
    isFeatured: true,
    isActive: true,
  },
  {
    id: "ambre-fluted-sanctuary",
    name: "Ambre Fluted Sanctuary",
    slug: "ambre-fluted-sanctuary",
    price: 1600,
    salePrice: 1420,
    images: ["/images/products/ambre-fluted.jpg"],
    scentNotes: ["Roasted Tonka", "Amber Resin", "Patchouli"],
    size: "250g · ~52 hrs burn",
    category: "warm-spice",
    stock: 15,
    isFeatured: true,
    isActive: true,
  },
];

const MOODS = [
  { title: "Calm & Serene", subtitle: "Soft white tea & alabaster stillness", slug: "serene-minimal", image: "/images/products/muse-ceramic.jpg" },
  { title: "Evening Ritual", subtitle: "Deep burgundy glass, plum & smoked oud", slug: "evening-ritual", image: "/images/products/velours-burgundy.jpg" },
  { title: "Sunlit Botanical", subtitle: "Cracking woodwick with bright citrus", slug: "citrus-botanical", image: "/images/products/soleil-citrus.jpg" },
  { title: "Warm & Grounding", subtitle: "Fluted amber glow & roasted tonka", slug: "warm-spice", image: "/images/products/ambre-fluted.jpg" },
];

const REVIEWS = [
  { author: "Nadia M.", city: "Zamalek, Cairo", quote: "Velours Rouge transforms our living room within twenty minutes. The vessel alone is a sculpture." },
  { author: "Karim H.", city: "New Cairo", quote: "Muse Ceramic Veil burns cleanly with zero soot and a refined scent that lingers without overpowering." },
  { author: "Salma T.", city: "Alexandria", quote: "From packaging to burn time, NOIRÉ feels genuinely bespoke." },
];

export default function HomePage() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [settings, setSettings] = useState(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStoreData() {
      try {
        const settingsSnap = await getDoc(doc(db, "storeSettings", "general"));
        if (active && settingsSnap.exists()) {
          setSettings(settingsSnap.data());
        }

        const q = query(collection(db, "products"), where("isActive", "==", true));
        const prodSnap = await getDocs(q);
        if (active && !prodSnap.empty) {
          const list = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setProducts(list);
        }
      } catch {
        // fallback remains active cleanly
      }
    }
    loadStoreData();
    return () => {
      active = false;
    };
  }, []);

  const bestSellers = products.filter((p) => p.isFeatured).slice(0, 4);
  const displayedBestSellers = bestSellers.length ? bestSellers : products.slice(0, 4);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div>
      {/* 1. Cinematic Hero */}
      <section
        style={{
          position: "relative",
          minHeight: "82dvh",
          display: "flex",
          alignItems: "center",
          backgroundColor: "var(--color-wine)",
          color: "var(--color-ivory)",
          overflow: "hidden",
        }}
      >
        <img
          src={settings?.heroImage || "/images/products/velours-burgundy.jpg"}
          alt="NOIRÉ Beyond the Flame"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.48,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(53,19,29,0.9) 0%, rgba(53,19,29,0.52) 60%, rgba(37,33,36,0.35) 100%)",
          }}
        />
        <div className="container-noire" style={{ position: "relative", zIndex: 2, paddingBlock: "4rem" }}>
          <div style={{ maxWidth: "620px" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                color: "var(--color-champagne)",
                fontSize: "0.8rem",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                marginBottom: "1rem",
              }}
            >
              <Sparkles size={15} /> NOIRÉ ATELIER
            </span>
            <h1 style={{ fontSize: "clamp(2.8rem, 6.5vw, 4.75rem)", color: "var(--color-ivory)", marginBottom: "1.1rem" }}>
              {settings?.heroTitle || "Beyond the Flame."}
            </h1>
            <p style={{ fontSize: "1.05rem", color: "rgba(247, 242, 234, 0.88)", marginBottom: "2rem", maxWidth: "520px" }}>
              {settings?.heroSubtitle ||
                "Artisanal candles poured in small batches—pairing sculptural vessels with layered botanical notes for unhurried evenings."}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
              <Link href="/shop" className="btn-primary" style={{ backgroundColor: "var(--color-champagne)", borderColor: "var(--color-champagne)", color: "var(--color-charcoal)" }}>
                <span>Explore Collection</span>
                <ArrowRight size={16} />
              </Link>
              <Link href="/our-story" className="btn-outline" style={{ color: "var(--color-ivory)", borderColor: "rgba(247,242,234,0.35)" }}>
                Our Craft
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Best Sellers */}
      <section style={{ paddingBlock: "4.5rem" }}>
        <div className="container-noire">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", marginBottom: "2.25rem" }}>
            <div>
              <p style={{ margin: 0, fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--color-burgundy)", fontWeight: 600 }}>
                Curated Favorites
              </p>
              <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.85rem)", marginTop: "0.35rem" }}>Best Sellers</h2>
            </div>
            <Link href="/shop" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-burgundy)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
              <span>View All</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {displayedBestSellers.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Shop by Mood */}
      <section style={{ paddingBlock: "4rem", backgroundColor: "var(--surface-card)", borderBlock: "1px solid var(--border-subtle)" }}>
        <div className="container-noire">
          <div style={{ maxWidth: "540px", marginBottom: "2.25rem" }}>
            <p style={{ margin: 0, fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--color-burgundy)", fontWeight: 600 }}>
              Atmosphere
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.75rem)", marginTop: "0.35rem" }}>Shop by Mood</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "1.25rem" }}>
            {MOODS.map((mood) => (
              <Link
                key={mood.slug}
                href={`/shop?category=${mood.slug}`}
                style={{
                  position: "relative",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  aspectRatio: "3 / 4",
                  backgroundColor: "var(--color-charcoal)",
                  display: "flex",
                  alignItems: "flex-end",
                }}
              >
                <img
                  src={mood.image}
                  alt={mood.title}
                  loading="lazy"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }}
                />
                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    width: "100%",
                    padding: "1.5rem",
                    background: "linear-gradient(to top, rgba(37,33,36,0.92), transparent)",
                    color: "var(--color-ivory)",
                  }}
                >
                  <h3 style={{ fontSize: "1.55rem", color: "var(--color-ivory)", marginBottom: "0.25rem" }}>{mood.title}</h3>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "rgba(247,242,234,0.8)" }}>{mood.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Signature Collection */}
      <section style={{ paddingBlock: "4.5rem" }}>
        <div className="container-noire">
          <div style={{ marginBottom: "2.25rem" }}>
            <p style={{ margin: 0, fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--color-burgundy)", fontWeight: 600 }}>
              The Permanent Line
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.85rem)", marginTop: "0.35rem" }}>Signature Collection</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {products.slice(0, 6).map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Brand Story */}
      <section style={{ paddingBlock: "4.5rem", backgroundColor: "var(--color-burgundy)", color: "var(--color-ivory)" }}>
        <div className="container-noire" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "2.5rem", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: "0.75rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--color-champagne)" }}>
              Philosophy
            </span>
            <h2 style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.2rem)", color: "var(--color-ivory)", marginTop: "0.5rem", marginBottom: "1rem" }}>
              Light that lingers after the wick rests.
            </h2>
            <p style={{ color: "rgba(247,242,234,0.86)", marginBottom: "1.75rem" }}>
              NOIRÉ treats fragrance as architecture—shaping how a room breathes at dusk. Every candle is hand-poured using clean wax blends, fine fragrance oils, and tactile vessels designed to live on in your home.
            </p>
            <Link href="/our-story" className="btn-outline" style={{ color: "var(--color-ivory)", borderColor: "var(--color-champagne)" }}>
              Read Our Story
            </Link>
          </div>
          <div style={{ borderRadius: "var(--radius-md)", overflow: "hidden", aspectRatio: "4 / 3" }}>
            <img
              src="/images/products/ambre-fluted.jpg"
              alt="NOIRÉ Craftsmanship"
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section style={{ paddingBlock: "4.5rem" }}>
        <div className="container-noire">
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 2.75rem)", marginBottom: "2rem", textAlign: "center" }}>Notes From Collectors</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {REVIEWS.map((rev) => (
              <blockquote
                key={rev.author}
                style={{
                  margin: 0,
                  padding: "1.75rem",
                  backgroundColor: "var(--surface-card)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <div style={{ display: "flex", gap: "0.2rem", color: "var(--color-champagne)" }}>
                  {[...Array(5)].map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                </div>
                <p style={{ margin: 0, fontStyle: "italic", fontFamily: "var(--font-display)", fontSize: "1.35rem", lineHeight: 1.4 }}>
                  “{rev.quote}”
                </p>
                <footer style={{ marginTop: "auto", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  <strong style={{ color: "var(--text-primary)" }}>{rev.author}</strong> · {rev.city}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter */}
      <section style={{ paddingBlock: "3.5rem", backgroundColor: "var(--surface-card)", borderTop: "1px solid var(--border-subtle)" }}>
        <div className="container-noire" style={{ maxWidth: "620px", textAlign: "center" }}>
          <h2 style={{ fontSize: "2.2rem", marginBottom: "0.5rem" }}>Private Releases & Letters</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
            Receive quiet notes on seasonal pours, limited editions, and sensory essays.
          </p>
          {subscribed ? (
            <div style={{ padding: "0.9rem", borderRadius: "var(--radius-sm)", backgroundColor: "rgba(89,28,44,0.08)", color: "var(--color-burgundy)", fontWeight: 600 }}>
              Welcome to NOIRÉ. Your address is noted for upcoming releases.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="input-noire"
                style={{ flex: "1 1 260px" }}
              />
              <button type="submit" className="btn-primary">Join List</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}