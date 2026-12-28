import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";

const fallback =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect width='100%' height='100%' fill='%23f1f5f9'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' fill='%2394a3b8' font-size='22'>No Image</text></svg>";

// Key used to store the chosen quantity of one color + size
const qtyKey = (variant) => `${variant.color}|${variant.size}`;

// True when a color name like "Red" can be drawn as a CSS color swatch
const isCssColor = (name) =>
  typeof CSS !== "undefined" && CSS.supports("color", name);

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [quantities, setQuantities] = useState({}); // e.g. { "Red|250ml": 3 }
  const [added, setAdded] = useState(false);

  const touchStartX = useRef(null);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setSelectedColor(data.variants?.[0]?.color || "");
      })
      .catch(() => setError("Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  // Images for the slider (falls back to the old single image field)
  const images = useMemo(() => {
    if (!product) return [];
    if (product.images?.length) return product.images;
    return product.image ? [product.image] : [];
  }, [product]);

  // Unique list of colors, in the order they were added
  const colors = useMemo(() => {
    if (!product) return [];
    return [...new Set((product.variants || []).map((v) => v.color))];
  }, [product]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse" aria-label="Loading product">
        <div className="h-5 w-32 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-10">
          <div className="aspect-square sm:h-96 bg-slate-200 rounded-xl" />
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="h-4 w-20 bg-slate-200 rounded" />
            <div className="h-7 w-3/4 bg-slate-200 rounded" />
            <div className="h-6 w-28 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-12 w-full bg-slate-200 rounded-xl mt-4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="space-y-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          ← Back to products
        </Link>
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          {error || "Product not found"}
        </div>
      </div>
    );
  }

  const variants = product.variants || [];
  const sizesForColor = variants.filter((v) => v.color === selectedColor);

  // Price displayed near the product title (uses real prices of selected color)
  const colorPrices = sizesForColor.map((v) => v.price);
  const allPrices = variants.map((v) => v.price);
  const activePrices = colorPrices.length ? colorPrices : allPrices;
  const minPrice = activePrices.length ? Math.min(...activePrices) : null;
  const maxPrice = activePrices.length ? Math.max(...activePrices) : null;

  // Every color + size that has a quantity above 0 (across ALL colors)
  const selectedLines = variants
    .filter((v) => (quantities[qtyKey(v)] || 0) > 0)
    .map((v) => ({ variant: v, qty: quantities[qtyKey(v)] }));
  const totalQty = selectedLines.reduce((sum, l) => sum + l.qty, 0);
  const totalPrice = selectedLines.reduce(
    (sum, l) => sum + l.qty * l.variant.price,
    0
  );

  const prevImage = () =>
    setActiveImage((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setActiveImage((i) => (i + 1) % images.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextImage();
      else prevImage();
    }
    touchStartX.current = null;
  };

  // Keep the quantity between 0 and the available stock
  const setQty = (variant, value) => {
    const qty = Math.max(0, Math.min(Number(value) || 0, variant.stock));
    setQuantities((prev) => ({ ...prev, [qtyKey(variant)]: qty }));
    setAdded(false);
  };

  const handleAddToCart = () => {
    addToCart(product, selectedLines);
    setQuantities({});
    setAdded(true);
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1 min-h-[44px] -my-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
      >
        <svg
          aria-hidden="true"
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.5"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
        Back to products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-10 items-start">
        {/* ---------- Image slider (full-width on mobile) ---------- */}
        <div className="space-y-3">
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative -mx-3 sm:mx-0 overflow-hidden rounded-none sm:rounded-2xl bg-white border-y sm:border border-slate-200 shadow-xs touch-pan-y"
          >
            <img
              src={images[activeImage] || fallback}
              alt={product.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = fallback;
              }}
              className="w-full h-72 sm:h-96 lg:h-[430px] object-contain bg-white p-3 select-none"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={prevImage}
                  className="hidden sm:inline-flex absolute left-3 top-1/2 -translate-y-1/2 items-center justify-center w-11 h-11 rounded-full bg-slate-900/65 hover:bg-indigo-600 text-white shadow-md transition-colors"
                >
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 19.5L8.25 12l7.5-7.5"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={nextImage}
                  className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center justify-center w-11 h-11 rounded-full bg-slate-900/65 hover:bg-indigo-600 text-white shadow-md transition-colors"
                >
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </button>

                {/* Mobile dot indicators */}
                <div className="sm:hidden absolute bottom-3 inset-x-0 flex items-center justify-center gap-2">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`View image ${i + 1}`}
                      aria-pressed={i === activeImage}
                      onClick={() => setActiveImage(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === activeImage
                          ? "w-6 bg-indigo-600"
                          : "w-2 bg-slate-400/70"
                      }`}
                    />
                  ))}
                </div>

                <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-900/70 text-white text-xs font-semibold">
                  {activeImage + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="hidden sm:flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={i === activeImage}
                  className={`shrink-0 w-18 h-18 rounded-xl overflow-hidden border-2 bg-white transition-all ${
                    i === activeImage
                      ? "border-indigo-600 ring-2 ring-indigo-500/25"
                      : "border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = fallback;
                    }}
                    className="w-full h-full object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ---------- Product info + variant picker ---------- */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs space-y-5">
          {/* Name, price, category, description */}
          <div className="space-y-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wide">
              {product.category}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {product.name}
            </h1>
            {minPrice !== null && (
              <p className="text-2xl font-extrabold text-emerald-700 leading-tight">
                {minPrice === maxPrice
                  ? `₹ ${minPrice}`
                  : `₹ ${minPrice} – ₹ ${maxPrice}`}
              </p>
            )}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          {colors.length === 0 ? (
            <p
              role="alert"
              className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
            >
              This product is not available right now.
            </p>
          ) : (
            <>
              {/* Color Chips */}
              <div className="space-y-2">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-700">
                  Color:{" "}
                  <span className="text-indigo-600 normal-case font-bold">
                    {selectedColor}
                  </span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const active = color === selectedColor;
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                          active
                            ? "border-indigo-600 bg-indigo-50 text-indigo-800 shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
                        }`}
                      >
                        {isCssColor(color) && (
                          <span
                            aria-hidden="true"
                            className="w-4 h-4 rounded-full border border-slate-300 shadow-inner shrink-0"
                            style={{ background: color }}
                          />
                        )}
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sizes & Quantities */}
              <div className="space-y-2.5">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-700">
                  Sizes for {selectedColor}
                </h2>

                {/* Mobile stacked card layout */}
                <div className="md:hidden space-y-2.5">
                  {sizesForColor.map((v) => {
                    const current = quantities[qtyKey(v)] || 0;
                    const inputId = `qty-mobile-${qtyKey(v).replace(/\s+/g, "-")}`;
                    return (
                      <div
                        key={qtyKey(v)}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-base font-bold text-slate-900">
                              {v.size}
                            </p>
                            <p
                              className={`text-xs font-semibold mt-0.5 ${
                                v.stock > 0 ? "text-emerald-700" : "text-red-600"
                              }`}
                            >
                              {v.stock > 0
                                ? `${v.stock} in stock`
                                : "Out of stock"}
                            </p>
                          </div>
                          <p className="text-lg font-extrabold text-slate-900">
                            ₹ {v.price}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor={inputId}
                            className="text-xs font-semibold uppercase tracking-wide text-slate-500"
                          >
                            Quantity
                          </label>
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease quantity for ${v.size}`}
                              disabled={v.stock === 0 || current <= 0}
                              onClick={() => setQty(v, current - 1)}
                              className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-lg transition-colors"
                            >
                              −
                            </button>
                            <input
                              id={inputId}
                              type="number"
                              min="0"
                              max={v.stock}
                              value={current}
                              disabled={v.stock === 0}
                              onChange={(e) => setQty(v, e.target.value)}
                              className="w-16 h-11 text-center rounded-lg border border-slate-300 bg-white text-slate-900 text-base font-semibold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                            />
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${v.size}`}
                              disabled={v.stock === 0 || current >= v.stock}
                              onClick={() => setQty(v, current + 1)}
                              className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-lg transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tablet/Desktop table layout */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wide">
                        <th className="px-4 py-3">Size</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3 text-right">Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {sizesForColor.map((v) => {
                        const current = quantities[qtyKey(v)] || 0;
                        const inputId = `qty-desktop-${qtyKey(v).replace(/\s+/g, "-")}`;
                        return (
                          <tr key={qtyKey(v)} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-semibold text-slate-900">
                              {v.size}
                            </td>
                            <td className="px-4 py-3 font-bold text-emerald-700">
                              ₹ {v.price}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                                  v.stock > 0
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {v.stock > 0
                                  ? `${v.stock} in stock`
                                  : "Out of stock"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity for ${v.size}`}
                                  disabled={v.stock === 0 || current <= 0}
                                  onClick={() => setQty(v, current - 1)}
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold transition-colors"
                                >
                                  −
                                </button>
                                <label htmlFor={inputId} className="sr-only">
                                  Quantity for {v.size}
                                </label>
                                <input
                                  id={inputId}
                                  type="number"
                                  min="0"
                                  max={v.stock}
                                  value={current}
                                  disabled={v.stock === 0}
                                  onChange={(e) => setQty(v, e.target.value)}
                                  className="w-14 h-9 text-center rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                                />
                                <button
                                  type="button"
                                  aria-label={`Increase quantity for ${v.size}`}
                                  disabled={v.stock === 0 || current >= v.stock}
                                  onClick={() => setQty(v, current + 1)}
                                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold transition-colors"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Added confirmation banner (visible on both mobile & desktop) */}
              {added && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium"
                >
                  <span>Added to cart!</span>
                  <Link
                    to="/cart"
                    className="font-bold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                  >
                    View cart →
                  </Link>
                </div>
              )}

              {/* Desktop Summary Box */}
              <div className="hidden md:block rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                {selectedLines.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Set quantities above to add items to your cart.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="max-h-28 overflow-y-auto space-y-1 text-sm text-slate-700">
                      {selectedLines.map(({ variant, qty }) => (
                        <div
                          key={qtyKey(variant)}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            {variant.color} · {variant.size} × {qty}
                          </span>
                          <span className="font-semibold text-slate-900 shrink-0">
                            ₹ {qty * variant.price}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-sm font-semibold text-slate-700">
                        Total ({totalQty} item{totalQty !== 1 ? "s" : ""})
                      </span>
                      <span className="text-xl font-extrabold text-emerald-700">
                        ₹ {totalPrice}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={totalQty === 0}
                  onClick={handleAddToCart}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-base font-bold shadow-xs transition-all"
                >
                  Add selected to cart
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar on Mobile */}
      {colors.length > 0 && (
        <div className="md:hidden sticky bottom-0 -mx-3 sm:-mx-6 -mb-4 mt-4 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] px-3 sm:px-6 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {totalQty > 0 ? (
                <>
                  <p className="text-xs font-medium text-slate-500 leading-tight">
                    {totalQty} item{totalQty !== 1 ? "s" : ""} selected
                  </p>
                  <p className="text-lg font-extrabold text-emerald-700 leading-tight">
                    ₹ {totalPrice}
                  </p>
                </>
              ) : (
                <p className="text-xs font-medium text-slate-500 leading-tight">
                  Set quantities to add
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={totalQty === 0}
              onClick={handleAddToCart}
              className="shrink-0 min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-bold shadow-xs transition-all"
            >
              Add selected to cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
