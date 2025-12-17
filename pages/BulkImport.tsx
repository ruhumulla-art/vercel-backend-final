import React from 'react';
import { UploadCloud, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';

export const BulkImport: React.FC = () => {
  return (
    <div className="space-y-4">
       <div className="flex justify-between items-center border-b border-gray-200 pb-4">
          <h2 className="text-3xl font-light text-[#333]">Import System</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upload Area */}
            <div className="bg-white p-8 rounded-sm shadow-sm border border-gray-200 flex flex-col items-center justify-center text-center border-dashed border-2 border-gray-300 hover:border-[#eb5202] transition-colors cursor-pointer group">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-[#fff4e5] transition-colors">
                    <UploadCloud size={32} className="text-gray-400 group-hover:text-[#eb5202]" />
                </div>
                <h3 className="text-lg font-medium text-[#333]">Upload File</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">Drag and drop CSV files here</p>
                <button className="mt-4 px-4 py-2 bg-[#eb5202] text-white text-sm font-semibold rounded-sm hover:bg-[#d44900]">
                    Select File
                </button>
            </div>

            {/* Instructions & Template */}
            <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
                <h3 className="text-lg font-medium text-[#333] mb-4 border-b border-gray-100 pb-2">Import Settings & Guide</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">Entity Type</label>
                        <select className="w-full border border-gray-300 rounded-sm p-2 text-sm focus:border-[#eb5202] outline-none">
                            <option>Advanced Pricing</option>
                            <option>Products</option>
                            <option>Customers and Addresses</option>
                            <option>Stock Sources</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">Import Behavior</label>
                        <select className="w-full border border-gray-300 rounded-sm p-2 text-sm focus:border-[#eb5202] outline-none">
                            <option>Add/Update</option>
                            <option>Replace</option>
                            <option>Delete</option>
                        </select>
                    </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100">
                    <h4 className="text-sm font-bold text-gray-600 mb-3">Sample Files</h4>
                    <div className="flex gap-3">
                        <a href="#" className="text-[#eb5202] hover:underline text-sm">Download Product CSV</a>
                        <span className="text-gray-300">|</span>
                        <a href="#" className="text-[#eb5202] hover:underline text-sm">Download Customer CSV</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};
