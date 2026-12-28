import { useEffect, useState } from "react";
import api from "../services/api";

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Badge colors for each status
const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-violet-100 text-violet-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    const { data } = await api.get("/orders");
    setOrders(data);
  };

  useEffect(() => {
    api
      .get("/orders")
      .then(({ data }) => setOrders(data))
      .catch(() => setError("Could not load orders"))
      .finally(() => setLoading(false));
  }, []);

  const handleStatus = async (id, status) => {
    setError("");
    try {
      await api.put(`/orders/${id}/status`, { status });
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Could not change the status");
    }
  };

  if (loading) return <p className="py-10 text-center text-slate-500">Loading orders...</p>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-extrabold text-slate-900">
        All Orders ({orders.length})
      </h1>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-600">{error}</p>
      )}

      {orders.length === 0 && !error && (
        <p className="text-slate-500">No orders yet.</p>
      )}

      <div className="space-y-5">
        {orders.map((order) => {
          const totalQty = order.items.reduce((sum, i) => sum + i.qty, 0);
          const a = order.shippingAddress;

          return (
            <div
              key={order._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
            >
              {/* Header: order number, date, status */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-sm font-bold">
                    #{order._id.slice(-6).toUpperCase()}
                  </span>
                  <span className="text-sm text-slate-500">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLES[order.status] || "bg-slate-100 text-slate-700"
                    }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Customer details */}
              <div className="grid gap-4 py-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Customer</p>
                  <p className="font-semibold text-slate-900">
                    {order.user?.name || "Deleted user"}
                  </p>
                  <p className="text-sm text-slate-500">{order.user?.email}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Deliver to
                  </p>
                  <p className="font-semibold text-slate-900">
                    {a.fullName} · {a.phone}
                  </p>
                  <p className="text-sm text-slate-500">
                    {a.address}, {a.city} {a.postalCode}
                  </p>
                </div>
              </div>

              {/* Items: product, color, size, quantity, price */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Product</th>
                      <th className="px-3 py-2 font-semibold">Color</th>
                      <th className="px-3 py-2 font-semibold">Size</th>
                      <th className="px-3 py-2 text-center font-semibold">Qty</th>
                      <th className="px-3 py-2 text-right font-semibold">Price</th>
                      <th className="px-3 py-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-3">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-10 w-10 rounded-lg object-cover"
                                onError={(e) => (e.target.style.display = "none")}
                              />
                            )}
                            <span className="font-medium text-slate-900">{item.name}</span>
                          </div>
                        </td>
                        {/* Old orders (before variants) have no color or size */}
                        <td className="px-3 py-2">{item.color || "—"}</td>
                        <td className="px-3 py-2">{item.size || "—"}</td>
                        <td className="px-3 py-2 text-center font-bold">{item.qty}</td>
                        <td className="px-3 py-2 text-right">₹ {item.price}</td>
                        <td className="px-3 py-2 text-right font-semibold">
                          ₹ {item.price * item.qty}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer: totals and status dropdown */}
              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">
                    {totalQty} item{totalQty !== 1 ? "s" : ""} · {order.paymentMethod}
                  </p>
                  <p className="text-xl font-extrabold text-emerald-700">
                    Total: ₹ {order.totalPrice}
                  </p>
                </div>

                <div className="w-full sm:w-56">
                  <label
                    htmlFor={`status-${order._id}`}
                    className="mb-1 block text-xs font-semibold uppercase text-slate-400"
                  >
                    Order status
                  </label>
                  <select
                    id={`status-${order._id}`}
                    value={order.status}
                    disabled={order.status === "Cancelled"}
                    onChange={(e) => handleStatus(order._id, e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}