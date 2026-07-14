import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [restaurantId, setRestaurantId] = useState(() => {
    return localStorage.getItem('cartRestaurantId') || null;
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
    if (restaurantId) {
      localStorage.setItem('cartRestaurantId', restaurantId);
    } else {
      localStorage.removeItem('cartRestaurantId');
    }
  }, [cartItems, restaurantId]);

  const addItem = (item, currentRestaurantId) => {
    if (restaurantId && restaurantId !== currentRestaurantId) {
      if (window.confirm("Adding an item from a different restaurant will clear your cart. Do you want to continue?")) {
        clearCart();
        setRestaurantId(currentRestaurantId);
        setCartItems([{ ...item, quantity: 1 }]);
      }
      return;
    }
    
    if (!restaurantId) {
      setRestaurantId(currentRestaurantId);
    }

    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (id) => {
    setCartItems(prev => {
      const updated = prev.filter(i => i.id !== id);
      if (updated.length === 0) setRestaurantId(null);
      return updated;
    });
  };

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      removeItem(id);
      return;
    }
    setCartItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  };

  const clearCart = () => {
    setCartItems([]);
    setRestaurantId(null);
  };

  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cartItems, restaurantId, addItem, removeItem, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};
