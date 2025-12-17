import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { Store } from '../types';
import { Plus, Edit, Trash2, X } from 'lucide-react';

export const Inventory: React.FC = () => {
    const [stores, setStores] = useState<Store[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<Partial<Store>>({ name: '', location: '', type: 'Physical', manager: '' });
    const [editId, setEditId] = useState<string | null>(null);

    useEffect(() => setStores(Backend.getStores()), []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if(editId) Backend.updateStore(editId, form);
        else Backend.addStore(form);
        setStores(Backend.getStores());
        setShowModal(false);
    };

    const handleDelete = (id: string) => {
        if(confirm("Delete Store?")) {
            Backend.deleteStore(id);
            setStores(Backend.getStores());
        }
    };

    const openModal = (s?: Store) => {
        if(s) { setForm(s); setEditId(s.id); }
        else { setForm({ name: '', location: '', type: 'Physical', manager: '' }); setEditId(null); }
        setShowModal(true);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                <h2 className="text-3xl font-light text-[#333]">Sources (Stores)</h2>
                <button className="bg-[#eb5202] text-white px-3 py-2 text-sm font-semibold rounded-sm flex items-center gap-2" onClick={() => openModal()}><Plus size={16} /> Add Source</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stores.map(s => (
                    <div key={s.id} className="bg-white p-5 border border-gray-200 shadow-sm rounded-sm hover:shadow-md transition-shadow relative group">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-lg text-gray-800">{s.name}</h3>
                            <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-1 uppercase rounded font-bold">{s.type}</span>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">{s.location}</p>
                        <div className="text-xs text-gray-400 pt-3 border-t border-gray-100 flex justify-between items-center">
                            <span>Manager: {s.manager}</span>
                        </div>
                        <div className="absolute top-2 right-2 hidden group-hover:flex gap-2 bg-white p-1 rounded shadow">
                             <button onClick={() => openModal(s)} className="text-blue-500"><Edit size={14}/></button>
                             <button onClick={() => handleDelete(s.id)} className="text-red-500"><Trash2 size={14}/></button>
                        </div>
                    </div>
                ))}
            </div>
             {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-sm w-full max-w-sm shadow-lg p-6">
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold text-gray-700">{editId ? 'Edit Store' : 'New Store'}</h3>
                            <button onClick={()=>setShowModal(false)}><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="space-y-3">
                            <input required className="w-full border p-2 text-sm" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
                            <input required className="w-full border p-2 text-sm" placeholder="Location" value={form.location} onChange={e=>setForm({...form, location: e.target.value})} />
                            <select className="w-full border p-2 text-sm" value={form.type} onChange={e=>setForm({...form, type: e.target.value as any})}><option>Physical</option><option>Warehouse</option></select>
                            <input className="w-full border p-2 text-sm" placeholder="Manager" value={form.manager} onChange={e=>setForm({...form, manager: e.target.value})} />
                            <button className="w-full bg-[#eb5202] text-white py-2 text-sm font-bold">Save Store</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};