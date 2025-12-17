import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { Campaign, Coupon } from '../types';
import { Plus, Trash2, X } from 'lucide-react';

export const Marketing: React.FC = () => {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    
    // Modals
    const [showCampModal, setShowCampModal] = useState(false);
    const [showCpnModal, setShowCpnModal] = useState(false);
    const [campForm, setCampForm] = useState<Partial<Campaign>>({ name: '', type: 'Email', status: 'Active', startDate: '', endDate: '' });
    const [cpnForm, setCpnForm] = useState<Partial<Coupon>>({ code: '', discountType: 'Percentage', value: 0, expiryDate: '' });

    // Currency Helper
    const formatCurrency = (val: number) => Backend.formatCurrency(val);

    useEffect(() => {
        refreshData();
    }, []);

    const refreshData = () => {
        setCampaigns(Backend.getCampaigns());
        setCoupons(Backend.getCoupons());
    };

    const handleAddCampaign = (e: React.FormEvent) => {
        e.preventDefault();
        Backend.addCampaign(campForm);
        refreshData();
        setShowCampModal(false);
    };

    const handleDeleteCampaign = (id: string) => {
        if(confirm("Delete Campaign?")) {
            Backend.deleteCampaign(id);
            refreshData();
        }
    };

    const handleAddCoupon = (e: React.FormEvent) => {
        e.preventDefault();
        Backend.addCoupon(cpnForm);
        refreshData();
        setShowCpnModal(false);
    };

    const handleDeleteCoupon = (id: string) => {
        if(confirm("Delete Coupon?")) {
            Backend.deleteCoupon(id);
            refreshData();
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-light text-[#333] border-b border-gray-200 pb-4">Marketing</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Campaigns */}
                <div className="bg-white border border-gray-200 shadow-sm rounded-sm">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-700">Active Campaigns</h3>
                        <button onClick={() => setShowCampModal(true)} className="text-xs flex items-center gap-1 bg-white border border-gray-300 px-2 py-1 hover:border-[#eb5202]"><Plus size={12}/> Add</button>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead><tr className="border-b border-gray-100 text-gray-500 uppercase text-xs"><th className="p-3">Name</th><th className="p-3">Status</th><th className="p-3 text-right">Revenue</th><th className="p-3"></th></tr></thead>
                        <tbody>
                            {campaigns.map(c => (
                                <tr key={c.id} className="border-b border-gray-100">
                                    <td className="p-3 font-medium">{c.name}</td>
                                    <td className="p-3"><span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-sm ${c.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{c.status}</span></td>
                                    <td className="p-3 text-right font-bold">{formatCurrency(c.metrics.revenue)}</td>
                                    <td className="p-3 text-right"><button onClick={() => handleDeleteCampaign(c.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Coupons */}
                <div className="bg-white border border-gray-200 shadow-sm rounded-sm">
                    <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-700">Coupons</h3>
                        <button onClick={() => setShowCpnModal(true)} className="text-xs flex items-center gap-1 bg-white border border-gray-300 px-2 py-1 hover:border-[#eb5202]"><Plus size={12}/> Add</button>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead><tr className="border-b border-gray-100 text-gray-500 uppercase text-xs"><th className="p-3">Code</th><th className="p-3">Usage</th><th className="p-3 text-right">Expiry</th><th className="p-3"></th></tr></thead>
                        <tbody>
                            {coupons.map(c => (
                                <tr key={c.id} className="border-b border-gray-100">
                                    <td className="p-3 font-mono font-bold text-[#eb5202]">{c.code}</td>
                                    <td className="p-3">{c.usageCount} used</td>
                                    <td className="p-3 text-right text-gray-500">{c.expiryDate}</td>
                                    <td className="p-3 text-right"><button onClick={() => handleDeleteCoupon(c.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Campaign Modal */}
            {showCampModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white p-6 rounded-sm w-full max-w-sm">
                        <div className="flex justify-between mb-4"><h3>Add Campaign</h3><button onClick={()=>setShowCampModal(false)}><X size={18}/></button></div>
                        <form onSubmit={handleAddCampaign} className="space-y-3">
                            <input className="w-full border p-2 text-sm" placeholder="Name" required value={campForm.name} onChange={e=>setCampForm({...campForm, name: e.target.value})} />
                            <select className="w-full border p-2 text-sm" value={campForm.type} onChange={e=>setCampForm({...campForm, type: e.target.value as any})}><option>Email</option><option>Social</option></select>
                            <input type="date" className="w-full border p-2 text-sm" required value={campForm.startDate} onChange={e=>setCampForm({...campForm, startDate: e.target.value})} />
                            <input type="date" className="w-full border p-2 text-sm" required value={campForm.endDate} onChange={e=>setCampForm({...campForm, endDate: e.target.value})} />
                            <button className="w-full bg-[#eb5202] text-white py-2 text-sm">Save</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Coupon Modal */}
             {showCpnModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white p-6 rounded-sm w-full max-w-sm">
                        <div className="flex justify-between mb-4"><h3>Add Coupon</h3><button onClick={()=>setShowCpnModal(false)}><X size={18}/></button></div>
                        <form onSubmit={handleAddCoupon} className="space-y-3">
                            <input className="w-full border p-2 text-sm" placeholder="Code (e.g. SUMMER10)" required value={cpnForm.code} onChange={e=>setCpnForm({...cpnForm, code: e.target.value.toUpperCase()})} />
                            <select className="w-full border p-2 text-sm" value={cpnForm.discountType} onChange={e=>setCpnForm({...cpnForm, discountType: e.target.value as any})}><option>Percentage</option><option>Fixed</option></select>
                            <input type="number" className="w-full border p-2 text-sm" placeholder="Value" required value={cpnForm.value} onChange={e=>setCpnForm({...cpnForm, value: parseFloat(e.target.value)})} />
                            <input type="date" className="w-full border p-2 text-sm" required value={cpnForm.expiryDate} onChange={e=>setCpnForm({...cpnForm, expiryDate: e.target.value})} />
                            <button className="w-full bg-[#eb5202] text-white py-2 text-sm">Save</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};