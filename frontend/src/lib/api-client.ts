export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002/api/v1";

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("semvora_ecom_token")
      : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(
    `${API_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`,
    {
      ...options,
      headers,
    }
  );

  if (!res.ok) {
    const err = await res
      .json()
      .catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `Error ${res.status}`);
  }

  return res.json();
}

export const ecomApi = {
  // Auth
  login: (data: { email: string; password: string }) =>
    apiFetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) =>
    apiFetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  getMe: () => apiFetch("/auth/me"),

  // Catalog
  getCategories: () => apiFetch("/categories"),
  getProducts: (params?: { category?: string; search?: string; sort?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    if (params?.sort) qs.set("sort", params.sort);
    const str = qs.toString();
    return apiFetch(`/products${str ? `?${str}` : ""}`);
  },
  getProduct: (slug: string) => apiFetch(`/products/${slug}`),

  // Checkout & Orders
  previewCheckout: (data: any) =>
    apiFetch("/checkout/preview", { method: "POST", body: JSON.stringify(data) }),
  placeOrder: (data: any) =>
    apiFetch("/checkout/place-order", { method: "POST", body: JSON.stringify(data) }),
  createRazorpayOrder: (order_id: string) =>
    apiFetch("/payments/razorpay/create-order", {
      method: "POST",
      body: JSON.stringify({ order_id }),
    }),
  verifyRazorpayPayment: (data: any) =>
    apiFetch("/payments/razorpay/verify", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getMyOrders: () => apiFetch("/orders"),
  getInvoice: (orderId: string) => apiFetch(`/invoices/${orderId}`),
  validateCoupon: (code: string, subtotal: number) =>
    apiFetch(`/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`),

  // Admin
  getAdminStats: () => apiFetch("/admin/stats"),
  getAdminOrders: () => apiFetch("/admin/orders"),
  updateOrderStatus: (id: string, data: any) =>
    apiFetch(`/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  createProduct: (data: any) =>
    apiFetch("/admin/products", { method: "POST", body: JSON.stringify(data) }),
  getInventory: () => apiFetch("/admin/inventory"),
  getLowStock: () => apiFetch("/admin/inventory/low-stock"),
  getStockMovements: () => apiFetch("/admin/inventory/movements"),
  adjustInventory: (data: any) =>
    apiFetch("/admin/inventory/adjustments", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getSuppliers: () => apiFetch("/admin/suppliers"),
  createSupplier: (data: any) =>
    apiFetch("/admin/suppliers", { method: "POST", body: JSON.stringify(data) }),
  getPurchases: () => apiFetch("/admin/purchases"),
  createPurchase: (data: any) =>
    apiFetch("/admin/purchases", { method: "POST", body: JSON.stringify(data) }),
  receivePurchase: (id: string) =>
    apiFetch(`/admin/purchases/${id}/receive`, { method: "POST" }),
  getCustomers: () => apiFetch("/admin/customers"),
  getCoupons: () => apiFetch("/admin/coupons"),
  createCoupon: (data: any) =>
    apiFetch("/admin/coupons", { method: "POST", body: JSON.stringify(data) }),
};
