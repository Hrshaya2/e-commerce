'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Boxes,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquareQuote,
  PlusCircle,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Users,
} from 'lucide-react';

interface Badges {
  pendingOrders: number;
  outOfStock: number;
  openClaims: number;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  const [badges, setBadges] = useState<Badges>({
    pendingOrders: 0,
    outOfStock: 0,
    openClaims: 0,
  });

  useEffect(() => {
    if (isLoginPage) return;
    fetch('/api/admin/badges')
      .then((r) => r.json())
      .then((d) => setBadges(d))
      .catch(() => {});
  }, [pathname, isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  };

  const sections = [
    {
      heading: 'Daily Operations',
      items: [
        { label: 'Dashboard & Profit', href: '/admin', icon: LayoutDashboard },
        {
          label: 'Orders & Walk-in POS',
          href: '/admin/orders',
          icon: ShoppingCart,
          badge: badges.pendingOrders,
          badgeColor: 'bg-amber-500 text-slate-950',
        },
        { label: 'Customers & CRM', href: '/admin/customers', icon: Users },
      ],
    },
    {
      heading: 'Catalog & Inventory',
      items: [
        {
          label: 'Products & Variants',
          href: '/admin/products',
          icon: Boxes,
          badge: badges.outOfStock,
          badgeColor: 'bg-rose-500 text-white',
        },
        { label: 'Categories & Brands', href: '/admin/catalog', icon: Layers },
        { label: 'Buyer Reviews', href: '/admin/reviews', icon: MessageSquareQuote },
      ],
    },
    {
      heading: 'Customization & Settings',
      items: [
        { label: 'Site Data & Contact', href: '/admin/site-content', icon: Globe },
        { label: 'Promos & Hero Banners', href: '/admin/promotions', icon: Megaphone },
        {
          label: 'Warranty & S/N Lookup',
          href: '/admin/warranty',
          icon: ShieldAlert,
          badge: badges.openClaims,
          badgeColor: 'bg-emerald-500 text-slate-950',
        },
        { label: 'Shipping & BNPL Rules', href: '/admin/settings', icon: Settings },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="no-print w-full lg:w-64 bg-slate-950 text-slate-300 shrink-0 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-white">ElectroDealz</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-blue-400">
                  Store ERP & Admin
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white"
              >
                Store <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg bg-slate-800 p-1.5 text-rose-400"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Nav */}
          <nav className="flex lg:hidden gap-1 overflow-x-auto p-3 border-b border-slate-800">
            {sections.flatMap((s) => s.items).map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin' ? pathname === '/admin' : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium whitespace-nowrap ${
                    active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Grouped Nav */}
          <nav className="hidden lg:block p-3 space-y-5">
            {sections.map((section) => (
              <div key={section.heading}>
                <div className="px-3 mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {section.heading}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === '/admin'
                        ? pathname === '/admin'
                        : pathname?.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                          active
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          {item.label}
                        </span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${item.badgeColor}`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-slate-800 p-4 space-y-2.5">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            View Live Storefront <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Merchant Action Bar */}
        <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
          <div className="text-xs font-medium text-slate-500">Quick Actions:</div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/orders?pos=open"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-emerald-700"
            >
              <PlusCircle className="h-3.5 w-3.5" /> Walk-in / WhatsApp Order (POS)
            </Link>
            <Link
              href="/admin/products?create=open"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
            >
              <PlusCircle className="h-3.5 w-3.5" /> Add Gadget
            </Link>
            <Link
              href="/admin/site-content"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600" /> Edit Site Data
            </Link>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">{children}</div>
      </div>
    </div>
  );
}
