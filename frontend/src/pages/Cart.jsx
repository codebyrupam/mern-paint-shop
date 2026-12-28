import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const inputClass =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition";

const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5";

export default function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      await api.post("/orders", {
        // Send only ids and choices; the server looks up the real price and stock
        items: cart.map((i) => ({
          product: i.productId,
          color: i.color,
          size: i.size,
          qty: i.qty,
        })),
        shippingAddress: shipping,
      });
      clearCart();
      navigate("/my-orders");
    } catch (err) {
      setError(err.response?.data?.message || "Could not place the order");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto my-8 sm:my-14 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center shadow-sm space-y-4">
        <div
          aria-hidden="true"
          className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.75"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-500">
          Explore our paints and add colors and sizes to your cart.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Your Cart
        </h1>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          ← Continue shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-6 lg:gap-8 items-start">
        {/* Cart Items List */}
        <div className="space-y-4">
          {cart.map((item) => (
            <div
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-4"
              key={item.key}
            >
              <div className="flex gap-4 flex-1 min-w-0">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 object-cover rounded-xl bg-slate-100 border border-slate-200"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {item.name}
                  </h2>
                  <p className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {item.color} · {item.size}
                  </p>
                  <p className="text-sm font-medium text-slate-500">
                    Unit price:{" "}
                    <span className="font-bold text-slate-700">
                      ₹ {item.price}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease quantity for ${item.name}`}
                    onClick={() => updateQty(item.key, item.qty - 1)}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800 font-bold text-lg border border-slate-200 transition-colors"
                  >
                    −
                  </button>
                  <span className="min-w-[2rem] text-center text-base font-bold text-slate-900">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity for ${item.name}`}
                    onClick={() => updateQty(item.key, item.qty + 1)}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800 font-bold text-lg border border-slate-200 transition-colors"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-lg font-extrabold text-emerald-700 whitespace-nowrap">
                    ₹ {item.price * item.qty}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 hover:border-red-600 text-sm font-semibold transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary + Delivery Address */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Items</span>
              <span className="font-semibold text-slate-900">
                {cart.reduce((sum, i) => sum + i.qty, 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Payment Method</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                Cash on Delivery
              </span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">Total</span>
              <span className="text-2xl font-extrabold text-emerald-700">
                ₹ {totalPrice}
              </span>
            </div>
          </div>

          <form
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
            onSubmit={handlePlaceOrder}
          >
            <h2 className="text-lg font-bold text-slate-900">
              Delivery Address
            </h2>

            {error && (
              <p
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
              >
                {error}
              </p>
            )}

            <div>
              <label htmlFor="fullName" className={labelClass}>
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                placeholder="Enter your full name"
                value={shipping.fullName}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={shipping.phone}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="address" className={labelClass}>
                Address
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                placeholder="House number, street, area"
                value={shipping.address}
                onChange={handleChange}
                required
                className={`${inputClass} min-h-[88px] resize-y`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className={labelClass}>
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  placeholder="City"
                  value={shipping.city}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="postalCode" className={labelClass}>
                  Postal code
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  placeholder="Postal code"
                  value={shipping.postalCode}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-bold shadow-sm transition-all"
            >
              {loading
                ? "Placing order..."
                : user
                ? "Place Order"
                : "Login to place order"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
