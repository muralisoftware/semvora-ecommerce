"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    sku: "",
    category_id: "",
    description: "",
    material: "Solid Indian Teakwood",
    base_price: 999,
    hsn_code: "4419",
    gst_rate: 12,
    initial_stock: 15,
  });

  const load = () => {
    Promise.all([ecomApi.getProducts(), ecomApi.getCategories()])
      .then(([p, c]) => {
        setProducts(p);
        setCategories(c);
        if (c.length && !form.category_id) {
          setForm((prev) => ({ ...prev, category_id: c[0].id }));
        }
      })
      .catch(console.error);
  };

  useEffect(load, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ecomApi.createProduct(form);
      setShowForm(false);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium text-navy">Products Catalogue</h1>
          <p className="text-xs text-wood">Manage SKUs, HSN codes, GST rates, and pricing.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold"
        >
          <Plus size={14} />
          <span>Add Product</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-wood/15 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              })
            }
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <input
            required
            placeholder="SKU (e.g. SEM-KIT-009)"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <select
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="number"
            required
            placeholder="Price (₹)"
            value={form.base_price}
            onChange={(e) => setForm({ ...form, base_price: Number(e.target.value) })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <input
            required
            placeholder="HSN Code (4419)"
            value={form.hsn_code}
            onChange={(e) => setForm({ ...form, hsn_code: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <input
            type="number"
            required
            placeholder="GST Rate (%)"
            value={form.gst_rate}
            onChange={(e) => setForm({ ...form, gst_rate: Number(e.target.value) })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <input
            placeholder="Material"
            value={form.material}
            onChange={(e) => setForm({ ...form, material: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20 sm:col-span-2"
          />
          <input
            type="number"
            placeholder="Initial Stock"
            value={form.initial_stock}
            onChange={(e) => setForm({ ...form, initial_stock: Number(e.target.value) })}
            className="px-3.5 py-2.5 rounded-xl border border-wood/20"
          />
          <button
            type="submit"
            className="sm:col-span-3 py-3 rounded-full bg-gold text-navy font-bold uppercase tracking-wider"
          >
            Save Product
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">SKU</th>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">HSN / GST</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Available Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3.5 font-mono font-bold text-navy">{p.sku}</td>
                <td className="px-5 py-3.5 font-medium">{p.name}</td>
                <td className="px-5 py-3.5">HSN {p.hsn_code} · {p.gst_rate}%</td>
                <td className="px-5 py-3.5 font-semibold">₹{p.base_price.toFixed(0)}</td>
                <td className="px-5 py-3.5">
                  <span className={p.stock.low_stock ? "text-amber-700 font-bold" : "text-emerald-700 font-semibold"}>
                    {p.stock.available} units
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
