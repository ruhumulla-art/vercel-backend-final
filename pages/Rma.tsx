import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { RMA } from '../types';

export const Rma: React.FC = () => {
    const [rmas, setRmas] = useState<RMA[]>([]);
    useEffect(() => setRmas(Backend.getRmas()), []);

    const updateStatus = (id: string, status: string) => {
        Backend.updateRmaStatus(id, status);
        setRmas(Backend.getRmas());
    };

    return (
        <div className="space-y-4">
            <div className="border-b border-gray-200 pb-4"><h2 className="text-3xl font-light text-[#333]">Returns</h2></div>
            <div className="bg-white border border-gray-200 shadow-sm rounded-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-[#f0f0f0] text-gray-700 text-xs uppercase font-bold"><tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Item</th><th className="p-4">Reason</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead>
                    <tbody>
                        {rmas.map(r => (
                            <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 font-medium">{r.orderId}</td>
                                <td className="p-4">{r.customerName}</td>
                                <td className="p-4">{r.items[0].productName}</td>
                                <td className="p-4 text-gray-500">{r.items[0].reason}</td>
                                <td className="p-4"><span className="bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{r.status}</span></td>
                                <td className="p-4">
                                    {r.status === 'Requested' && <button onClick={() => updateStatus(r.id, 'Approved')} className="text-green-600 hover:underline text-xs font-bold uppercase mr-2">Approve</button>}
                                    {r.status === 'Approved' && <button onClick={() => updateStatus(r.id, 'Received')} className="text-blue-600 hover:underline text-xs font-bold uppercase">Receive</button>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};