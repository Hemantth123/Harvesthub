

import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { UserRole, OrderStatus, User, Order, Product, AuditLog as AuditLogType } from '../types';
import { categories } from '../data';
import { HomeIcon, LogOutIcon, PackageIcon, ClipboardListIcon, UserCircleIcon, UserGroupIcon, ChartBarIcon, HistoryIcon, PencilIcon, TrashIcon, DownloadIcon, SparklesIcon } from '../components/icons';
import Modal from '../components/Modal';
import FormInput from '../components/FormInput'; // Centralized FormInput
import { generateProductImage } from '../services/geminiService';

// Helper component for Sidebar Buttons
const SidebarButton = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
    <button onClick={onClick} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-base font-medium ${active ? 'bg-primary text-white shadow' : 'hover:bg-gray-200'}`}>
        {icon}
        <span>{label}</span>
    </button>
);

// This component acts as a router for the admin page.
// It enforces authentication and renders the correct view based on the user's owner status.
const AdminPage: React.FC = () => {
  const { user } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth', { state: { from: '/admin' }});
    }
  }, [user, navigate]);

  if (!user) {
    return null; // or a loading spinner
  }
  
  if (user.isOwner) {
    return <OwnerAdminDashboard />;
  } else {
    return <ReadOnlyDashboard />;
  }
};

// Component for non-owner users
const ReadOnlyDashboard = () => {
    const { user, logout } = useAppContext();
    const { t } = useLanguage();

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <aside className="w-64 bg-white text-gray-800 flex flex-col shadow-lg">
                <div className="p-6 flex items-center justify-center border-b h-20">
                    <Link to="/" className="text-2xl font-bold tracking-tight hover:text-primary transition-colors">
                        <span className="text-gray-800">Harvest</span><span className="text-primary">Hub</span>
                    </Link>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-2">
                    <Link to="/dashboard" className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-base font-medium hover:bg-gray-200">
                        <ClipboardListIcon className="w-6 h-6" />
                        <span>{t('dashboard.myOrders')}</span>
                    </Link>
                </nav>
                <div className="px-4 py-4 border-t space-y-2">
                    <button onClick={logout} className="w-full flex items-center space-x-3 px-4 py-2 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        <LogOutIcon className="w-6 h-6" />
                        <span>{t('header.logout')}</span>
                    </button>
                </div> 
            </aside>
            <div className="flex-1 flex flex-col">
                <header className="bg-white shadow-sm h-20 flex items-center justify-between px-8 border-b">
                    <h1 className="text-2xl font-bold text-gray-800">{t('admin.readOnlyView')}</h1>
                    <div className="text-right">
                        <p className="font-semibold">{user?.fullName}</p>
                        <p className="text-sm text-gray-500">{user?.role}</p>
                    </div>
                </header>
                <main className="flex-1 p-8 overflow-y-auto">
                    <div className="bg-white p-6 rounded-lg shadow-md text-center">
                        <h2 className="text-2xl font-semibold">{t('admin.accessDenied')}</h2>
                        <p className="mt-2 text-gray-600">
                            {t('admin.accessDeniedInfo')}
                        </p>
                        <Link to="/" className="mt-4 inline-block bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-dark">
                            {t('admin.goToHomepage')}
                        </Link>
                    </div>
                </main>
            </div>
        </div>
    );
};

// ==================================
//      OWNER ADMIN DASHBOARD
// ==================================
const OwnerAdminDashboard = () => {
    const { user, logout } = useAppContext();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('users');

    const renderContent = () => {
        switch (activeTab) {
            case 'products': return <ProductManagement />;
            case 'audit': return <AuditLog />;
            case 'users':
            default:
                return <UserManagement />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            <aside className="w-64 bg-white text-gray-800 flex flex-col shadow-lg">
                <div className="p-6 flex items-center justify-center border-b h-20">
                    <Link to="/" className="text-2xl font-bold tracking-tight hover:text-primary transition-colors">
                        <span className="text-gray-800">Harvest</span><span className="text-primary">Hub</span>
                    </Link>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-2">
                    <SidebarButton icon={<UserGroupIcon className="w-6 h-6" />} label={t('admin.users')} active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
                    <SidebarButton icon={<PackageIcon className="w-6 h-6" />} label={t('admin.products')} active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
                    <SidebarButton icon={<HistoryIcon className="w-6 h-6" />} label={t('admin.auditLog')} active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} />
                </nav>
                 <div className="px-4 py-4 border-t space-y-2">
                    <button onClick={logout} className="w-full flex items-center space-x-3 px-4 py-2 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        <LogOutIcon className="w-6 h-6" />
                        <span>{t('header.logout')}</span>
                    </button>
                </div> 
            </aside>
            <div className="flex-1 flex flex-col">
                <header className="bg-white shadow-sm h-20 flex items-center justify-between px-8 border-b">
                     <h1 className="text-2xl font-bold text-gray-800">{t('admin.ownerDashboardTitle')}</h1>
                     <div className="text-right">
                        <p className="font-semibold">{user?.fullName}</p>
                        <p className="text-sm text-gray-500">{t('admin.marketplaceOwner')}</p>
                    </div>
                </header>
                <main className="flex-1 p-8 overflow-y-auto">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};


// --- User Management Component ---
const UserManagement = () => {
    const { allUsers, fetchAllUsers, adminUpdateUserStatus } = useAppContext();
    const { t } = useLanguage();
    useEffect(() => { fetchAllUsers() }, [fetchAllUsers]);

    const handleToggleStatus = (userId: string, currentStatus: boolean) => {
        adminUpdateUserStatus(userId, !currentStatus);
    }
    
    // Simple CSV export
    const handleExport = () => {
        const headers = `${t('admin.userId')},${t('admin.fullName')},${t('admin.email')},${t('admin.role')},${t('admin.status')}\n`;
        const csv = allUsers.map(u => `${u.id},"${u.fullName}","${u.email}",${u.role},${u.isActive}`).join("\n");
        const blob = new Blob([headers + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.setAttribute("download", "users.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-2xl font-semibold">{t('admin.userManagement')}</h2>
                 <button onClick={handleExport} className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
                    <DownloadIcon className="w-5 h-5" />
                    <span>{t('admin.exportCsv')}</span>
                 </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b bg-gray-50 text-sm text-gray-600 uppercase">
                            <th className="p-3">{t('admin.name')}</th><th className="p-3">{t('admin.email')}</th><th className="p-3">{t('admin.role')}</th><th className="p-3">{t('admin.status')}</th><th className="p-3">{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {allUsers.map(user => (
                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{user.fullName}{user.isOwner && <span className="text-xs text-secondary ml-2">({t('admin.owner')})</span>}</td>
                                <td className="p-3">{user.email}</td>
                                <td className="p-3">{user.role}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs rounded-full ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {user.isActive ? t('admin.active') : t('admin.blocked')}
                                    </span >
                                </td>
                                <td className="p-3">
                                    <button onClick={() => handleToggleStatus(user.id, user.isActive)} className={`text-sm font-medium ${user.isActive ? 'text-red-600' : 'text-green-600'}`} disabled={user.isOwner}>
                                        {user.isActive ? t('admin.block') : t('admin.activate')}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// --- Product Management Component ---
const ProductManagement = () => {
    const { products, adminAddProduct, adminUpdateProduct, adminDeleteProduct, formatPrice, showNotification } = useAppContext();
    const { t } = useLanguage();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const handleAddClick = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };
    
    const handleEditClick = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleDeleteClick = (productId: string) => {
        if (window.confirm(t('admin.confirmDeleteProduct'))) {
            adminDeleteProduct(productId);
        }
    };
    
    const handleSave = (productData: Product | Omit<Product, 'id'>) => {
        if ('id' in productData) {
            adminUpdateProduct(productData);
        } else {
            adminAddProduct(productData);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            {isModalOpen && (
                <Modal title={editingProduct ? t('admin.editProduct') : t('admin.addNewProduct')} onClose={() => setIsModalOpen(false)}>
                    <ProductForm product={editingProduct} onSave={handleSave} onCancel={() => setIsModalOpen(false)} showNotification={showNotification} t={t} />
                </Modal>
            )}
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-2xl font-semibold">{t('admin.productManagement')}</h2>
                 <button onClick={handleAddClick} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">{t('admin.addProduct')}</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                     <thead>
                        <tr className="border-b bg-gray-50 text-sm text-gray-600 uppercase">
                            <th className="p-3">{t('admin.product')}</th><th className="p-3">{t('admin.category')}</th><th className="p-3">{t('admin.price')}</th><th className="p-3">{t('admin.stock')}</th><th className="p-3">{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 flex items-center space-x-3">
                                    <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-cover rounded-md" />
                                    <span>{p.name}</span>
                                </td>
                                <td className="p-3">{p.category}</td>
                                <td className="p-3">{formatPrice(p.price)}</td>
                                <td className="p-3">{p.stock}</td>
                                <td className="p-3 space-x-2">
                                     <button onClick={() => handleEditClick(p)} className="p-1 text-blue-600 hover:text-blue-800"><PencilIcon className="w-5 h-5"/></button>
                                     <button onClick={() => handleDeleteClick(p.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon className="w-5 h-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Product Add/Edit Form
const ProductForm = ({ product, onSave, onCancel, showNotification, t }: { product: Product | null, onSave: (p: Product | Omit<Product, 'id'>) => void, onCancel: () => void, showNotification: (msg: string, type: 'success' | 'error') => void, t: (key: string) => string }) => {
    const [formData, setFormData] = useState<Omit<Product, 'id'>>({
        name: product?.name || '',
        price: product?.price || 0,
        description: product?.description || '',
        imageUrl: product?.imageUrl || '',
        category: product?.category || categories[0].name,
        unit: product?.unit || 'lb',
        stock: product?.stock || 0,
        farmerId: product?.farmerId || 'u2', // Default farmer for now, can be changed to a selector if needed.
        isEnabled: product?.isEnabled ?? true,
    });
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const val = isCheckbox ? (e.target as HTMLInputElement).checked : (['price', 'stock'].includes(name) ? parseFloat(value) || 0 : value);
        setFormData(prev => ({ ...prev, [name]: val }));
    };
    
    const handleGenerateImage = async () => {
        if (!formData.name) {
            showNotification(t('common.enterProductNameForImage'), 'error');
            return;
        }
        setIsGeneratingImage(true);
        try {
            const imageUrl = await generateProductImage(formData.name);
            setFormData(prev => ({ ...prev, imageUrl }));
            showNotification(t('common.imageGeneratedSuccess'), 'success');
        } catch (error) {
            console.error(error);
            showNotification(t('common.failedToGenerateImage'), 'error');
        } finally {
            setIsGeneratingImage(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (product) {
            onSave({ ...product, ...formData });
        } else {
            onSave(formData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput name="name" label={t('admin.productName')} value={formData.name} onChange={handleChange} required />
                <FormInput name="price" type="number" label={t('admin.price')} value={formData.price} onChange={handleChange} required step="0.01" />
            </div>
            <FormInput name="description" label={t('admin.description')} value={formData.description} onChange={handleChange} as="textarea" />
                <div className="flex items-end gap-2">
                <FormInput name="imageUrl" label={t('admin.imageUrl')} value={formData.imageUrl} onChange={handleChange} className="flex-grow" />
                <button type="button" onClick={handleGenerateImage} disabled={isGeneratingImage || !formData.name} className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-400 flex items-center space-x-2 whitespace-nowrap">
                    <SparklesIcon className="w-5 h-5" />
                    <span>{isGeneratingImage ? t('common.generatingImage') : t('common.aiGenerateImage')}</span>
                </button>
                </div>
                {formData.imageUrl && <img src={formData.imageUrl} alt="preview" className="w-32 h-32 object-cover rounded-md mt-2"/>}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">{t('admin.category')}</label>
                    <select id="category" name="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                        {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
                    <FormInput name="stock" type="number" label={t('admin.stock')} value={formData.stock} onChange={handleChange} required />
                    <FormInput name="unit" label={t('admin.unit')} value={formData.unit} onChange={handleChange} required />
            </div>
                <div className="flex items-center">
                <input type="checkbox" id="isEnabled" name="isEnabled" checked={formData.isEnabled} onChange={handleChange} className="h-4 w-4 text-primary border-gray-300 rounded" />
                <label htmlFor="isEnabled" className="ml-2 block text-sm text-gray-900">{t('admin.productEnabled')}</label>
                </div>
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">{t('admin.cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">{t('admin.saveProduct')}</button>
            </div>
        </form>
    );
};

// Audit Log component
const AuditLog = () => {
    const { auditLogs, getAuditLogs } = useAppContext();
    const { t } = useLanguage();
    useEffect(() => { getAuditLogs() }, [getAuditLogs]);

    return (
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-4">{t('admin.systemAuditLog')}</h2>
                <div className="overflow-x-auto max-h-[60vh]">
                    <table className="w-full text-left">
                    <thead>
                        <tr className="border-b bg-gray-50 text-sm text-gray-600 uppercase sticky top-0">
                            <th className="p-3">{t('admin.timestamp')}</th>
                            <th className="p-3">{t('admin.user')}</th>
                            <th className="p-3">{t('admin.action')}</th>
                            <th className="p-3">{t('admin.details')}</th>
                        </tr>
                    </thead>
                        <tbody>
                        {auditLogs.map((log: AuditLogType) => (
                            <tr key={log.id} className="border-b hover:bg-gray-50 text-sm">
                                <td className="p-3 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                <td className="p-3">{log.userName} ({log.userId.substring(0,6)})</td>
                                <td className="p-3 font-semibold">{log.action}</td>
                                <td className="p-3">{log.details}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
    );
};

export default AdminPage;