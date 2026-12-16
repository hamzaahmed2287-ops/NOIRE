import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "../src/lib/firebase/admin.js";

const SEED_CATEGORIES = [
  { id: "serene-minimal", name: "Serene & Minimal", mood: "Calm & Clarity", order: 1 },
  { id: "evening-ritual", name: "Evening Ritual", mood: "Deep & Sensual", order: 2 },
  { id: "citrus-botanical", name: "Citrus & Botanical", mood: "Sunlit & Crisp", order: 3 },
  { id: "warm-spice", name: "Warm Amber & Spice", mood: "Intimate & Grounding", order: 4 },
];

const SEED_PRODUCTS = [
  {
    name: "Muse Ceramic Veil",
    slug: "muse-ceramic-veil",
    description:
      "Hand-poured coconut and soy wax candle housed in a matte alabaster vessel, blending soft cashmere musk, white tea, and warm sandalwood.",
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
    name: "Velours Rouge No. 02",
    slug: "velours-rouge-no-02",
    description:
      "Deep burgundy glass vessel poured with dark plum, crushed rose petal, smoked oud, and velvety amber for evening rituals.",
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
    name: "Soleil Citrus & Woodwick",
    slug: "soleil-citrus-woodwick",
    description:
      "Bright bergamot zest, sun-warmed lemon leaf, and pink grapefruit over a crackling natural woodwick for sunlit mornings.",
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
    name: "Ambre Fluted Sanctuary",
    slug: "ambre-fluted-sanctuary",
    description:
      "Fluted amber glass casting a warm golden glow, layered with roasted tonka bean, labdanum resin, and aged patchouli.",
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
  {
    name: "Cendre & Fig Noir",
    slug: "cendre-fig-noir",
    description:
      "Crushed black fig, green stem, and quiet hearth smoke crafted for contemplative reading and late-night calm.",
    price: 1500,
    salePrice: null,
    images: ["/images/products/muse-ceramic.jpg"],
    scentNotes: ["Black Fig", "Fig Leaf", "Soft Smoke"],
    size: "240g · ~50 hrs burn",
    category: "evening-ritual",
    stock: 9,
    isFeatured: false,
    isActive: true,
  },
  {
    name: "Oliban & Golden Neroli",
    slug: "oliban-golden-neroli",
    description:
      "Sacred frankincense tears balanced with blossom neroli and warm myrrh for serene architectural spaces.",
    price: 1650,
    salePrice: null,
    images: ["/images/products/ambre-fluted.jpg"],
    scentNotes: ["Frankincense", "Neroli Blossom", "Myrrh"],
    size: "250g · ~52 hrs burn",
    category: "serene-minimal",
    stock: 14,
    isFeatured: false,
    isActive: true,
  },
];

const SEED_SHIPPING_ZONES = [
  { governorate: "Cairo", fee: 65, estimatedDays: "1 - 2 business days", isActive: true },
  { governorate: "Giza", fee: 65, estimatedDays: "1 - 2 business days", isActive: true },
  { governorate: "Alexandria", fee: 85, estimatedDays: "2 - 3 business days", isActive: true },
  { governorate: "Delta & Canal", fee: 95, estimatedDays: "2 - 4 business days", isActive: true },
  { governorate: "Upper Egypt & Red Sea", fee: 120, estimatedDays: "3 - 5 business days", isActive: true },
];

async function main() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL;
  if (adminEmail) {
    const user = await adminAuth.getUserByEmail(adminEmail);
    await adminAuth.setCustomUserClaims(user.uid, { role: "super_admin" });
    console.log(`✅ Granted super_admin to ${adminEmail}`);
  }

  await adminDb.collection("storeSettings").doc("general").set(
    {
      brandName: "NOIRÉ",
      tagline: "Beyond the Flame.",
      announcementText: "Complimentary shipping on orders above 2,500 EGP · Hand-poured in small batches",
      freeShippingThreshold: 2500,
      heroTitle: "Beyond the Flame.",
      heroSubtitle: "Sculptural vessels and botanical fragrances composed for slow, intentional living.",
      heroImage: "/images/products/velours-burgundy.jpg",
      paymentMethods: {
        instapay: {
          enabled: true,
          handle: "noire.candles@instapay",
          paymentUrl: "https://ipn.eg/S/noire.candles",
          instructions: "Transfer the exact order total via InstaPay, then enter your transaction reference and upload receipt.",
        },
        vodafoneCash: {
          enabled: true,
          walletNumber: "01000000000",
          instructions: "Transfer the exact order total to our Vodafone Cash wallet and upload a screenshot of confirmation.",
        },
        cod: {
          enabled: true,
          instructions: "Pay in cash upon delivery to our courier partner.",
        },
      },
      contact: {
        email: "concierge@noirecandles.com",
        whatsapp: "+201000000000",
        address: "Zamalek, Cairo, Egypt",
      },
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  for (const cat of SEED_CATEGORIES) {
    await adminDb.collection("categories").doc(cat.id).set(cat, { merge: true });
  }

  for (const zone of SEED_SHIPPING_ZONES) {
    const docId = zone.governorate.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await adminDb.collection("shippingZones").doc(docId).set(zone, { merge: true });
  }

  for (const product of SEED_PRODUCTS) {
    await adminDb.collection("products").doc(product.slug).set(
      {
        ...product,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }

  await adminDb.collection("coupons").doc("NOIRE10").set(
    {
      code: "NOIRE10",
      discountType: "percentage",
      value: 10,
      minOrderValue: 1000,
      maxUses: 100,
      usedCount: 0,
      expiresAt: "2027-12-31",
      isActive: true,
    },
    { merge: true }
  );

  console.log("✅ Seed completed successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});