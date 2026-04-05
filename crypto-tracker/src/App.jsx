import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { FavProvider } from './context/FavContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CoinPage from './pages/CoinPage';
import FavoritesPage from './pages/FavoritesPage';

export default function App() {
  return (
    <BrowserRouter>
      <FavProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/coin/:id" element={<CoinPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
        </Routes>
      </FavProvider>
    </BrowserRouter>
  );
}
