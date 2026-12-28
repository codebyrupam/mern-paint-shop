import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Processing: "bg-blue-100 text-blue-800 border-blue-200",
  Shipped: "bg-violet-100 text-violet-800 border-violet-200",
  Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my")
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading orders">
        <div className="h-8 w-40 bg-slate-200 rounded animate-pulse" />
        {[1, 2].map((n) => (
          <div
            key={n}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 animate-pulse"
          >
            <div className="flex justify-between gap-3">
              <div className="h-5 w-24 bg-slate-200 rounded" />
              <div className="h-6 w-20 bg-slate-200 rounded-full" />
            </div>
            <div className="h-4 w-3/4 bg-slate-100 rounded" />
            <div className="h-4 w-1/2 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-lg mx-auto my-8 sm:my-14 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center shadow-sm space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          No orders found
        </h1>
        <p className="text-sm text-slate-500">
          Once you place an order, you can track its status here.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Orders
        </h1>
        <span className="text-sm font-medium text-slate-500">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <article
            key={order._id}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                  #{order._id.slice(-6).toUpperCase()}
                </span>
                <span className="text-xs sm:text-sm text-slate-500">
                  {new Date(order.createdAt).toLocaleString()}
                </span>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                  STATUS_BADGE[order.status] ||
                  "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {order.status}
              </span>
            </div>

            <div className="space-y-1.5">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-slate-700"
                >
                  <span>
                    <span className="font-semibold text-slate-900">
                      {item.name}
                    </span>
                    {/* Color and size only exist on orders placed after variants were added */}
                    {item.color && ` (${item.color}, ${item.size})`} ×{" "}
                    {item.qty}
                  </span>
                  <span className="font-semibold text-slate-900 shrink-0">
                    ₹ {item.price * item.qty}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                <span className="font-semibold text-slate-700">Deliver to:</span>{" "}
                {order.shippingAddress.fullName}, {order.shippingAddress.address}
                , {order.shippingAddress.city}
              </p>
              <p className="text-base font-extrabold text-emerald-700 whitespace-nowrap">
                Total: ₹ {order.totalPrice}{" "}
                <span className="text-xs font-semibold text-slate-500">
                  ({order.paymentMethod})
                </span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
