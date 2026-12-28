import { Link } from "react-router-dom";

const fallback =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='100%' height='100%' fill='%23f1f5f9'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' fill='%2394a3b8' font-size='20'>No Image</text></svg>";

export default function ProductCard({ product, className = "" }) {
  const variants = product.variants || [];
  const cover = product.images?.[0] || product.image || fallback;

  // Show the cheapest price as "From ₹ X"
  const lowestPrice = variants.length
    ? Math.min(...variants.map((v) => v.price))
    : null;
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const colorCount = new Set(variants.map((v) => v.color)).size;

  return (
    <Link
      to={`/product/${product._id}`}
      className={`group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:border-indigo-200 active:bg-slate-50 transition-all duration-200 ${className}`}
    >
      {/* Square image container */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100/80 p-2.5 sm:p-3">
        <img
          src={cover}
          alt={product.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallback;
          }}
          className="w-full h-full object-contain md:group-hover:scale-105 transition-transform duration-200"
        />
        {totalStock === 0 && (
          <span className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/85 text-white">
            Out of stock
          </span>
        )}
      </div>

      {/* Compact info */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-1 gap-1">
        <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 md:group-hover:text-indigo-700 transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-slate-500 capitalize truncate">
          {product.category}
        </p>

        <div className="mt-auto pt-1.5 space-y-0.5">
          {lowestPrice !== null ? (
            <>
              <p className="text-[15px] sm:text-base font-extrabold text-emerald-700 leading-tight">
                From ₹ {lowestPrice}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {colorCount} color{colorCount !== 1 ? "s" : ""} ·{" "}
                {variants.length} option{variants.length !== 1 ? "s" : ""}
              </p>
            </>
          ) : (
            <p className="text-xs font-medium text-slate-500">Not available</p>
          )}
        </div>
      </div>
    </Link>
  );
}
