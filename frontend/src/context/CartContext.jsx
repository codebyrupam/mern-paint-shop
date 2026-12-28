import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

// One cart line = one product + one color + one size
const makeKey = (productId, color, size) => `${productId}|${color}|${size}`;

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      // "cart_v2" because the cart item format changed (variants were added)
      return JSON.parse(localStorage.getItem("cart_v2")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart_v2", JSON.stringify(cart));
  }, [cart]);

  // lines = [{ variant, qty }, ...]
  // Adds several colors/sizes of the same product in a single call
  const addToCart = (product, lines) => {
    setCart((prev) => {
      const next = [...prev];

      lines.forEach(({ variant, qty }) => {
        const key = makeKey(product._id, variant.color, variant.size);
        const index = next.findIndex((i) => i.key === key);

        if (index >= 0) {
          // Already in the cart: increase quantity, never above stock
          const item = next[index];
          next[index] = {
            ...item,
            price: variant.price,
            stock: variant.stock,
            qty: Math.min(item.qty + qty, variant.stock),
          };
        } else {
          next.push({
            key,
            productId: product._id,
            name: product.name,
            image: product.images?.[0] || product.image || "",
            color: variant.color,
            size: variant.size,
            price: variant.price,
            stock: variant.stock,
            qty: Math.min(qty, variant.stock),
          });
        }
      });

      return next;
    });
  };

  const updateQty = (key, qty) => {
    setCart((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i
      )
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setCart([]);

  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQty, removeFromCart, clearCart, totalPrice, totalItems }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);