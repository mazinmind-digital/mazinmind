# MazinMind Originals: Etsy shop brand specification

**Status (2026-12-24):** Branding assets are prepared locally for Etsy seller upload; this document does not imply a live or authorized Etsy seller shop.

## Brand continuity

The Etsy shop must be the marketplace counterpart to `https://mazinmind.digital/shop/`, not an unrelated fantasy-art microbrand.

- Display brand: **MazinMind Originals**
- Etsy candidate shop name: `MazinMindOriginals` (availability unconfirmed)
- Headline: **ART YOU CAN LIVE IN.**
- Secondary voice: **CREATE WITHOUT PERMISSION.**
- Categories: Canvas Art, Posters & Prints, Wearable Art, Digital Downloads.

## Design-source files

- `src/index.css`: dark navy background HSL(230 20% 12%), bright cyan HSL(185 100% 55%), electric purple HSL(270 100% 70%), coral/pink HSL(340 95% 65%), electric gradients and grid texture.
- `src/components/branding/MazinmindWordmarkText.tsx`: wordmark gradient from #1495FF to #C4FF4F and secondary wordmark from #F7D039 to #FF6A00.
- `public/shop/index.html`: storefront positioning, product categories, copy and brand.
- `public/shop/README.md`: Outfit and Bebas Neue fonts, creative direction, technical approach.

## Etsy branding deliverables

Design for Etsy's editable fields, not an imaginary custom HTML storefront. Use a **3360×840** big banner (4:1), optional **2400×320** mini banner, **500×500** shop icon, and **1520×200** receipt banner. Exports must be legible at mobile size, and Etsy's layout and platform UI remain fixed.

Strong match with site through dark navy backdrop, subtle grid, cyan/purple glow, blue-to-lime MAZINMIND and amber-to-orange ORIGINALS wordmark, clean high-contrast sans typography.

## Listing quality

Use actual original artwork, real fulfillment provider SKUs and faithful product mockups. Do not use category concept art as evidence of physical goods. Confirm supplier pricing and shipping before publishing; disclose production partners and AI use when required. Do not use third-party franchises' characters or marks without rights.

## Launch gate

Etsy account creation, identity/bank/fee verification, production-partner account authorization, and seller publishing are not yet complete. Do not represent the store as live. The current ChatGPT Etsy connector is buyer-oriented only; it cannot manage seller shops.

## Exact existing website logo required for Etsy banner

Use the **real production image assets**, not a generated substitute:

- Navbar icon: `src/assets/mazinmind-logo.png` (the colorful circuit-brain robotic head).
- Homepage hero wordmark: `src/assets/mazinmind-wordmark.png` (blue/green MAZINMIND with orange DIGITAL).

The Etsy banner's upper-left logo lockup should use the original navbar robot head **and** the exact homepage wordmark. Keep the illustrated dark-fantasy dragon, moon, castle, dramatic lighting, product-category strip, and other typography as designed. Do not replace the actual logo with a stylized M or AI-invented symbol, and do not invent a new color scheme. Etsy banner output target: 3360 × 840 pixels. Preserve text legibility and safe padding for mobile cropping.

**Operational status:** Source logo identified from the site's React imports; writing this specification does not change an Etsy seller account or indicate the banner is uploaded to Etsy. The seller-side upload must wait for an authorized Etsy seller UI/session.
