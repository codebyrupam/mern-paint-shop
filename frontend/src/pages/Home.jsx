import { useEffect, useMemo, useRef, useState } from "react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

function ProductSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs animate-pulse flex flex-col"
    >
      <div className="aspect-square w-full bg-slate-200" />
      <div className="p-2.5 sm:p-3 flex flex-col gap-2">
        <div className="h-4 w-5/6 bg-slate-200 rounded" />
        <div className="h-3 w-16 bg-slate-100 rounded" />
        <div className="pt-1 space-y-1.5">
          <div className="h-4 w-20 bg-slate-200 rounded" />
          <div className="h-3 w-24 bg-slate-100 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const latestRowRef = useRef(null);
  const term = search.trim();

  useEffect(() => {
    let ignore = false; // ignore outdated responses when the user keeps typing

    // Wait 400ms after typing stops; load instantly when the box is empty
    const timer = setTimeout(
      () => {
        setLoading(true);
        setError("");
        api
          .get("/products", { params: { search: term } })
          .then(({ data }) => {
            if (ignore) return;
            setProducts(data);
            // Keep category tabs populated from the full unfiltered product list
            if (!term) {
              const unique = [
                ...new Set(data.map((p) => p.category?.trim()).filter(Boolean)),
              ];
              setAllCategories(unique);
            }
          })
          .catch(() => {
            if (!ignore) setError("Could not load products");
          })
          .finally(() => {
            if (!ignore) setLoading(false);
          });
      },
      term ? 400 : 0
    );

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [term]);

  const categories = useMemo(
    () => ["All", ...allCategories],
    [allCategories]
  );

  // Client-side category filter on the already loaded products
  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter((p) => p.category?.trim() === activeCategory);
  }, [products, activeCategory]);

  // Newest products first for the horizontal row
  const latestProducts = useMemo(() => {
    const copy = [...products];
    const hasDates = copy.some((p) => p.createdAt);
    if (hasDates) {
      return copy.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }
    return copy.reverse();
  }, [products]);

  const showLatestRow =
    !term &&
    activeCategory === "All" &&
    !loading &&
    !error &&
    latestProducts.length > 0;

  const scrollLatestRow = (direction) => {
    if (!latestRowRef.current) return;
    latestRowRef.current.scrollBy({
      left: direction * 360,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <h1 className="sr-only">Debi Paints — Online Paint Shop</h1>
      {/* Sticky full-width rounded search bar right under navbar */}
      <div className="sticky top-14 md:top-16 z-30 -mx-3 sm:-mx-6 lg:-mx-8 -mt-4 sm:-mt-6 px-3 sm:px-6 lg:px-8 py-2.5 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="product-search" className="sr-only">
              Search products by name
            </label>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            <input
              id="product-search"
              type="search"
              placeholder="Search for paints, primers, colors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[46px] pl-11 pr-4 py-2 rounded-xl bg-white border border-indigo-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 text-slate-900 placeholder:text-slate-500 text-sm sm:text-base shadow-2xs focus:outline-none transition"
            />
          </div>
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="min-h-[44px] sm:min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold border border-slate-200 transition-colors shrink-0"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Category Tabs (built from real product categories) */}
      {allCategories.length > 0 && (
        <div
          role="tablist"
          aria-label="Product categories"
          className="-mx-3 sm:mx-0 px-3 sm:px-0 bg-white sm:bg-transparent border-b border-slate-200 overflow-x-auto no-scrollbar -mt-1 sm:-mt-2"
        >
          <div className="flex items-center gap-2 sm:gap-5 min-w-max">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center justify-center min-h-[44px] px-2 sm:px-1 text-sm font-semibold capitalize whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? "border-indigo-600 text-indigo-700"
                      : "border-transparent text-slate-600 hover:text-indigo-600"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          <svg
            aria-hidden="true"
            className="w-5 h-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div>
          <span className="sr-only">
            {term ? "Searching..." : "Loading..."}
          </span>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {/* Horizontal Scrolling "Latest products" Row (only when unfiltered) */}
      {showLatestRow && (
        <section aria-labelledby="latest-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="latest-heading"
              className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight"
            >
              Latest products
            </h2>
            {latestProducts.length > 2 && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Scroll latest products left"
                  onClick={() => scrollLatestRow(-1)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-700 shadow-xs transition-colors"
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
                </button>
                <button
                  type="button"
                  aria-label="Scroll latest products right"
                  onClick={() => scrollLatestRow(1)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-700 shadow-xs transition-colors"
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
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div
            ref={latestRowRef}
            className="flex gap-2.5 sm:gap-3 lg:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1 -mx-3 px-3 sm:mx-0 sm:px-0"
          >
            {latestProducts.map((p) => (
              <ProductCard
                key={`latest-${p._id}`}
                product={p}
                className="w-[44vw] min-w-[152px] max-w-[205px] sm:w-[196px] lg:w-[214px] xl:w-[224px] shrink-0 snap-start"
              />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-12 text-center shadow-xs space-y-3">
          <div
            aria-hidden="true"
            className="mx-auto w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.75"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {term
              ? `No products found for "${term}"`
              : activeCategory !== "All"
              ? `No products in "${activeCategory}"`
              : "No products yet"}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {term || activeCategory !== "All"
              ? "Try another search term or switch back to all categories."
              : "Products added by the shop will appear here."}
          </p>
          {(term || activeCategory !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
              className="mt-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
            >
              Show all products
            </button>
          )}
        </div>
      )}

      {/* All Products Grid */}
      {!loading && !error && filteredProducts.length > 0 && (
        <section aria-labelledby="all-products-heading" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="all-products-heading"
              className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight capitalize"
            >
              {term
                ? `Results for "${term}"`
                : activeCategory !== "All"
                ? activeCategory
                : "All products"}
            </h2>
            <p className="text-sm font-medium text-slate-500 shrink-0">
              {filteredProducts.length} item
              {filteredProducts.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
            {filteredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
