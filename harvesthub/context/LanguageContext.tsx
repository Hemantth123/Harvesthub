

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

// Embed English translations as a reliable fallback
const enTranslations = {
  header: {
    home: "Home",
    about: "About",
    contact: "Contact",
    findFarms: "Find Farms",
    login: "Login",
    dashboard: "Dashboard",
    logout: "Logout",
    admin: "Admin"
  },
  home: {
    hero: {
      title: "Fresh Produce <br/> From Local Farmers",
      subtitle: "Your one-stop shop for fresh, locally sourced produce, delivered to your door.",
      shopNow: "Shop Now"
    },
    categories: {
      title: "Shop by Category",
    },
    featured: {
      title: "Featured Products",
    },
    grains: {
      title: "Our Grains Selection",
    },
  },
  auth: {
    welcome: "Welcome to HarvestHub",
    createAccount: "Create your Account",
    createBuyerAccount: "Create a Buyer Account",
    createFarmerAccount: "Create a Farmer Account",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    signup: "Sign up",
    signin: "Sign in",
    continueGuest: "Continue as Guest",
    forgotPasswordLink: "Forgot your password?",
    forgotPasswordTitle: "Reset Your Password",
    forgotPasswordSubtitle: "Enter your email address and we'll send you a link to reset your password.",
    sendResetLink: "Send Reset Link",
    backToLogin: "Back to Login",
    back: "Back",
    joinAs: "Join HarvestHub",
    selectRole: "First, let us know who you are.",
    deliveryAddress: "Delivery Address",
    street: "Street Address",
    city: "City",
    zip: "ZIP / Postal Code",
    role: {
        buyer: "I'm a Buyer",
        farmer: "I'm a Farmer",
        buyerDesc: "Browse and buy fresh produce directly from local farms.",
        farmerDesc: "Sell your produce, manage your inventory, and grow your business."
    },
    farmLocation: "Farm Location (Village/Taluk/District)",
    farmerType: "Type of Farmer"
  },
  dashboard: {
    welcome: "Welcome",
    overview: "Overview",
    analytics: "Analytics",
    products: "My Products",
    orders: "Orders",
    earnings: "Earnings",
    profile: "Profile",
    users: "User Management",
    aiInsights: "AI Insights",
    myOrders: "My Orders",
    profileSettings: "Profile Settings",
    exploreProducts: "Explore Products"
  },
  products: {
    allOurProducts: "All Our Products",
    explore: "Explore everything we have to offer, fresh from the farm.",
    ourSelection: "Our Fresh Selection",
    browse: "Browse our collection of farm-fresh products.",
  },
  about: {
    title: "About Us",
    subtitle: "Connecting you with the freshest produce from local farmers.",
  },
  contact: {
    title: "Contact Us",
    subtitle: "We'd love to hear from you! Reach out with any questions or feedback."
  },
  findFarms: {
    title: "Find Local Farms",
    subtitle: "See farms near your location on the map and get details powered by Gemini and Google Maps.",
    button: "Find Farms Near Me",
    gettingLocation: "Getting your location...",
    findingFarms: "Asking HarvestBot to find nearby farms...",
    locationError: "Could not get your location. Please enable location services in your browser settings.",
    apiError: "Sorry, couldn't find farms at the moment. Please try again later.",
    sources: "Information Sources (from Google Maps):",
  },
  common: {
    backToHome: "Back to Home"
  }
};

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState(localStorage.getItem('language') || 'en');
  const [translations, setTranslations] = useState<any>(enTranslations);

  useEffect(() => {
    const loadTranslations = async () => {
      if (language === 'en') {
        setTranslations(enTranslations);
        return;
      }
      try {
        const response = await fetch(`/locales/${language}.json`);
        if (!response.ok) throw new Error('Failed to load translations');
        const data = await response.json();
        setTranslations(data);
      } catch (error) {
        console.error(`Could not load translations for ${language}, falling back to English.`, error);
        setTranslations(enTranslations);
      }
    };

    loadTranslations();
  }, [language]);


  const setLanguage = (lang: string) => {
    localStorage.setItem('language', lang);
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations;
    for (const k of keys) {
      result = result?.[k];
    }
    
    if (typeof result === 'string') {
        return result;
    }

    // Fallback to English if translation key not found or is not a string
    let fallback: any = enTranslations;
    for (const k of keys) {
        fallback = fallback?.[k];
    }

    if (typeof fallback === 'string') {
        return fallback;
    }
    
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};