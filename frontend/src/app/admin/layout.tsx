"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Truck,
  ShoppingCart,
  Users,
  Tag,
  Store,
  LogOut,
} from "lucide-react";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Suppliers & POs", href: "/admin/suppliers", icon: Truck },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem("semvora_ecom_token");
      const rawUser = localStorage.getItem("semvora_ecom_user");
      if (!token || !rawUser) {
        router.push("/login");
        return;
      }
      const user = JSON.parse(rawUser);
      if (!["super_admin", "admin", "inventory_manager", "order_manager"].includes(user.role)) {
        router.push("/shop");
        return;
      }
      setAuthorized(true);
    } catch {
      router.push("/login");
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("semvora_ecom_token");
    localStorage.removeItem("semvora_ecom_user");
    router.push("/login");
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center text-sm text-wood">
        Verifying admin access...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-ivory text-ink">
      {/* Sidebar */}
      <aside className="w-64 bg-navy text-ivory flex flex-col justify-between shrink-0 hidden md:flex">
        <div>
          <div className="p-6 border-b border-gold/20">
            <span className="font-serif text-xl tracking-[0.22em] font-semibold block">
              SEMVORA
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-gold block mt-1">
              E-Commerce Admin
            </span>
          </div>
          <nav className="p-4 space-y-1.5">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? "bg-gold text-navy font-semibold"
                      : "text-ivory/80 hover:bg-white/10"
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-gold/20 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs text-ivory/80 hover:bg-white/10"
          >
            <Store size={16} />
            <span>View Storefront</span>
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs text-red-300 hover:bg-red-500/20"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="md:hidden bg-navy text-ivory px-4 py-3 flex items-center justify-between">
          <span className="font-serif tracking-[0.2em] font-semibold">SEMVORA ADMIN</span>
          <Link href="/" className="text-xs text-gold underline">
            Store
          </Link>
        </div>
        <main className="p-6 sm:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
