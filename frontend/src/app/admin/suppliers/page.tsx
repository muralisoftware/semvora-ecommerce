"use client";

import React, { useEffect, useState } from "react";
import { ecomApi } from "@/lib/api-client";

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [poForm, setPoForm] = useState({ supplier_id: "", product_id: "", quantity: 20, cost: 450 });

  const load = () => {
    Promise.all([
      ecomApi.getSuppliers(),
      ecomApi.getPurchases(),
      ecomApi.getProducts(),
    ])
      .then(([s, p, prods]) => {
        setSuppliers(s);
        setPurchases(p);
        setProducts(prods);
        if (s.length && !poForm.supplier_id) {
          setPoForm((prev) => ({ ...prev, supplier_id: s[0].id }));
        }
        if (prods.length && !poForm.product_id) {
          setPoForm((prev) => ({ ...prev, product_id: prods[0].id }));
        }
      })
      .catch(console.error);
  };

  useEffect(load, []);

  const createPO = async (e: React.FormEvent) => {
    e.preventDefault();
    await ecomApi.createPurchase({
      supplier_id: poForm.supplier_id,
      items: [{ product_id: poForm.product_id, quantity: poForm.quantity, cost: poForm.cost }],
    });
    load();
  };

  const receivePO = async (id: string) => {
    await ecomApi.receivePurchase(id);
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-medium text-navy">
          Wholesale Suppliers &amp; Purchase Orders
        </h1>
        <p className="text-xs text-wood">
          Create supplier purchase orders and receive goods directly into inventory.
        </p>
      </div>

      {/* Create PO */}
      <form onSubmit={createPO} className="bg-white rounded-2xl border border-wood/15 p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
        <div>
          <label className="font-semibold text-navy block mb-1">Supplier</label>
          <select
            value={poForm.supplier_id}
            onChange={(e) => setPoForm({ ...poForm, supplier_id: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-wood/20"
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="font-semibold text-navy block mb-1">Product</label>
          <select
            value={poForm.product_id}
            onChange={(e) => setPoForm({ ...poForm, product_id: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-wood/20"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="font-semibold text-navy block mb-1">Qty &amp; Unit Cost</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={poForm.quantity}
              onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })}
              className="w-1/2 px-2 py-2.5 rounded-xl border border-wood/20"
            />
            <input
              type="number"
              value={poForm.cost}
              onChange={(e) => setPoForm({ ...poForm, cost: Number(e.target.value) })}
              className="w-1/2 px-2 py-2.5 rounded-xl border border-wood/20"
            />
          </div>
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-navy text-ivory font-semibold uppercase">
          Create PO
        </button>
      </form>

      {/* Suppliers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl border border-wood/15 p-5 text-xs space-y-1">
            <h3 className="font-serif text-lg font-medium text-navy">{s.name}</h3>
            <p className="text-wood">{s.address}</p>
            <p className="font-mono text-navy">GSTIN: {s.gstin}</p>
            <p className="text-wood">{s.phone} · {s.email}</p>
          </div>
        ))}
      </div>

      {/* Purchase Orders */}
      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">PO Number</th>
              <th className="px-5 py-3.5">Supplier</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {purchases.map((po) => (
              <tr key={po.id}>
                <td className="px-5 py-3.5 font-mono font-bold text-navy">{po.order_number}</td>
                <td className="px-5 py-3.5">{po.supplier_name}</td>
                <td className="px-5 py-3.5 font-semibold">₹{po.total.toFixed(0)}</td>
                <td className="px-5 py-3.5 uppercase font-bold text-navy">{po.status}</td>
                <td className="px-5 py-3.5 text-right">
                  {po.status === "ordered" && (
                    <button
                      onClick={() => receivePO(po.id)}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-700 text-white font-semibold"
                    >
                      Receive Goods
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
