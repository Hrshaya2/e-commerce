# ElectroDealz.lk — Electronics E-Commerce & Admin Dashboard

A high-performance **Electronics & Tech Gadgets E-Commerce Storefront + Merchant Admin Dashboard** inspired by `directdealz.lk`, built with **Next.js (App Router), TypeScript, Tailwind CSS, Zustand, and Prisma ORM**.

## Key Features

### Customer Storefront
- **Instant Live Search Autocomplete** (`/api/search`) with thumbnails, stock badges, and LKR pricing.
- **Zero-Reload Faceted Catalog (`/shop`)**: Filter instantly by Category, Brand, Max Price, In-Stock Only, Flash Deals Only, and Minimum Warranty.
- **BNPL 3-Month 0% Installment Calculator**: Built-in **Koko**, **Mintpay**, and **Payzy** 3-slice calculator on product cards, product detail pages, cart drawer, and checkout.
- **Side-by-Side Spec Comparison (`/compare`)** & **Wishlist (`/wishlist`)**.
- **Out-of-Stock Restock Waitlist**: Captures email/WhatsApp leads on sold-out gadgets (try the DJI Osmo Mobile 6 page).
- **1-Page Sri Lankan Checkout (`/checkout`)**: Upfront District/City shipping calculation (Same-Day Colombo vs 1–3 Days Island-Wide), Promo Code support (`DEALZ10`, `WELCOME500`), BNPL Sandbox approval flow, Direct Bank Slip reference, and COD.
- **Self-Service Order Tracker (`/track-order`)**: Visual 5-stage fulfillment pipeline (try `ED-2026-1001`) with zero login friction.
- **Digital Warranty & RMA Portal (`/warranty`)**: Submit defect claims and track technician updates online (try `WC-2026-019`).

### Merchant Admin Dashboard (`/admin`)
- **Executive Overview (`/admin`)**: Gross revenue, BNPL conversion share, payment channel chart, low-stock alerts, and recent orders.
- **Products & Stock (`/admin/products`)**: Inline price/stock/Flash Deal/BNPL editing + Add New Gadget modal.
- **Order Pipeline & Printable Waybill (`/admin/orders`)**: Update statuses, assign Sri Lankan couriers/tracking numbers, and print customer invoices/waybills.
- **Promotions & Banners (`/admin/promotions`)**: Create discount codes and manage homepage hero slides.
- **Warranty & Waitlist (`/admin/warranty`)**: Update RMA technician notes and view restock leads.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma Client, push schema & seed sample Sri Lankan gadget catalog
npm run db:setup

# 3. Start development server
npm run dev
```

Open `http://localhost:3000` for the Storefront and `http://localhost:3000/admin` for the Admin Dashboard.

## Switching to PostgreSQL in Production
1. Update `provider = "postgresql"` inside `prisma/schema.prisma`.
2. Set `DATABASE_URL="postgresql://user:password@host:5432/electrodealz?schema=public"` in `.env`.
3. Run `npx prisma db push` and `npm run db:seed`.
