import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { SystemSettings } from '../types';
import { Save, Store, Globe, CreditCard, Truck, Bell, Search, Loader2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<SystemSettings>(Backend.getSettings());
    const [activeSection, setActiveSection] = useState<'general' | 'local' | 'payment' | 'shipping' | 'notif' | 'seo'>('general');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        // Simulate network delay
        setTimeout(() => {
            Backend.updateSettings(settings);
            setIsSaving(false);
            // alert('Configuration saved successfully!');
        }, 800);
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex justify-between items-center border-b border-gray-200 pb-4 sticky top-0 bg-[#f4f4f4] z-10 pt-2">
                <h2 className="text-3xl font-light text-[#333]">Admin Settings</h2>
                <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="bg-[#eb5202] text-white px-6 py-2 rounded-sm text-sm font-bold hover:bg-[#d44900] flex items-center gap-2 disabled:opacity-70 shadow-sm"
                >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 shrink-0 space-y-1">
                    <NavButton active={activeSection === 'general'} onClick={() => setActiveSection('general')} icon={Store} label="General Store" />
                    <NavButton active={activeSection === 'local'} onClick={() => setActiveSection('local')} icon={Globe} label="Localization" />
                    <NavButton active={activeSection === 'payment'} onClick={() => setActiveSection('payment')} icon={CreditCard} label="Payments" />
                    <NavButton active={activeSection === 'shipping'} onClick={() => setActiveSection('shipping')} icon={Truck} label="Shipping & Tax" />
                    <NavButton active={activeSection === 'notif'} onClick={() => setActiveSection('notif')} icon={Bell} label="Notifications" />
                    <NavButton active={activeSection === 'seo'} onClick={() => setActiveSection('seo')} icon={Search} label="SEO & Analytics" />
                </div>

                {/* Main Content Area */}
                <div className="flex-1 bg-white border border-gray-200 shadow-sm rounded-sm p-8 min-h-[500px]">
                    
                    {/* General Settings */}
                    {activeSection === 'general' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Store Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField label="Store Name" value={settings.storeName} onChange={v => setSettings({...settings, storeName: v})} />
                                <InputField label="Support Email" value={settings.storeEmail} onChange={v => setSettings({...settings, storeEmail: v})} />
                                <InputField label="Phone Number" value={settings.storePhone} onChange={v => setSettings({...settings, storePhone: v})} />
                                <InputField label="Logo URL" value={settings.storeLogo} onChange={v => setSettings({...settings, storeLogo: v})} placeholder="https://example.com/logo.png" />
                                
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Store Address</label>
                                    <textarea rows={3} className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" value={settings.storeAddress} onChange={e => setSettings({...settings, storeAddress: e.target.value})} />
                                </div>
                            </div>
                            
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 pt-4">Social Media Links</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField label="Facebook URL" value={settings.socialFacebook} onChange={v => setSettings({...settings, socialFacebook: v})} placeholder="https://facebook.com/..." />
                                <InputField label="Instagram URL" value={settings.socialInstagram} onChange={v => setSettings({...settings, socialInstagram: v})} placeholder="https://instagram.com/..." />
                                <InputField label="Twitter/X URL" value={settings.socialTwitter} onChange={v => setSettings({...settings, socialTwitter: v})} placeholder="https://twitter.com/..." />
                            </div>

                            <div className="p-4 bg-orange-50 border border-orange-100 rounded-sm mt-4 flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-orange-800 text-sm">Maintenance Mode</h4>
                                    <p className="text-xs text-orange-600">Disable customer access to the storefront.</p>
                                </div>
                                <Toggle label="" checked={settings.maintenanceMode} onChange={c => setSettings({...settings, maintenanceMode: c})} />
                            </div>
                        </div>
                    )}

                    {/* Localization */}
                    {activeSection === 'local' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Localization & Formats</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField label="Currency Code (ISO)" value={settings.currency} onChange={v => setSettings({...settings, currency: v})} />
                                <InputField label="Currency Symbol" value={settings.currencySymbol} onChange={v => setSettings({...settings, currencySymbol: v})} />
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Timezone</label>
                                    <select className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" value={settings.timezone} onChange={e => setSettings({...settings, timezone: e.target.value})}>
                                        <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>
                                        <option value="UTC">UTC</option>
                                        <option value="UTC-5">EST (UTC-5)</option>
                                        <option value="UTC-8">PST (UTC-8)</option>
                                        <option value="UTC+1">CET (UTC+1)</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4 md:col-span-2">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Weight Unit</label>
                                        <select className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" value={settings.weightUnit} onChange={e => setSettings({...settings, weightUnit: e.target.value as any})}>
                                            <option value="kg">Kilograms (kg)</option>
                                            <option value="lb">Pounds (lb)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Dimension Unit</label>
                                        <select className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" value={settings.dimensionUnit} onChange={e => setSettings({...settings, dimensionUnit: e.target.value as any})}>
                                            <option value="cm">Centimeters (cm)</option>
                                            <option value="in">Inches (in)</option>
                                        </select>
                                    </div>
                                </div>
                                <InputField label="Order ID Prefix" value={settings.orderIdPrefix} onChange={v => setSettings({...settings, orderIdPrefix: v})} />
                            </div>
                        </div>
                    )}

                    {/* Payments */}
                    {activeSection === 'payment' && (
                         <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Payment Gateways</h3>
                            <div className="space-y-6">
                                <div className="p-4 border border-gray-200 rounded-sm">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-bold text-gray-700">Stripe Integration</h4>
                                        <Toggle label="" checked={settings.enableStripe} onChange={c => setSettings({...settings, enableStripe: c})} />
                                    </div>
                                    {settings.enableStripe && (
                                        <div className="bg-gray-50 p-3 rounded-sm">
                                            <InputField label="Publishable Key" value={settings.stripePublishableKey} onChange={v => setSettings({...settings, stripePublishableKey: v})} />
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 border border-gray-200 rounded-sm">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-bold text-gray-700">PayPal Integration</h4>
                                        <Toggle label="" checked={settings.enablePaypal} onChange={c => setSettings({...settings, enablePaypal: c})} />
                                    </div>
                                    {settings.enablePaypal && (
                                        <div className="bg-gray-50 p-3 rounded-sm">
                                            <InputField label="Client ID" value={settings.paypalClientId} onChange={v => setSettings({...settings, paypalClientId: v})} />
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 border border-gray-200 rounded-sm flex justify-between items-center">
                                     <h4 className="font-bold text-gray-700">Cash On Delivery (COD)</h4>
                                     <Toggle label="" checked={settings.enableCod} onChange={c => setSettings({...settings, enableCod: c})} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Shipping & Tax */}
                    {activeSection === 'shipping' && (
                         <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Shipping & Taxes</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField label="Tax Name (e.g. GST)" value={settings.taxName} onChange={v => setSettings({...settings, taxName: v})} />
                                <InputField type="number" label="Standard Tax Rate (%)" value={settings.taxRate} onChange={v => setSettings({...settings, taxRate: parseFloat(v)})} />
                                <InputField type="number" label="Low Stock Threshold" value={settings.lowStockThreshold} onChange={v => setSettings({...settings, lowStockThreshold: parseInt(v)})} />
                                <InputField type="number" label="Flat Rate Shipping Cost" value={settings.shippingFlatRate} onChange={v => setSettings({...settings, shippingFlatRate: parseFloat(v)})} />
                                <InputField type="number" label="Free Shipping Threshold (₹)" value={settings.freeShippingThreshold} onChange={v => setSettings({...settings, freeShippingThreshold: parseFloat(v)})} />
                            </div>
                        </div>
                    )}

                    {/* Notifications */}
                    {activeSection === 'notif' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Notifications & Email</h3>
                            <div className="space-y-4">
                                <InputField label="Email Sender Name" value={settings.emailSenderName} onChange={v => setSettings({...settings, emailSenderName: v})} />
                                <InputField label="Admin Notification Emails (comma separated)" value={settings.adminEmails} onChange={v => setSettings({...settings, adminEmails: v})} />
                                <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                                    <span className="font-bold text-gray-700">Enable System Notifications</span>
                                    <Toggle label="" checked={settings.notificationsEnabled} onChange={c => setSettings({...settings, notificationsEnabled: c})} />
                                </div>
                                <div className="p-4 bg-gray-50 border border-gray-100 rounded text-sm text-gray-500">
                                    <p>Note: SMTP server settings are managed via environment variables for security.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SEO & Analytics */}
                    {activeSection === 'seo' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">SEO & Analytics</h3>
                            <div className="grid grid-cols-1 gap-6">
                                <InputField label="Default Meta Title" value={settings.seoMetaTitle} onChange={v => setSettings({...settings, seoMetaTitle: v})} />
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Default Meta Description</label>
                                    <textarea rows={3} className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" value={settings.seoMetaDescription} onChange={e => setSettings({...settings, seoMetaDescription: e.target.value})} />
                                </div>
                                <InputField label="Google Analytics ID (G-XXXXXX)" value={settings.googleAnalyticsId} onChange={v => setSettings({...settings, googleAnalyticsId: v})} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper Components
const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: any, label: string }> = ({ active, onClick, icon: Icon, label }) => (
    <button 
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4 ${
            active 
            ? 'bg-white border-[#eb5202] text-[#eb5202] shadow-sm' 
            : 'border-transparent text-gray-600 hover:bg-white hover:text-gray-800'
        }`}
    >
        <Icon size={18} />
        {label}
    </button>
);

const InputField: React.FC<{ label: string, value: any, onChange: (val: string) => void, type?: string, placeholder?: string }> = ({ label, value, onChange, type = "text", placeholder }) => (
    <div>
        <label className="block text-xs font-bold text-gray-600 mb-1">{label}</label>
        <input 
            type={type} 
            className="w-full border border-gray-300 p-2 rounded-sm text-sm focus:border-[#eb5202] outline-none" 
            value={value || ''} 
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
        />
    </div>
);

const Toggle: React.FC<{ label: string, checked: boolean, onChange: (checked: boolean) => void }> = ({ label, checked, onChange }) => (
    <label className="flex items-center gap-3 cursor-pointer group">
        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
        <div className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-[#eb5202]' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
        </div>
        <input type="checkbox" className="hidden" checked={checked} onChange={e => onChange(e.target.checked)} />
    </label>
);