
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { CartItem, Product, User, UserRole, Order, OrderStatus, AuditLog, FarmerType, Address } from '../types';
import { 
  getProducts, addOrder as addOrderMock, getOrdersByCustomerId, getProductsByFarmerId, getOrdersByFarmerId, addProduct, updateProduct, deleteProduct
} from '../data';

type NotificationType = {
  message: string;
  type: 'success' | 'error';
};

// --- Currency Definitions ---
export const currencies: { [key: string]: { name: string; symbol: string; } } = {
    USD: { name: 'United States Dollar', symbol: '$' },
    EUR: { name: 'Euro', symbol: '€' },
    INR: { name: 'Indian Rupee', symbol: '₹' },
    GBP: { name: 'British Pound', symbol: '£' },
};

const exchangeRates: { [key: string]: number } = {
    USD: 1,
    EUR: 0.93,
    INR: 83.50,
    GBP: 0.79,
};


interface AppContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  buyNow: (product: Product, quantity: number) => void;
  cartCount: number;
  cartTotal: number;
  notification: NotificationType | null;
  showNotification: (message: string, type: 'success' | 'error') => void;
  products: Product[];
  // Currency
  currency: string;
  setCurrency: (currency: string) => void;
  formatPrice: (price: number) => string;
  // User Auth & Management
  user: User | null;
  login: (email: string, password: string, rememberMe: boolean) => void;
  logout: () => void;
  signup: (userData: Omit<User, 'id' | 'isActive'>) => User | undefined;
  forgotPassword: (email: string) => void;
  updateUserProfile: (userData: User) => void;
  // Orders
  placeOrder: (shippingAddress: Address, paymentMethod: string) => boolean;
  customerOrders: Order[];
  // Farmer Dashboard
  farmerProducts: Product[];
  farmerOrders: Order[];
  farmerAddProduct: (productData: Omit<Product, 'id' | 'farmerId'>) => void;
  farmerUpdateProduct: (productData: Product) => void;
  farmerDeleteProduct: (productId: string) => void;
  // Admin
  allUsers: User[];
  fetchAllUsers: () => void;
  adminUpdateUserStatus: (userId: string, newStatus: boolean) => void;
  adminAddProduct: (productData: Omit<Product, 'id'>) => void;
  adminUpdateProduct: (productData: Product) => void;
  adminDeleteProduct: (productId: string) => void;
  auditLogs: AuditLog[];
  getAuditLogs: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [notification, setNotification] = useState<NotificationType | null>(null);
  const [currency, setCurrencyState] = useState(localStorage.getItem('currency') || 'USD');
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([
    { id: 'u1', fullName: 'John Doe', email: 'buyer@example.com', password: 'password123', mobile: '1234567890', role: UserRole.Buyer, isActive: true, deliveryAddress: { fullName: 'John Doe', phone: '1234567890', street: '123 Main St', city: 'Anytown', state: 'California', country: 'USA', pincode: '12345' }, walletBalance: 100 },
    { id: 'u2', fullName: 'Jane Farmer', email: 'farmer@example.com', password: 'password123', mobile: '0987654321', role: UserRole.Farmer, isActive: true, farmLocation: 'Green Valley', farmerType: FarmerType.Vegetables, paymentDetails: { upiId: 'jane@farm' } },
    { id: 'u3', fullName: 'Market Owner', email: 'owner@example.com', password: 'password123', mobile: '5555555555', role: UserRole.Buyer, isActive: true, isOwner: true, deliveryAddress: { fullName: 'Market Owner', phone: '5555555555', street: '1 Market Rd', city: 'Big City', state: 'New York', country: 'USA', pincode: '54321' } },
  ]);
  const [user, setUser] = useState<User | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [farmerProducts, setFarmerProducts] = useState<Product[]>([]);
  const [farmerOrders, setFarmerOrders] = useState<Order[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);


  useEffect(() => {
    // Initial data load
    setProducts(getProducts());
    setAllUsers(users); // Initially set all users for admin view
  }, [users]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
  };
  
  const setCurrency = (curr: string) => {
    if (currencies[curr]) {
        localStorage.setItem('currency', curr);
        setCurrencyState(curr);
    }
  };

  const formatPrice = (price: number) => {
    const rate = exchangeRates[currency] || 1;
    const symbol = currencies[currency]?.symbol || '$';
    const convertedPrice = price * rate;
    return `${symbol}${convertedPrice.toFixed(2)}`;
  };


  const addToCart = (product: Product, quantity: number) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
    showNotification(`${product.name} added to cart`, 'success');
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => setCart([]);
  
  const buyNow = (product: Product, quantity: number) => {
    setCart([{ product, quantity }]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const addAuditLog = (action: string, details: string) => {
    const log: AuditLog = {
      id: `log${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user?.id || 'system',
      userName: user?.fullName || 'System',
      action,
      details,
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  const fetchCustomerOrders = (customerId: string) => {
    setCustomerOrders(getOrdersByCustomerId(customerId));
  };
  
  const fetchFarmerData = (farmerId: string) => {
    setFarmerProducts(getProductsByFarmerId(farmerId));
    setFarmerOrders(getOrdersByFarmerId(farmerId));
  };

  const login = (email: string, password: string, rememberMe: boolean) => {
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (foundUser) {
        if (!foundUser.isActive) {
            showNotification('Your account has been blocked.', 'error');
            return;
        }
        setUser(foundUser);
        showNotification(`Welcome back, ${foundUser.fullName}!`, 'success');
        addAuditLog('User Login', `User ${foundUser.fullName} logged in.`);
        
        // Fetch role-specific data
        if (foundUser.role === UserRole.Buyer) {
            fetchCustomerOrders(foundUser.id);
        } else if (foundUser.role === UserRole.Farmer) {
            fetchFarmerData(foundUser.id);
        }

        if (rememberMe) {
            localStorage.setItem('rememberedUser', email);
        } else {
            localStorage.removeItem('rememberedUser');
        }
    } else {
        showNotification('Invalid email or password.', 'error');
    }
  };

  const logout = () => {
    addAuditLog('User Logout', `User ${user?.fullName} logged out.`);
    setUser(null);
    setCustomerOrders([]);
    setFarmerProducts([]);
    setFarmerOrders([]);
    showNotification('You have been logged out.', 'success');
  };

  const signup = (userData: Omit<User, 'id' | 'isActive'>): User | undefined => {
    if (users.some(u => u.email === userData.email)) {
        showNotification('An account with this email already exists.', 'error');
        return undefined;
    }
    const newUser: User = {
        ...userData,
        id: `u${Date.now()}`,
        isActive: true,
        walletBalance: 0,
    };
    // Update the global list of users
    setUsers(prev => [...prev, newUser]);
    setAllUsers(prev => [...prev, newUser]);
    
    // Directly set the logged-in user and trigger role-specific data fetching
    setUser(newUser); 
    addAuditLog('User Signup', `New user ${newUser.fullName} registered as a ${newUser.role}.`);

    // Trigger fetching of role-specific data immediately
    if (newUser.role === UserRole.Buyer) {
        fetchCustomerOrders(newUser.id);
    } else if (newUser.role === UserRole.Farmer) {
        fetchFarmerData(newUser.id);
    }
    
    showNotification(`Welcome, ${newUser.fullName}!`, 'success');
    
    return newUser;
  };

  const forgotPassword = (email: string) => {
    const foundUser = users.find(u => u.email === email);
    if (foundUser) {
        showNotification(`Password reset instructions sent to ${email}. (This is a demo)`, 'success');
    } else {
        showNotification(`No account found for ${email}.`, 'error');
    }
  };

  const updateUserProfile = (userData: User) => {
    if (!user || user.id !== userData.id) return;
    setUser(userData);
    setUsers(prev => prev.map(u => u.id === userData.id ? userData : u));
    showNotification('Profile updated successfully.', 'success');
    addAuditLog('Profile Update', `User ${userData.fullName} updated their profile.`);
  };

  const placeOrder = (shippingAddress: Address, paymentMethod: string): boolean => {
    if (!user || cart.length === 0) {
      showNotification('Cannot place order. Your cart is empty or you are not logged in.', 'error');
      return false;
    }
    const newOrder = addOrderMock({
      customerId: user.id,
      farmerId: cart[0].product.farmerId, // Simplified: assumes all from one farmer
      items: cart,
      total: cartTotal + 5.00, // including shipping
      date: new Date().toISOString(),
      status: OrderStatus.Confirmed,
      shippingAddress,
      paymentMethod,
    });
    
    if (paymentMethod === 'wallet' && user.walletBalance !== undefined) {
        const updatedUser = { ...user, walletBalance: user.walletBalance - newOrder.total };
        setUser(updatedUser);
        setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    }
    
    addAuditLog('Order Placed', `User ${user.fullName} placed order #${newOrder.id.substring(0, 6)}.`);
    clearCart();
    fetchCustomerOrders(user.id); // Refresh orders
    showNotification('Order placed successfully!', 'success');
    return true;
  };

  const fetchAllUsers = () => {
    setAllUsers(users);
  };

  const getAuditLogs = () => {
    // In a real app, this would fetch. Here, logs are just in state.
  };
  
  // --- Farmer Product Management ---
  const farmerAddProduct = (productData: Omit<Product, 'id' | 'farmerId'>) => {
    if (!user || user.role !== UserRole.Farmer) return;
    const newProduct = addProduct({ ...productData, farmerId: user.id });
    setFarmerProducts(prev => [newProduct, ...prev]);
    setProducts(getProducts()); // Refresh global products list
    addAuditLog('Product Added', `Farmer ${user.fullName} added product: ${newProduct.name}.`);
    showNotification('Product added successfully.', 'success');
  };
  
  const farmerUpdateProduct = (productData: Product) => {
    if (!user || user.role !== UserRole.Farmer || productData.farmerId !== user.id) return;
    const updated = updateProduct(productData);
    if (updated) {
        setFarmerProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
        setProducts(getProducts());
        addAuditLog('Product Updated', `Farmer ${user.fullName} updated product: ${updated.name}.`);
        showNotification('Product updated successfully.', 'success');
    }
  };

  const farmerDeleteProduct = (productId: string) => {
    if (!user || user.role !== UserRole.Farmer) return;
    const productToDelete = farmerProducts.find(p => p.id === productId);
    if (!productToDelete) return; // Farmer trying to delete product not their own

    const success = deleteProduct(productId);
    if (success) {
        setFarmerProducts(prev => prev.filter(p => p.id !== productId));
        setProducts(getProducts());
        addAuditLog('Product Deleted', `Farmer ${user.fullName} deleted product: ${productToDelete.name}.`);
        showNotification('Product deleted successfully.', 'success');
    }
  };


  // --- Admin Functions ---
  const adminUpdateUserStatus = (userId: string, newStatus: boolean) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (userToUpdate) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: newStatus } : u));
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: newStatus } : u));
        addAuditLog('User Status Change', `Admin changed status for ${userToUpdate.fullName} to ${newStatus ? 'Active' : 'Blocked'}.`);
        showNotification('User status updated.', 'success');
    }
  };

  const adminAddProduct = (productData: Omit<Product, 'id'>) => {
    const newProduct = addProduct(productData);
    setProducts(getProducts());
    addAuditLog('Product Added', `Admin added product: ${newProduct.name}.`);
    showNotification('Product added successfully.', 'success');
  };

  const adminUpdateProduct = (productData: Product) => {
    updateProduct(productData);
    setProducts(getProducts());
    addAuditLog('Product Updated', `Admin updated product: ${productData.name}.`);
    showNotification('Product updated successfully.', 'success');
  };

  const adminDeleteProduct = (productId: string) => {
    const productName = products.find(p => p.id === productId)?.name;
    deleteProduct(productId);
    setProducts(getProducts());
    addAuditLog('Product Deleted', `Admin deleted product: ${productName} (ID: ${productId}).`);
    showNotification('Product deleted successfully.', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        cart, addToCart, removeFromCart, updateQuantity, clearCart, buyNow, cartCount, cartTotal,
        notification, showNotification,
        products,
        currency, setCurrency, formatPrice,
        user, login, logout, signup, forgotPassword, updateUserProfile,
        placeOrder, customerOrders,
        farmerProducts, farmerOrders, farmerAddProduct, farmerUpdateProduct, farmerDeleteProduct,
        allUsers, fetchAllUsers, adminUpdateUserStatus, adminAddProduct, adminUpdateProduct, adminDeleteProduct,
        auditLogs, getAuditLogs
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
