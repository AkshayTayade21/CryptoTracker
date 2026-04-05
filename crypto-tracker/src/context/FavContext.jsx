import React, { createContext, useContext, useState, useEffect } from 'react';

const FavContext = createContext(null);

export const FavProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('favoriteCoins')) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('favoriteCoins', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFav = (coinId) => {
    setFavorites(prev =>
      prev.includes(coinId) ? prev.filter(id => id !== coinId) : [...prev, coinId]
    );
  };

  const isFav = (coinId) => favorites.includes(coinId);

  return (
    <FavContext.Provider value={{ favorites, toggleFav, isFav }}>
      {children}
    </FavContext.Provider>
  );
};

export const useFav = () => useContext(FavContext);
