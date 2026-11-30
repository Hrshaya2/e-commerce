'use client';

import React, { useState } from 'react';
import {
  CategoryIconDisplay,
  CustomIconSelector,
} from '@/components/shared/CategoryIconPicker';
import { Award, Layers, Pencil, Plus, Trash2, X } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
  _count: { products: number };
}

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  featured: boolean;
  _count: { products: number };
}

export function AdminCatalogClient({
  initialCategories,
  initialBrands,
}: {
  initialCategories: CategoryItem[];
  initialBrands: BrandItem[];
}) {
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [brands, setBrands] = useState<BrandItem[]>(initialBrands);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Watch');
  const [catSort, setCatSort] = useState('7');

  // Edit Existing Category Modal
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('Watch');
  const [editCatSort, setEditCatSort] = useState('1');

  // Brand Form
  const [brandName, setBrandName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/catalog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'category',
        name: catName,
        description: catDesc,
        icon: catIcon,
        sortOrder: Number(catSort),
      }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories([...categories, data.category]);
      setCatName('');
      setCatDesc('');
    } else {
      setErrorMsg(data.error || 'Could not create category');
    }
  };

  const openEditCategory = (cat: CategoryItem) => {
    setEditingCat(cat);
    setEditCatName(cat.name);
    setEditCatDesc(cat.description || '');
    setEditCatIcon(cat.icon || 'Watch');
    setEditCatSort(String(cat.sortOrder));
  };

  const saveEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    const res = await fetch('/api/catalog', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'category',
        id: editingCat.id,
        name: editCatName,
        description: editCatDesc,
        icon: editCatIcon,
        sortOrder: Number(editCatSort),
      }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingCat.id ? data.category : c))
      );
      setEditingCat(null);
    }
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`/api/catalog?kind=category&id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      setCategories(categories.filter((c) => c.id !== id));
    } else {
      alert(data.error || 'Cannot delete category');
    }
  };

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await fetch('/api/catalog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'brand', name: brandName, featured: true }),
    });
    const data = await res.json();
    if (res.ok && data.brand) {
      setBrands([...brands, data.brand]);
      setBrandName('');
    } else {
      setErrorMsg(data.error || 'Could not create brand');
    }
  };

  const toggleBrandFeatured = async (id: string, featured: boolean) => {
    const res = await fetch('/api/catalog', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'brand', id, featured }),
    });
    if (res.ok) {
      setBrands(brands.map((b) => (b.id === id ? { ...b, featured } : b)));
    }
  };

  const deleteBrand = async (id: string) => {
    const res = await fetch(`/api/catalog?kind=brand&id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      setBrands(brands.filter((b) => b.id !== id));
    } else {
      alert(data.error || 'Cannot delete brand');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Categories & Authorized Brands</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Create categories with custom uploaded SVG/PNG icons, emojis, or tech presets
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Categories Manager */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
            <Layers className="h-4 w-4 text-blue-600" /> Storefront Categories ({categories.length})
          </div>

          <form onSubmit={addCategory} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name (e.g. Gaming Gear)"
                className="sm:col-span-9 rounded-xl border border-slate-200 px-3 py-2 font-bold"
              />
              <input
                type="number"
                value={catSort}
                onChange={(e) => setCatSort(e.target.value)}
                title="Sort Order"
                placeholder="Order"
                className="sm:col-span-3 rounded-xl border border-slate-200 px-2.5 py-2 text-center font-bold"
              />
            </div>

            {/* Customised Icon Picker */}
            <CustomIconSelector value={catIcon} onChange={setCatIcon} />

            <div className="flex gap-2">
              <input
                type="text"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short category subtitle (optional)..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" /> Create Category
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100 text-xs">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                    <CategoryIconDisplay icon={cat.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{cat.name}</div>
                    <div className="text-[11px] text-slate-400">
                      /{cat.slug} • {cat._count.products} gadget(s)
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditCategory(cat)}
                    className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                    title="Change Category Name or Custom Icon"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete Empty Category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Brands Manager */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
            <Award className="h-4 w-4 text-indigo-600" /> Authorized Brands ({brands.length})
          </div>

          <form onSubmit={addBrand} className="flex gap-2 text-xs">
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="New Brand Name (e.g. Samsung, Apple, Ugreen)"
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 font-bold"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 font-medium text-white hover:bg-indigo-600"
            >
              <Plus className="h-3.5 w-3.5" /> Add Brand
            </button>
          </form>

          <div className="divide-y divide-slate-100 text-xs">
            {brands.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-slate-900">{b.name}</div>
                  <div className="text-[11px] text-slate-400">
                    /{b.slug} • {b._count.products} gadget(s)
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBrandFeatured(b.id, !b.featured)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      b.featured
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {b.featured ? 'Homepage Strip' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBrand(b.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Existing Category + Custom Icon Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold tracking-tight text-slate-950">
                Edit Category & Customised Icon
              </h2>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveEditCategory} className="space-y-3">
              <div className="grid grid-cols-4 gap-2.5">
                <div className="col-span-3">
                  <label className="font-bold text-slate-700">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={editCatName}
                    onChange={(e) => setEditCatName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={editCatSort}
                    onChange={(e) => setEditCatSort(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                  />
                </div>
              </div>

              <CustomIconSelector value={editCatIcon} onChange={setEditCatIcon} />

              <div>
                <label className="font-bold text-slate-700">Description</label>
                <input
                  type="text"
                  value={editCatDesc}
                  onChange={(e) => setEditCatDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700"
              >
                Save Category & Icon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
