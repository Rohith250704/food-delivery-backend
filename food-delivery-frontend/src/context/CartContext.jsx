import { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);

  const addToCart = (menuItem, restaurantIdParam) => {
    // If switching restaurants, clear the cart first
    if (restaurantId && restaurantId !== restaurantIdParam) {
      setCartItems([{ menuItem, quantity: 1 }]);
      setRestaurantId(restaurantIdParam);
      return;
    }

    setRestaurantId(restaurantIdParam);

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.menuItem._id === menuItem._id);

      if (existingItem) {
        return prevItems.map((item) =>
          item.menuItem._id === menuItem._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevItems, { menuItem, quantity: 1 }];
    });
  };

  const removeFromCart = (menuItemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.menuItem._id !== menuItemId));
  };

  const updateQuantity = (menuItemId, quantity) => {
    if (quantity < 1) return;
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.menuItem._id === menuItemId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setRestaurantId(null);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        restaurantId,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);