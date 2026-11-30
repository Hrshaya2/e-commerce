'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatLKR, getDiscountPercent, parseJsonSafe } from '@/lib/format';
import { BnplInstallmentWidget } from './BnplInstallmentWidget';
import { ProductCard, ProductCardData } from './ProductCard';
import { WhatsAppLogo } from '@/components/shared/BrandLogos';
import { useShopStore } from '@/store/useShopStore';
import {
  ArrowLeftRight,
  BellRing,
  Check,
  CheckCircle2,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from 'lucide-react';

interface VariantItem {
  id: string;
  name: string;
  colorHex?: string | null;
  sku: string;
  priceDelta: number;
  stock: number;
}

interface ReviewItem {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

interface ProductDetailProps {
  product: ProductCardData & {
    shortDescription: string;
    description: string;
    variants: VariantItem[];
    reviews: ReviewItem[];
  };
  companionProduct?: ProductCardData | null;
  relatedProducts: ProductCardData[];
}

export function ProductDetailClient({
  product,
  companionProduct,
  relatedProducts,
}: ProductDetailProps) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist, compareItems, toggleCompare } = useShopStore();

  const imgs = parseJsonSafe<string[]>(product.images, []);
  const specsObj = parseJsonSafe<Record<string, string>>(product.specs, {});
  const [activeImage, setActiveImage] = useState(
    imgs[0] ||
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'
  );
  const [selectedVariant, setSelectedVariant] = useState<VariantItem | undefined>(
    product.variants[0]
  );
  const [quantity, setQuantity] = useState(1);

  // Waitlist state
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistPhone, setWaitlistPhone] = useState('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  // Review state
  const [reviews, setReviews] = useState<ReviewItem[]>(product.reviews);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);
  const [storeWhatsapp, setStoreWhatsapp] = useState('94771234567');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.whatsapp) {
          setStoreWhatsapp(String(d.settings.whatsapp).replace(/\D/g, ''));
        }
      })
      .catch(() => {});
  }, []);

  const baseEffectivePrice = product.salePrice ?? product.price;
  const effectivePrice = baseEffectivePrice + (selectedVariant?.priceDelta || 0);
  const discount = getDiscountPercent(product.price, product.salePrice);
  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlistIds.includes(product.id);
  const isCompared = compareItems.some((c) => c.id === product.id);

  const handleAdd = (openDrawer = true) => {
    if (outOfStock) return;
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: activeImage,
        sku: selectedVariant?.sku || product.sku,
        unitPrice: effectivePrice,
        originalPrice: product.price,
        warrantyMonths: product.warrantyMonths,
        variantId: selectedVariant?.id,
        variantName: selectedVariant?.name,
        maxStock: product.stock,
        quantity,
      },
      openDrawer
    );
  };

  const handleBuyNow = () => {
    handleAdd(false);
    router.push('/checkout');
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail) return;
    setWaitlistLoading(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          email: waitlistEmail,
          phone: waitlistPhone,
        }),
      });
      if (res.ok) {
        setWaitlistSubmitted(true);
      }
    } finally {
      setWaitlistLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName || !revComment) return;
    setRevSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          customerName: revName,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews([
          { ...data.review, createdAt: new Date().toISOString() },
          ...reviews,
        ]);
        setRevName('');
        setRevComment('');
        setRevSuccess(true);
      }
    } finally {
      setRevSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hi ElectroDealz.lk! I would like to inquire about "${product.name}" (SKU: ${
      selectedVariant?.sku || product.sku
    }) priced at ${formatLKR(effectivePrice)}.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 lg:pb-12">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-blue-600">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-blue-600">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={activeImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-xl bg-rose-600 px-3 py-1 text-xs font-medium text-white shadow">
                SAVE {discount}% ({formatLKR(product.price - effectivePrice)})
              </span>
            )}
          </div>

          {imgs.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {imgs.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`h-20 w-20 rounded-2xl border-2 overflow-hidden shrink-0 transition ${
                    activeImage === imgUrl ? 'border-blue-600 shadow' : 'border-slate-200 opacity-75'
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Purchase Panel */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/shop?brand=${product.brand.slug}`}
                className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium uppercase tracking-wider text-blue-700"
              >
                {product.brand.name}
              </Link>
              <span className="text-xs font-medium text-slate-400">
                SKU: {selectedVariant?.sku || product.sku}
              </span>
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-slate-950">
              {product.name}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({reviews.length} Verified Reviews)
              </span>
              <span className="text-slate-300">|</span>
              {outOfStock ? (
                <span className="font-bold text-amber-600">Temporarily Out of Stock</span>
              ) : (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> In Stock ({product.stock} units ready)
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {product.shortDescription}
            </p>
          </div>

          {/* Pricing Block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold tracking-tight text-slate-950">
                {formatLKR(effectivePrice)}
              </span>
              {product.salePrice && product.salePrice < product.price && (
                <span className="text-base font-semibold text-slate-400 line-through">
                  {formatLKR(product.price)}
                </span>
              )}
              {product.isFlashDeal && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> Flash Deal Price
                </span>
              )}
            </div>
          </div>

          {/* BNPL 3-Month Installment Calculator (Koko / Mintpay / Payzy) */}
          {product.bnplEligible && <BnplInstallmentWidget amount={effectivePrice} />}

          {/* Color / Edition Variant Swatches */}
          {product.variants.length > 0 && (
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-slate-700 mb-2">
                Select Color / Edition:{' '}
                <span className="text-blue-600">{selectedVariant?.name}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-2 ring-blue-500/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="h-4 w-4 rounded-full border border-slate-300"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      {v.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Purchase or Waitlist Box */}
          {outOfStock ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <BellRing className="h-5 w-5 text-amber-600" />
                Get Instant Restock Alert
              </div>
              <p className="mt-1 text-xs text-slate-600">
                This high-demand gadget is currently sold out. Enter your email or WhatsApp number
                to get notified the moment new stock lands in Mount Lavinia!
              </p>

              {waitlistSubmitted ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-100 px-4 py-3 text-xs font-bold text-emerald-800">
                  <Check className="h-4 w-4" /> You’re on the priority restock list! We’ll alert you
                  first.
                </div>
              ) : (
                <form onSubmit={handleWaitlistSubmit} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="email"
                    required
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    placeholder="Your email address"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={waitlistPhone}
                    onChange={(e) => setWaitlistPhone(e.target.value)}
                    placeholder="WhatsApp (077...)"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={waitlistLoading}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-600 disabled:opacity-50"
                  >
                    {waitlistLoading ? 'Saving...' : 'Notify Me'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {/* Quantity */}
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-slate-600 hover:text-slate-950"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 text-sm font-medium text-slate-950">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-3 text-slate-600 hover:text-slate-950"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-medium text-white shadow transition hover:bg-slate-800"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </button>

                {/* Buy Now */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700"
                >
                  Buy Now
                </button>
              </div>

              {/* Secondary Utility Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                    isWishlisted
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  {isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleCompare({
                      id: product.id,
                      slug: product.slug,
                      name: product.name,
                      brandName: product.brand.name,
                      categoryName: product.category.name,
                      image: activeImage,
                      price: product.price,
                      salePrice: product.salePrice,
                      warrantyMonths: product.warrantyMonths,
                      stock: product.stock,
                      rating: product.rating,
                      specs: specsObj,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                    isCompared
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  {isCompared ? 'Added to Compare' : 'Compare Specs'}
                </button>

                <a
                  href={`https://wa.me/${storeWhatsapp}?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition"
                >
                  <WhatsAppLogo className="h-4 w-4 text-[#25D366]" />
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          )}

          {/* Delivery & Official Warranty Guarantees */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">Express Delivery</div>
                <div className="text-slate-600">
                  Colombo Same-Day (before 2 PM) • Island-Wide 1–3 Working Days
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium text-slate-900">
                  {product.warrantyMonths} Months Direct Warranty
                </div>
                <div className="text-slate-600">
                  Serial-tracked genuine warranty + online RMA support
                </div>
              </div>
            </div>
          </div>

          {/* Frequently Bought Together Upsell */}
          {companionProduct && companionProduct.stock > 0 && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" /> Frequently Bought Together
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={parseJsonSafe<string[]>(companionProduct.images, [])[0] || ''}
                    alt={companionProduct.name}
                    className="h-14 w-14 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/product/${companionProduct.slug}`}
                      className="truncate block text-xs font-bold text-slate-900 hover:text-blue-600"
                    >
                      {companionProduct.name}
                    </Link>
                    <div className="text-xs font-medium text-indigo-700">
                      + {formatLKR(companionProduct.salePrice ?? companionProduct.price)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      productId: companionProduct.id,
                      slug: companionProduct.slug,
                      name: companionProduct.name,
                      image: parseJsonSafe<string[]>(companionProduct.images, [])[0] || '',
                      sku: companionProduct.sku,
                      unitPrice: companionProduct.salePrice ?? companionProduct.price,
                      originalPrice: companionProduct.price,
                      warrantyMonths: companionProduct.warrantyMonths,
                      maxStock: companionProduct.stock,
                      quantity: 1,
                    })
                  }
                  className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  + Add Charger/Gear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Overview + Full Technical Specs + Reviews */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Description & Technical Spec Sheet */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">Product Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

            <h3 className="mt-6 text-base font-semibold tracking-tight text-slate-950">
              Technical Specifications
            </h3>
            <div className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
              {Object.entries(specsObj).map(([key, val]) => (
                <div
                  key={key}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3 text-xs odd:bg-slate-50/70"
                >
                  <span className="font-bold text-slate-600">{key}</span>
                  <span className="sm:col-span-2 font-semibold text-slate-900">{val}</span>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-4 py-3 text-xs bg-emerald-50/40">
                <span className="font-bold text-slate-600">Warranty Coverage</span>
                <span className="sm:col-span-2 font-bold text-emerald-700">
                  {product.warrantyMonths} Months Direct Replacement / Service Warranty
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Verified Buyer Reviews + Submit Review */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">
              Customer Reviews ({reviews.length})
            </h2>

            <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Be the first to review this gadget after receiving your order!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-900">
                        {rev.customerName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Write a Review */}
            <form onSubmit={handleReviewSubmit} className="mt-5 border-t border-slate-100 pt-4 space-y-3">
              <div className="text-xs font-medium text-slate-900">Write a Review</div>
              {revSuccess && (
                <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-emerald-700">
                  Thank you! Your review is now live.
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your Name & City"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold focus:border-blue-500 focus:outline-none"
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Good</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience with build quality, battery life, or delivery..."
                className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={revSubmitting}
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
              >
                {revSubmitting ? 'Posting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Similar Gadgets You May Like</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Buy Bar */}
      {!outOfStock && (
        <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur lg:hidden">
          <div>
            <div className="text-base font-semibold tracking-tight text-slate-950">{formatLKR(effectivePrice)}</div>
            <div className="text-[10px] font-bold text-pink-600">
              3 × {formatLKR(Math.ceil(effectivePrice / 3))} with Koko / Mintpay
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white"
            >
              Buy Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
