"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  ShoppingCart,
  Clock,
  Users,
  Package,
  AlertTriangle,
} from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      ecomApi.getAdminStats(),
      ecomApi.getAdminOrders(),
      ecomApi.getLowStock(),
    ])
      .then(([s, o, l]) => {
        setStats(s);
        setOrders(o);
        setLowStock(l);
      })
      .catch(console.error);
  }, []);

  const cards = [
    { label: "Total Sales", value: stats ? `₹${stats.total_sales.toLocaleString("en-IN")}` : "₹0", icon: IndianRupee },
    { label: "Total Orders", value: stats?.total_orders ?? 0, icon: ShoppingCart },
    { label: "Pending Orders", value: stats?.pending_orders ?? 0, icon: Clock },
    { label: "Total Customers", value: stats?.total_customers ?? 0, icon: Users },
    { label: "Active Products", value: stats?.total_products ?? 0, icon: Package },
    { label: "Low-Stock Alerts", value: stats?.low_stock_products ?? 0, icon: AlertTriangle, alert: (stats?.low_stock_products ?? 0) > 0 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
          Operations Overview
        </span>
        <h1 className="font-serif text-3xl font-medium text-navy mt-1">
          SEMVORA Admin Dashboard
        </h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`bg-white rounded-2xl border p-6 flex items-center justify-between ${
                c.alert ? "border-amber-400 bg-amber-50/40" : "border-wood/15"
              }`}
            >
              <div>
                <span className="text-xs uppercase tracking-wider text-wood block mb-1">
                  {c.label}
                </span>
                <span className="font-serif text-3xl font-bold text-navy">
                  {c.value}
                </span>
              </div>
              <div className="w-11 h-11 rounded-xl bg-navy text-gold flex items-center justify-center">
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Low Stock + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-wood/15 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-medium text-navy">
              Low-Stock Products
            </h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-gold underline">
              Restock
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-xs text-wood">All products are sufficiently stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStock.map((item) => (
                <div
                  key={item.product_id}
                  className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex justify-between items-center text-xs"
                >
                  <div>
                    <p className="font-semibold text-navy">{item.product_name}</p>
                    <span className="font-mono text-wood">{item.sku}</span>
                  </div>
                  <span className="font-bold text-amber-700">
                    {item.quantity_available} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-wood/15 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-medium text-navy">
              Recent Orders
            </h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-gold underline">
              Manage Orders
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-xs text-wood">No orders recorded yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {orders.slice(0, 5).map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-xl bg-ivory/60 border border-wood/10 flex justify-between items-center"
                >
                  <div>
                    <span className="font-mono font-bold text-navy">{o.order_number}</span>
                    <span className="ml-2 text-wood">
                      {o.address?.full_name || "Customer"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-navy">₹{o.total.toFixed(0)}</span>
                    <span className="px-2 py-0.5 rounded-full bg-gold/20 text-navy uppercase text-[10px] font-bold">
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
