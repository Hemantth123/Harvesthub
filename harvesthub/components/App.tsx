
import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { LanguageProvider } from '../context/LanguageContext';
import Header from './Header';
import HomePage from '../pages/HomePage';
import ProductsPage from '../pages/ProductsPage';
import ProductDetailPage from '../pages/ProductDetailPage';
import CartPage from '../pages/CartPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import Notification from './Notification';
import FindFarmsPage from '../pages/FindFarmsPage';
import AuthPage from '../pages/AuthPage';
import DashboardPage from '../pages/DashboardPage';
import AdminPage from '../pages/AdminPage';
import FarmerRegistrationPage from '../pages/FarmerRegistrationPage';
import CheckoutPage from '../pages/CheckoutPage';

const App: React.FC = () => {
  return (
    <AppProvider>
      <LanguageProvider>
        <HashRouter>
          <MainContent />
        </HashRouter>
      </LanguageProvider>
    </AppProvider>
  );
};

const MainContent: React.FC = () => {
  const location = useLocation();
  // These pages have their own full-screen layouts and do not need the main header.
  const isFullScreenPage = ['/auth', '/dashboard', '/admin', '/farmer-register'].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen font-sans text-gray-800">
      <Notification />
      {!isFullScreenPage && <Header />}
      <main className="flex-grow">
       <div className={isFullScreenPage ? '' : 'max-w-screen-xl mx-auto bg-gray-50'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ProductsPage />} />
          <Route path="/products/:productId" element={<ProductDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/find-farms" element={<FindFarmsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/farmer-register" element={<FarmerRegistrationPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Routes>
        </div>
      </main>
    </div>
  );
};

export default App;