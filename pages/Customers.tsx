import React, { useState, useEffect } from 'react';
import { Search, Plus, Download, X } from 'lucide-react';
import { User, UserRole } from '../types';
import { Backend } from '../services/MockBackend';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ displayName: '', email: '', phone: '' });

  // Currency Helper
  const formatCurrency = (val: number) => Backend.formatCurrency(val);

  useEffect(() => {
    setCustomers(Backend.getCustomers());
  }, []);

  const handleSearch = () => {
      const all = Backend.getCustomers();
      if (!searchTerm) {
          setCustomers(all);
          return;
      }
      const lower = searchTerm.toLowerCase();
      setCustomers(all.filter(c => 
          c.displayName.toLowerCase().includes(lower) || 
          c.email.toLowerCase().includes(lower)
      ));
  };

  const handleAddCustomer = (e: React.FormEvent) => {
      e.preventDefault();
      Backend.addCustomer({ ...formData, role: UserRole.CUSTOMER });
      setCustomers(Backend.getCustomers());
      setShowModal(false);
      setFormData({ displayName: '', email: '', phone: '' });
  };

  const handleExport = () => {
      const header = "ID,Name,Email,Phone,Total Orders\n";
      const rows = customers.map(c => `${c.uid},${c.displayName},${c.email},${c.phone || ''},${c.stats.totalOrders}`).join("\n");
      const blob = new Blob([header + rows], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'customers.csv';
      a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
        <div><h2 className="text-3xl font-light text-[#333]">Customers</h2></div>
        <button onClick={() => setShowModal(true)} className="bg-[#eb5202] text-white px-4 py-2 rounded-sm flex items-center gap-2 text-sm font-semibold hover:bg-[#d44900]"><Plus size={16} /> Add Customer</button>
      </div>

      <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-3 bg-[#f8f8f8] border-b border-gray-200 flex justify-between">
           <div className="flex gap-2">
             <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search..." className="border border-gray-300 p-1.5 rounded-sm text-sm" />
             <button onClick={handleSearch} className="px-3 bg-white border border-gray-300 text-sm hover:text-[#eb5202]">Search</button>
           </div>
           <button onClick={handleExport} className="px-3 py-1.5 border border-[#eb5202] text-[#eb5202] bg-white rounded-sm text-sm flex items-center gap-2 font-medium hover:bg-[#fff4e5]"><Download size={14} /> Export CSV</button>
        </div>
        <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#f0f0f0] font-bold text-gray-700 uppercase text-xs">
                <tr>
                    <th className="px-4 py-3 border-r border-gray-200">Name</th>
                    <th className="px-4 py-3 border-r border-gray-200">Email</th>
                    <th className="px-4 py-3 border-r border-gray-200">Phone</th>
                    <th className="px-4 py-3 border-r border-gray-200">Orders</th>
                    <th className="px-4 py-3">Spend</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {customers.map(c => (
                    <tr key={c.uid} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-[#333]">{c.displayName}</td>
                        <td className="px-4 py-3 text-gray-600">{c.email}</td>
                        <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                        <td className="px-4 py-3 text-gray-600">{c.stats.totalOrders}</td>
                        <td className="px-4 py-3 font-bold text-[#eb5202]">{formatCurrency(c.stats.totalSpend)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-sm w-full max-w-md shadow-2xl">
                 <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-semibold text-gray-800">Add Customer</h3>
                    <button onClick={() => setShowModal(false)}><X size={20} className="text-gray-500" /></button>
                 </div>
                 <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
                     <input required placeholder="Name" className="w-full border p-2 rounded-sm text-sm" value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} />
                     <input required placeholder="Email" type="email" className="w-full border p-2 rounded-sm text-sm" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                     <input placeholder="Phone" className="w-full border p-2 rounded-sm text-sm" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                     <button type="submit" className="w-full bg-[#eb5202] text-white py-2 rounded-sm font-bold text-sm hover:bg-[#d44900]">Save Customer</button>
                 </form>
            </div>
        </div>
      )}
    </div>
  );
};