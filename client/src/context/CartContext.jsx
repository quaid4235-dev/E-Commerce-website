import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToCartApi,
  clearCartApi,
  getCartApi,
  removeFromCartApi,
  updateCartItemApi,
} from '../api/cartApi';
import { useAuth } from '../hooks/useAuth';

export const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  shippingFee: 0,
  discount: 0,
  totalAmount: 0,
  freeShippingThreshold: 5000,
  hasUnavailableItems: false,
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }

    setCartLoading(true);
    try {
      const res = await getCartApi();
      setCart(res.data.cart);
      return res.data.cart;
    } catch {
      return cart;
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCart(EMPTY_CART);
    }
  }, [isAuthenticated, authLoading, refreshCart]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    const res = await addToCartApi(productId, quantity);
    setCart(res.data.cart);
    return res;
  }, []);

  const updateItemQuantity = useCallback(async (productId, quantity) => {
    const res = await updateCartItemApi(productId, quantity);
    setCart(res.data.cart);
    return res;
  }, []);

  const removeItem = useCallback(async (productId) => {
    const res = await removeFromCartApi(productId);
    setCart(res.data.cart);
    return res;
  }, []);

  const clearCart = useCallback(async () => {
    const res = await clearCartApi();
    setCart(res.data.cart);
    return res;
  }, []);

  const resetLocalCart = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);

  const value = useMemo(
    () => ({
      cart,
      items: cart.items || [],
      itemCount: cart.itemCount || 0,
      cartLoading,
      refreshCart,
      addItem,
      updateItemQuantity,
      removeItem,
      clearCart,
      resetLocalCart,
    }),
    [
      cart,
      cartLoading,
      refreshCart,
      addItem,
      updateItemQuantity,
      removeItem,
      clearCart,
      resetLocalCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
