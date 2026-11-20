// 쇼핑 로컬 상태 — 장바구니·관심 상품.
// ⚠️ 서버가 없어 앱을 재시작하면 사라지는 메모리 상태다 (디자인 목업과 동일한 수준).

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { productById, SHIPPING_FEE } from '@/shop/catalog';

export interface CartItem {
  productId: string;
  qty: number;
}

interface ShopState {
  cart: CartItem[];
  cartCount: number;
  itemsTotal: number;
  shippingFee: number;
  grandTotal: number;
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  removeFromWishlist: (productId: string) => void;
}

const ShopContext = createContext<ShopState | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  // 디자인 WISHLIST 화면의 예시 3개
  const [wishlist, setWishlist] = useState<string[]>(['black-dark-silver', 'christmas', 'set-all-colors']);

  const addToCart = useCallback((productId: string, qty: number = 1) => {
    setCart((prev) => {
      const found = prev.find((item) => item.productId === productId);
      if (found) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, qty: Math.min(item.qty + qty, 99) } : item,
        );
      }
      return [...prev, { productId, qty: Math.max(1, Math.min(qty, 99)) }];
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((item) => item.productId !== productId)
        : prev.map((item) => (item.productId === productId ? { ...item, qty: Math.min(qty, 99) } : item)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
  }, []);

  const value = useMemo<ShopState>(() => {
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const itemsTotal = cart.reduce((sum, item) => sum + productById(item.productId).salePrice * item.qty, 0);
    const shippingFee = cart.length === 0 ? 0 : SHIPPING_FEE;
    return {
      cart,
      cartCount,
      itemsTotal,
      shippingFee,
      grandTotal: itemsTotal + shippingFee,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      wishlist,
      removeFromWishlist,
    };
  }, [cart, wishlist, addToCart, setQty, removeFromCart, clearCart, removeFromWishlist]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopState {
  const value = useContext(ShopContext);
  if (!value) throw new Error('useShop must be used within ShopProvider');
  return value;
}
