import { createContext, useContext, useEffect, useState } from 'react';
import { fetchProducts, Product } from '@/api/products';
import { addToCartApi, checkoutApi, fetchCartItems, removeFromCartApi } from '@/api/cart';

// Stable session cart ID — regenerated on each app launch
const CART_ID = generateUuid();

function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

type CartItem = Product & { quantity: number };

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeOne: (id: string) => void;
  deleteItem: (id: string) => void;
  checkout: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  error: string | null;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([fetchCartItems(), fetchProducts()])
      .then(([cartItems, products]) => {
        if (!active) return;
        const merged = cartItems.flatMap((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          if (!product) return [];
          return [{ ...product, quantity: ci.quantity }];
        });
        setItems(merged);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load cart');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addToCart = (product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    addToCartApi( CART_ID, product.id, 1).catch(console.error);
  };

  const removeOne = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      if (item.quantity <= 1) {
        removeFromCartApi(CART_ID, id).catch(console.error);
        return prev.filter((i) => i.id !== id);
      }
      return prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i));
    });
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    removeFromCartApi(CART_ID, id).catch(console.error);
  };

  const checkout = async () => {
    await checkoutApi(CART_ID);
    setItems([]);
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeOne, deleteItem, checkout, totalItems, totalPrice, loading, error }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
