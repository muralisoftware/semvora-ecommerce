"use client";

import React, { useEffect, useState } from "react";
import { ecomApi } from "@/lib/api-client";

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [adj, setAdj] = useState({ product_id: "", quantity_delta: 5, movement_type: "adjustment", reason: "Manual restock" });

  const load = () => {
    Promise.all([ecomApi.getInventory(), ecomApi.getStockMovements()])
      .then(([inv, mov]) => {
        setInventory(inv);
        setMovements(mov);
        if (inv.length && !adj.product_id) {
          setAdj((prev) => ({ ...prev, product_id: inv[0].product_id }));
        }
      })
      .catch(console.error);
  };

  useEffect(load, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ecomApi.adjustInventory(adj);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-medium text-navy">
          Inventory &amp; Stock Movements
        </h1>
        <p className="text-xs text-wood">
          Full audit trail of purchases, sales, reservations, returns, and manual adjustments.
        </p>
      </div>

      {/* Quick Adjustment Form */}
      <form onSubmit={handleAdjust} className="bg-white rounded-2xl border border-wood/15 p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
        <div className="sm:col-span-2">
          <label className="font-semibold text-navy block mb-1">Product</label>
          <select
            value={adj.product_id}
            onChange={(e) => setAdj({ ...adj, product_id: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-wood/20"
          >
            {inventory.map((i) => (
              <option key={i.product_id} value={i.product_id}>
                {i.sku} — {i.product_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="font-semibold text-navy block mb-1">Delta Qty</label>
          <input
            type="number"
            value={adj.quantity_delta}
            onChange={(e) => setAdj({ ...adj, quantity_delta: Number(e.target.value) })}
            className="w-full px-3 py-2.5 rounded-xl border border-wood/20"
          />
        </div>
        <div>
          <label className="font-semibold text-navy block mb-1">Reason</label>
          <input
            required
            value={adj.reason}
            onChange={(e) => setAdj({ ...adj, reason: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-wood/20"
          />
        </div>
        <button
          type="submit"
          className="py-2.5 px-4 rounded-xl bg-navy text-ivory font-semibold uppercase tracking-wider"
        >
          Adjust Stock
        </button>
      </form>

      {/* Stock Levels */}
      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Available</th>
              <th className="px-5 py-3.5">Reserved</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {inventory.map((i) => (
              <tr key={i.id}>
                <td className="px-5 py-3.5 font-mono font-bold text-navy">{i.sku}</td>
                <td className="px-5 py-3.5">{i.product_name}</td>
                <td className="px-5 py-3.5 font-bold">{i.quantity_available}</td>
                <td className="px-5 py-3.5 text-wood">{i.quantity_reserved}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      i.is_low_stock ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {i.is_low_stock ? "Low Stock" : "Healthy"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Ledger */}
      <div className="bg-white rounded-2xl border border-wood/15 p-6">
        <h2 className="font-serif text-xl font-medium text-navy mb-4">
          Recent Stock Movement History
        </h2>
        <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
          {movements.map((m) => (
            <div key={m.id} className="flex justify-between py-2 border-b border-wood/10">
              <div>
                <span className="uppercase font-bold text-navy mr-2">{m.movement_type}</span>
                <span className="text-wood">{m.reason} ({m.reference_id})</span>
              </div>
              <span className={`font-mono font-bold ${m.quantity >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                {m.quantity >= 0 ? `+${m.quantity}` : m.quantity}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
