"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { IProduct } from "@/types/types";

export type CartItem = {
  product: IProduct;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (product: IProduct, quantity: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "shoppingCart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      try {
        return JSON.parse(savedCart) as CartItem[];
      } catch {
        localStorage.removeItem(CART_STORAGE_KEY);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product: IProduct, quantity: number) => {
    if (quantity < 1) return;

    setItems((currentItems) => {
      const existing = currentItems.find(
        (item) => item.product.product_id === product.product_id,
      );

      if (existing) {
        return currentItems.map((item) =>
          item.product.product_id === product.product_id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + quantity,
                  product.stock_quantity,
                ),
              }
            : item,
        );
      }

      return [
        ...currentItems,
        {
          product,
          quantity: Math.min(quantity, product.stock_quantity),
        },
      ];
    });
  };

  const setQuantity = (productId: number, quantity: number) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.product.product_id === productId
            ? {
                ...item,
                quantity: Math.min(
                  Math.max(quantity, 1),
                  item.product.stock_quantity,
                ),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (productId: number) => {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.product_id !== productId,
      ),
    );
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider
      value={{ items, addItem, setQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
