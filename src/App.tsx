/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CartProvider } from './context/CartContext';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ShopIndex = lazy(() => import('./pages/ShopIndex'));
const Heritage = lazy(() => import('./pages/Heritage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Admin = lazy(() => import('./pages/Admin'));
const Search = lazy(() => import('./pages/Search'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));

export default function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen bg-black text-white selection:bg-stone-700">
          <Navbar />
          <main>
            <Suspense fallback={<div className="h-screen flex items-center justify-center font-serif italic text-2xl">Elevating...</div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<ShopIndex />} />
                <Route path="/heritage" element={<Heritage />} />
                <Route path="/shop/:category" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/admin/*" element={<Admin />} />
                <Route path="/search" element={<Search />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}

