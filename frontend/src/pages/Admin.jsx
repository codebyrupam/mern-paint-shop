import { useEffect, useState } from "react";
import api from "../services/api";

const MAX_IMAGES = 6;
const emptyVariant = { color: "", size: "", price: "", stock: "" };

const inputClass =
  "w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition";

const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5";

// A function, so every reset gets a brand-new object
const getEmptyForm = () => ({
  name: "",
  description: "",
  category: "",
  images: [],
  variants: [{ ...emptyVariant }],
});

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(getEmptyForm());
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fileKey, setFileKey] = useState(0); // changing this key clears the file input

  const loadProducts = async () => {
    const { data } = await api.get("/products");
    setProducts(data);
  };

  useEffect(() => {
    api.get("/products").then(({ data }) => setProducts(data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ---------- Images ----------
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (form.images.length + files.length > MAX_IMAGES) {
      setError(`You can add up to ${MAX_IMAGES} images per product`);
      setFileKey((k) => k + 1);
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    setError("");
    setUploading(true);
    try {
      const { data } = await api.post("/upload", formData);
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...data.images],
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
      setFileKey((k) => k + 1);
    }
  };

  const removeImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // The first image is the cover shown on the product card
  const makeCover = (index) => {
    setForm((prev) => ({
      ...prev,
      images: [prev.images[index], ...prev.images.filter((_, i) => i !== index)],
    }));
  };

  // ---------- Variants ----------
  const updateVariant = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === index ? { ...v, [field]: value } : v
      ),
    }));
  };

  // New row copies the previous color, so adding sizes for one color is quick
  const addVariant = () => {
    setForm((prev) => {
      const last = prev.variants[prev.variants.length - 1];
      return {
        ...prev,
        variants: [
          ...prev.variants,
          { ...emptyVariant, color: last?.color || "" },
        ],
      };
    });
  };

  const removeVariant = (index) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  // ---------- Save / edit / delete ----------
  const resetForm = () => {
    setForm(getEmptyForm());
    setEditId(null);
    setFileKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.variants.length === 0) {
      return setError("Add at least one variant (color + size)");
    }

    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      images: form.images,
      variants: form.variants.map((v) => ({
        _id: v._id, // kept when editing, ignored for new rows
        color: v.color.trim(),
        size: v.size.trim(),
        price: Number(v.price),
        stock: Number(v.stock),
      })),
    };

    try {
      if (editId) {
        await api.put(`/products/${editId}`, payload);
        setMessage("Product updated");
      } else {
        await api.post("/products", payload);
        setMessage("Product added");
      }
      resetForm();
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      images: p.images?.length ? p.images : p.image ? [p.image] : [],
      // Old products have no variants yet, so start with one empty row
      variants: p.variants?.length
        ? p.variants.map((v) => ({
            _id: v._id,
            color: v.color,
            size: v.size,
            price: v.price,
            stock: v.stock,
          }))
        : [{ ...emptyVariant }],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  return (
    <div className="space-y-8">
      {/* Product Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {editId ? "Edit Product" : "Add New Product"}
          </h1>
          {editId && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
              Editing mode
            </span>
          )}
        </div>

        {message && (
          <p
            role="status"
            className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium"
          >
            {message}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
          >
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="product-name" className={labelClass}>
              Product name
            </label>
            <input
              id="product-name"
              name="name"
              placeholder="Product name"
              value={form.name}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="product-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={3}
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
              required
              className={`${inputClass} min-h-[100px] resize-y`}
            />
          </div>

          <div>
            <label htmlFor="product-category" className={labelClass}>
              Category
            </label>
            <input
              id="product-category"
              name="category"
              placeholder="Category (e.g. Interior Paint)"
              value={form.category}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
        </div>

        {/* ---------- Images ---------- */}
        <div className="space-y-3 pt-2">
          <label htmlFor="product-images" className={labelClass}>
            Product images (up to {MAX_IMAGES}, max 2MB each)
          </label>
          <input
            id="product-images"
            key={fileKey}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-dashed border-slate-300 rounded-xl p-2.5 bg-slate-50 cursor-pointer"
          />
          {uploading && (
            <p className="text-sm font-medium text-indigo-600">
              Uploading images...
            </p>
          )}

          {form.images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
              {form.images.map((img, i) => (
                <div
                  key={img}
                  className="relative flex flex-col gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <img
                    src={img}
                    alt={`Product ${i + 1}`}
                    className="w-full h-24 object-cover rounded-lg bg-white"
                  />
                  <button
                    type="button"
                    aria-label={`Remove image ${i + 1}`}
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 text-white text-base font-bold leading-none shadow-sm transition-colors"
                  >
                    ×
                  </button>
                  {i === 0 ? (
                    <span className="text-center text-xs font-bold bg-emerald-100 text-emerald-800 rounded-lg py-1.5">
                      Cover
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => makeCover(i)}
                      className="min-h-[34px] px-2 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-colors"
                    >
                      Make cover
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ---------- Variants ---------- */}
        <div className="space-y-3 pt-2">
          <p className="text-sm font-semibold text-slate-700">
            Variants (each color + size has its own price and stock)
          </p>

          <div className="space-y-3">
            {form.variants.map((v, i) => (
              <div
                key={i}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.2fr_1fr_0.9fr_0.9fr_auto] gap-2.5 items-center p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <input
                  aria-label={`Variant ${i + 1} color`}
                  placeholder="Color (e.g. Red)"
                  value={v.color}
                  onChange={(e) => updateVariant(i, "color", e.target.value)}
                  required
                  className={inputClass}
                />
                <input
                  aria-label={`Variant ${i + 1} size`}
                  placeholder="Size (e.g. 250ml)"
                  value={v.size}
                  onChange={(e) => updateVariant(i, "size", e.target.value)}
                  required
                  className={inputClass}
                />
                <input
                  aria-label={`Variant ${i + 1} price`}
                  type="number"
                  min="0"
                  placeholder="Price"
                  value={v.price}
                  onChange={(e) => updateVariant(i, "price", e.target.value)}
                  required
                  className={inputClass}
                />
                <input
                  aria-label={`Variant ${i + 1} stock`}
                  type="number"
                  min="0"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => updateVariant(i, "stock", e.target.value)}
                  required
                  className={inputClass}
                />
                <button
                  type="button"
                  aria-label={`Remove variant ${i + 1}`}
                  disabled={form.variants.length === 1}
                  onClick={() => removeVariant(i)}
                  className="inline-flex items-center justify-center min-h-[44px] md:w-11 px-4 md:px-0 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-lg transition-colors"
                >
                  <span className="md:hidden text-sm font-semibold mr-1">
                    Remove variant
                  </span>
                  ×
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addVariant}
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-semibold transition-colors"
          >
            + Add another variant
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={uploading}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-bold shadow-sm transition-all"
          >
            {editId ? "Update Product" : "Add Product"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm sm:text-base font-semibold transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* All Products Section */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            All products ({products.length})
          </h2>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {products.map((p) => {
            const totalStock = (p.variants || []).reduce(
              (sum, v) => sum + v.stock,
              0
            );
            return (
              <div
                key={p._id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
              >
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    {p.name}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    {p.category}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span>
                    <b className="text-slate-900">{p.variants?.length || 0}</b>{" "}
                    variant{(p.variants?.length || 0) !== 1 ? "s" : ""}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span>
                    Stock:{" "}
                    <b
                      className={
                        totalStock > 0 ? "text-emerald-700" : "text-red-600"
                      }
                    >
                      {totalStock}
                    </b>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(p)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet/Desktop Table */}
        <div className="hidden md:block overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wide">
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Variants</th>
                <th className="px-5 py-3.5">Total stock</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {products.map((p) => {
                const totalStock = (p.variants || []).reduce(
                  (sum, v) => sum + v.stock,
                  0
                );
                return (
                  <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {p.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {p.category}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 font-medium">
                      {p.variants?.length || 0}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          totalStock > 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {totalStock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(p)}
                          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
                          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
