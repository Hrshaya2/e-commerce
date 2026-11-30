'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { formatLKR, parseJsonSafe } from '@/lib/format';
import { CustomIconSelector } from '@/components/shared/CategoryIconPicker';
import {
  Check,
  Download,
  ExternalLink,
  ImagePlus,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';

interface VariantDraft {
  name: string;
  colorHex: string;
  sku: string;
  priceDelta: number;
  stock: number;
}

interface AdminProductItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  salePrice: number | null;
  costPrice: number | null;
  stock: number;
  warrantyMonths: number;
  bnplEligible: boolean;
  isFeatured: boolean;
  isFlashDeal: boolean;
  images: string;
  specs: string;
  brand: { id: string; name: string };
  category: { id: string; name: string };
  variants: Array<{
    id: string;
    name: string;
    colorHex: string | null;
    sku: string;
    priceDelta: number;
    stock: number;
  }>;
  _count: { waitlistEntries: number; reviews: number };
}

interface Props {
  initialProducts: AdminProductItem[];
  categories: Array<{ id: string; name: string }>;
  brands: Array<{ id: string; name: string }>;
}

export function AdminProductsClient({
  initialProducts,
  categories: initialCategories,
  brands: initialBrands,
}: Props) {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts);
  const [categoryList, setCategoryList] = useState(initialCategories);
  const [brandList, setBrandList] = useState(initialBrands);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');
  const [savingId, setSavingId] = useState<string | null>(null);

  // Create or Edit Modal state
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState(initialCategories[0]?.id || '');
  const [brandId, setBrandId] = useState(initialBrands[0]?.id || '');
  const [price, setPrice] = useState('15000');
  const [salePrice, setSalePrice] = useState('12900');
  const [costPrice, setCostPrice] = useState('9500');
  const [stock, setStock] = useState('20');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');

  // Multi-image list (local uploaded URLs + optional pasted URLs)
  const [imageGallery, setImageGallery] = useState<string[]>([]);
  const [externalUrlInput, setExternalUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline "+ Make New Category" with Custom Icon inside Product Modal
  const [showInlineCategory, setShowInlineCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Watch');
  const [creatingCat, setCreatingCat] = useState(false);

  // Inline "+ New Brand"
  const [showInlineBrand, setShowInlineBrand] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');

  const [specsText, setSpecsText] = useState(
    'Bluetooth: 5.3\nBattery Life: 30 Hours\nWaterproof: IPX5'
  );
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [isFlashDeal, setIsFlashDeal] = useState(false);
  const [isFeatured, setIsFeatured] = useState(true);
  const [bnplEligible, setBnplEligible] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const openCreateModal = () => {
    setModalMode('CREATE');
    setEditingId(null);
    setName('');
    setSku('');
    setCategoryId(categoryList[0]?.id || '');
    setBrandId(brandList[0]?.id || '');
    setPrice('15000');
    setSalePrice('12900');
    setCostPrice('9500');
    setStock('20');
    setWarrantyMonths('12');
    setShortDescription('');
    setDescription('');
    setImageGallery([]);
    setExternalUrlInput('');
    setUploadError('');
    setShowInlineCategory(false);
    setShowInlineBrand(false);
    setSpecsText('Bluetooth: 5.3\nBattery Life: 30 Hours\nWaterproof: IPX5');
    setVariants([]);
    setIsFlashDeal(false);
    setIsFeatured(true);
    setBnplEligible(true);
  };

  useEffect(() => {
    if (searchParams.get('create') === 'open') {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openEditModal = (p: AdminProductItem) => {
    setModalMode('EDIT');
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.category.id);
    setBrandId(p.brand.id);
    setPrice(String(p.price));
    setSalePrice(p.salePrice ? String(p.salePrice) : '');
    setCostPrice(p.costPrice ? String(p.costPrice) : '');
    setStock(String(p.stock));
    setWarrantyMonths(String(p.warrantyMonths));
    setShortDescription(p.shortDescription);
    setDescription(p.description);

    const imgs = parseJsonSafe<string[]>(p.images, []);
    setImageGallery(imgs);
    setExternalUrlInput('');
    setUploadError('');
    setShowInlineCategory(false);
    setShowInlineBrand(false);

    const specsObj = parseJsonSafe<Record<string, string>>(p.specs, {});
    setSpecsText(
      Object.entries(specsObj)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n')
    );

    setVariants(
      (p.variants || []).map((v) => ({
        name: v.name,
        colorHex: v.colorHex || '#111827',
        sku: v.sku,
        priceDelta: v.priceDelta,
        stock: v.stock,
      }))
    );
    setIsFlashDeal(p.isFlashDeal);
    setIsFeatured(p.isFeatured);
    setBnplEligible(p.bnplEligible);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;
    setUploadingImages(true);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('folder', 'products');
      arr.forEach((f) => fd.append('files', f));
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.urls)) {
        setUploadError(data.error || 'Failed to upload image(s).');
      } else {
        setImageGallery((prev) => [...prev, ...data.urls]);
      }
    } catch {
      setUploadError('Error uploading local image(s).');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const addExternalUrl = () => {
    const trimmed = externalUrlInput.trim();
    if (!trimmed) return;
    setImageGallery((prev) => [...prev, trimmed]);
    setExternalUrlInput('');
  };

  const makePrimaryImage = (idx: number) => {
    setImageGallery((prev) => {
      const picked = prev[idx];
      return [picked, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const removeGalleryImage = (idx: number) => {
    setImageGallery((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateInlineCategory = async () => {
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    try {
      const res = await fetch('/api/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'category',
          name: newCatName.trim(),
          icon: newCatIcon,
          sortOrder: categoryList.length + 1,
        }),
      });
      const data = await res.json();
      if (res.ok && data.category) {
        const nextCat = { id: data.category.id, name: data.category.name };
        setCategoryList((prev) => [...prev, nextCat]);
        setCategoryId(nextCat.id);
        setNewCatName('');
        setShowInlineCategory(false);
      }
    } finally {
      setCreatingCat(false);
    }
  };

  const handleCreateInlineBrand = async () => {
    if (!newBrandName.trim()) return;
    const res = await fetch('/api/catalog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'brand',
        name: newBrandName.trim(),
        featured: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.brand) {
      const nextBrand = { id: data.brand.id, name: data.brand.name };
      setBrandList((prev) => [...prev, nextBrand]);
      setBrandId(nextBrand.id);
      setNewBrandName('');
      setShowInlineBrand(false);
    }
  };

  const filtered = products.filter((p) => {
    if (categoryFilter !== 'ALL' && p.category.id !== categoryFilter) return false;
    if (stockFilter === 'OUT' && p.stock > 0) return false;
    if (stockFilter === 'LOW' && (p.stock === 0 || p.stock > 10)) return false;
    if (stockFilter === 'FLASH' && !p.isFlashDeal) return false;
    if (query.trim()) {
      const hay = `${p.name} ${p.sku} ${p.brand.name} ${p.category.name}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  const handleQuickPatch = async (id: string, patch: Record<string, unknown>) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...data.product } : item))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product from the catalog?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      alert('Cannot delete a product that is already linked to customer orders.');
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const specsObj: Record<string, string> = {};
      specsText.split('\n').forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          specsObj[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });

      const payload = {
        name,
        sku,
        categoryId,
        brandId,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        costPrice: costPrice ? Number(costPrice) : null,
        stock: Number(stock),
        warrantyMonths: Number(warrantyMonths),
        shortDescription,
        description: description || shortDescription,
        images: imageGallery,
        imageUrl: imageGallery[0] || '',
        specs: specsObj,
        variants,
        bnplEligible,
        isFlashDeal,
        isFeatured,
      };

      if (modalMode === 'CREATE') {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts([
            {
              ...data.product,
              variants: [],
              _count: { waitlistEntries: 0, reviews: 0 },
            },
            ...products,
          ]);
          setModalMode(null);
        }
      } else if (modalMode === 'EDIT' && editingId) {
        const res = await fetch(`/api/products/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === editingId ? { ...p, ...data.product } : p))
          );
          setModalMode(null);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const exportInventoryCsv = () => {
    const headers = [
      'SKU',
      'Name',
      'Brand',
      'Category',
      'RegularPriceLKR',
      'SalePriceLKR',
      'CostPriceLKR',
      'UnitMarginLKR',
      'Stock',
      'WarrantyMonths',
    ];
    const rows = filtered.map((p) => {
      const sell = p.salePrice ?? p.price;
      const cost = p.costPrice ?? Math.round(sell * 0.75);
      return [
        p.sku,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.brand.name}"`,
        `"${p.category.name}"`,
        p.price,
        p.salePrice ?? '',
        cost,
        sell - cost,
        p.stock,
        p.warrantyMonths,
      ];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'electrodealz-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Products, Variants, Cost & Stock Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Upload local gadget photos from your PC, create custom-icon categories, and manage stock
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportInventoryCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Export Inventory CSV
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add New Gadget
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, product title, or brand..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Categories</option>
            {categoryList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Stock States</option>
            <option value="OUT">Sold Out (0 in stock)</option>
            <option value="LOW">Low Stock (1–10 left)</option>
            <option value="FLASH">Active Flash Deals</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[960px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <th className="p-4 font-medium">Gadget / SKU</th>
              <th className="p-4 font-medium">Sell Price (LKR)</th>
              <th className="p-4 font-medium">Cost & Margin</th>
              <th className="p-4 font-medium">Stock & Restock</th>
              <th className="p-4 font-medium">Flash / BNPL</th>
              <th className="p-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => {
              const sell = p.salePrice ?? p.price;
              const cost = p.costPrice ?? Math.round(sell * 0.75);
              const unitProfit = sell - cost;
              const thumb = parseJsonSafe<string[]>(p.images, [])[0] || '';
              return (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="p-4 max-w-xs">
                    <div className="flex items-center gap-3">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 line-clamp-1">{p.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.sku} • {p.brand.name} • {p.category.name}
                          {p._count.waitlistEntries > 0 && (
                            <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              {p._count.waitlistEntries} Waitlist
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        defaultValue={sell}
                        onBlur={(e) => {
                          const nextVal = Number(e.target.value);
                          if (nextVal !== sell) {
                            handleQuickPatch(p.id, { salePrice: nextVal });
                          }
                        }}
                        className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                      {p.salePrice && p.salePrice < p.price && (
                        <span className="text-[10px] text-slate-400 line-through">
                          {formatLKR(p.price)}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="font-semibold text-slate-600">Cost: {formatLKR(cost)}</div>
                    <div className="text-[11px] font-bold text-emerald-600">
                      +{formatLKR(unitProfit)} / unit
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        key={`${p.id}-${p.stock}`}
                        defaultValue={p.stock}
                        onBlur={(e) => {
                          const nextStock = Number(e.target.value);
                          if (nextStock !== p.stock) {
                            handleQuickPatch(p.id, { stock: nextStock });
                          }
                        }}
                        className={`w-16 rounded-lg border px-2 py-1.5 text-xs font-medium focus:outline-none ${
                          p.stock === 0
                            ? 'border-rose-300 bg-rose-50 text-rose-700'
                            : 'border-slate-200 text-slate-900'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleQuickPatch(p.id, { stock: p.stock + 10 })}
                        title="Quick Restock +10 Units"
                        className="inline-flex items-center gap-0.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 hover:bg-emerald-100"
                      >
                        <PackagePlus className="h-3 w-3" /> +10
                      </button>
                    </div>
                  </td>

                  <td className="p-4 space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickPatch(p.id, { isFlashDeal: !p.isFlashDeal })}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium ${
                        p.isFlashDeal
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Zap className="h-3 w-3" /> Flash
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPatch(p.id, { bnplEligible: !p.bnplEligible })}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium ${
                        p.bnplEligible
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Check className="h-3 w-3" /> BNPL
                    </button>
                  </td>

                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      {savingId === p.id && (
                        <span className="text-[10px] font-bold text-blue-600 mr-1">Saved</span>
                      )}
                      <a
                        href={`/product/${p.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Preview on Storefront"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                        title="Full Edit Gadget & Variants"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete Gadget"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Full Create / Edit Product Modal with Local Multi-Image Upload + Inline Custom-Icon Category Creator */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold tracking-tight text-slate-950">
                {modalMode === 'CREATE' ? 'Add New Tech Gadget' : 'Edit Gadget, Photos & Variants'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-4 space-y-4 text-xs">
              {/* Product Title & Master SKU */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Anker Soundcore Liberty 4 NC"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Master SKU *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="ANK-L4NC-BLK"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 uppercase font-mono"
                  />
                </div>
              </div>

              {/* Category & Brand Selectors with Inline "+ Make New Category (Custom Icon)" */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">Category *</label>
                    <button
                      type="button"
                      onClick={() => setShowInlineCategory(!showInlineCategory)}
                      className="text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      {showInlineCategory ? 'Cancel' : '+ Make New Category'}
                    </button>
                  </div>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
                  >
                    {categoryList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700">Brand *</label>
                    <button
                      type="button"
                      onClick={() => setShowInlineBrand(!showInlineBrand)}
                      className="text-[11px] font-medium text-indigo-600 hover:underline"
                    >
                      {showInlineBrand ? 'Cancel' : '+ Add New Brand'}
                    </button>
                  </div>
                  <select
                    value={brandId}
                    onChange={(e) => setBrandId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
                  >
                    {brandList.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Inline New Category Creator with Customised Icon Picker */}
              {showInlineCategory && (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <div className="font-medium text-blue-950">
                    Create New Category with Customised Icon
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="New Category Name (e.g. Gaming Headsets, Drones)"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold"
                    />
                    <button
                      type="button"
                      disabled={creatingCat || !newCatName.trim()}
                      onClick={handleCreateInlineCategory}
                      className="rounded-xl bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {creatingCat ? 'Saving...' : 'Create & Select'}
                    </button>
                  </div>
                  <CustomIconSelector value={newCatIcon} onChange={setNewCatIcon} />
                </div>
              )}

              {/* Inline New Brand Creator */}
              {showInlineBrand && (
                <div className="flex gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3">
                  <input
                    type="text"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="New Brand Name (e.g. Samsung, Ugreen)"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold"
                  />
                  <button
                    type="button"
                    onClick={handleCreateInlineBrand}
                    className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
                  >
                    Create Brand
                  </button>
                </div>
              )}

              {/* LOCAL PRODUCT IMAGE UPLOADER + GALLERY */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                    <ImagePlus className="h-4 w-4 text-blue-600" /> Product Images (Upload from PC or
                    Paste URL)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {imageGallery.length} photo(s) attached
                  </span>
                </div>

                {/* Drag & Drop / Browse Local Files */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => e.target.files && uploadFiles(e.target.files)}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.length) {
                      uploadFiles(e.dataTransfer.files);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer rounded-2xl border-2 border-dashed border-blue-300 bg-white p-4 text-center transition hover:border-blue-500 hover:bg-blue-50/40"
                >
                  <Upload className="mx-auto h-6 w-6 text-blue-600" />
                  <div className="mt-1 font-medium text-slate-900">
                    {uploadingImages
                      ? 'Uploading images from your computer...'
                      : 'Click to Browse Local Images or Drag & Drop Here'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Supports PNG, JPG, WEBP, AVIF, SVG (Multiple files allowed, up to 10MB each)
                  </div>
                </div>

                {uploadError && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-600">
                    {uploadError}
                  </div>
                )}

                {/* Thumbnail Preview Strip */}
                {imageGallery.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {imageGallery.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className={`group relative aspect-square overflow-hidden rounded-xl border-2 bg-white ${
                          idx === 0 ? 'border-blue-600' : 'border-slate-200'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-medium text-white">
                            COVER
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => makePrimaryImage(idx)}
                            title="Set as Primary Cover Image"
                            className="absolute left-1.5 top-1.5 rounded bg-slate-900/80 p-1 text-white opacity-0 transition group-hover:opacity-100"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          title="Remove Image"
                          className="absolute right-1.5 top-1.5 rounded bg-rose-600 p-1 text-white shadow"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional External Image URL Add */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={externalUrlInput}
                    onChange={(e) => setExternalUrlInput(e.target.value)}
                    placeholder="Or paste an external image URL (https://...) and click Add"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addExternalUrl}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-bold text-slate-700 hover:bg-slate-100"
                  >
                    + Add URL
                  </button>
                </div>
              </div>

              {/* Pricing + Cost + Stock + Warranty */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <div>
                  <label className="font-bold text-slate-700">Regular LKR *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Sale LKR</label>
                  <input
                    type="number"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-bold text-blue-700"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Unit Cost LKR</label>
                  <input
                    type="number"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Stock *</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Warranty (M)</label>
                  <input
                    type="number"
                    required
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Short Highlight Summary</label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Full Product Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">
                    Technical Specs (`Key: Value` per line)
                  </label>
                  <textarea
                    rows={3}
                    value={specsText}
                    onChange={(e) => setSpecsText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-mono text-[11px]"
                  />
                </div>
              </div>

              {/* Color / Edition Variants Editor */}
              {modalMode === 'EDIT' && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">
                      Color / Edition Variants ({variants.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVariants([
                          ...variants,
                          {
                            name: 'New Edition',
                            colorHex: '#2563eb',
                            sku: `${sku}-VAR`,
                            priceDelta: 0,
                            stock: 10,
                          },
                        ])
                      }
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      + Add Variant
                    </button>
                  </div>

                  {variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) =>
                          setVariants(
                            variants.map((it, i) =>
                              i === idx ? { ...it, colorHex: e.target.value } : it
                            )
                          )
                        }
                        className="col-span-1 h-8 w-8 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={v.name}
                        onChange={(e) =>
                          setVariants(
                            variants.map((it, i) =>
                              i === idx ? { ...it, name: e.target.value } : it
                            )
                          )
                        }
                        placeholder="Color Name"
                        className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={v.sku}
                        onChange={(e) =>
                          setVariants(
                            variants.map((it, i) =>
                              i === idx ? { ...it, sku: e.target.value } : it
                            )
                          )
                        }
                        placeholder="Variant SKU"
                        className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono"
                      />
                      <input
                        type="number"
                        value={v.priceDelta}
                        onChange={(e) =>
                          setVariants(
                            variants.map((it, i) =>
                              i === idx ? { ...it, priceDelta: Number(e.target.value) } : it
                            )
                          )
                        }
                        title="Price Delta (+LKR)"
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                        className="col-span-1 text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Toggles */}
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isFlashDeal}
                    onChange={(e) => setIsFlashDeal(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Lightning Flash Deal
                </label>
                <label className="flex items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={bnplEligible}
                    onChange={(e) => setBnplEligible(e.target.checked)}
                    className="h-4 w-4 accent-pink-600"
                  />
                  Koko / Mintpay / Payzy 3x Eligible
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingImages}
                className="w-full rounded-xl bg-blue-600 py-3 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting
                  ? 'Saving...'
                  : modalMode === 'CREATE'
                    ? 'Publish Gadget to Storefront'
                    : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
