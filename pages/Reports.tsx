import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { AuditLog } from '../types';

export const Reports: React.FC = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    useEffect(() => setLogs(Backend.getLogs()), []);

    return (
        <div className="space-y-4">
            <div className="border-b border-gray-200 pb-4"><h2 className="text-3xl font-light text-[#333]">Audit Logs</h2></div>
            <div className="bg-white border border-gray-200 shadow-sm rounded-sm">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold"><tr><th className="p-4">Timestamp</th><th className="p-4">Action</th><th className="p-4">User</th><th className="p-4">Details</th></tr></thead>
                    <tbody>
                        {logs.map(l => (
                            <tr key={l.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-4 text-gray-500">{new Date(l.timestamp).toLocaleString()}</td>
                                <td className="p-4 font-medium text-gray-800">{l.action}</td>
                                <td className="p-4 text-gray-600">{l.user}</td>
                                <td className="p-4 text-gray-500 italic">{l.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};