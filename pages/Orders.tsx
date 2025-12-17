import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, FileText, ArrowRightCircle, Download, X, Plus, Trash2, User } from 'lucide-react';
import { Order, OrderStatus, Product, User as AppUser } from '../types';
import { Backend } from '../services/MockBackend';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create Order State
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<AppUser[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [manualCustomerName, setManualCustomerName] = useState('');
  
  const [newOrderItems, setNewOrderItems] = useState<{product: Product, qty: number}[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  // Currency Helper
  const formatCurrency = (val: number) => Backend.formatCurrency(val);

  useEffect(() => {
    refreshOrders();
    setAvailableProducts(Backend.getProducts());
    setCustomers(Backend.getCustomers());
  }, []);

  const refreshOrders = () => {
      setOrders(Backend.getOrders());
  }

  const handleSearch = () => {
      const all = Backend.getOrders();
      if (!searchTerm) {
          setOrders(all);
          return;
      }
      const lower = searchTerm.toLowerCase();
      setOrders(all.filter(o => 
        o.id.toLowerCase().includes(lower) || 
        o.customerName.toLowerCase().includes(lower) || 
        o.customerEmail.toLowerCase().includes(lower)
      ));
  };

  const addItemToOrder = () => {
      if(!selectedProductId) return;
      const product = availableProducts.find(p => p.id === selectedProductId);
      if(product) {
          setNewOrderItems([...newOrderItems, { product, qty: 1 }]);
          setSelectedProductId('');
      }
  };

  const removeItemFromOrder = (idx: number) => {
      const updated = [...newOrderItems];
      updated.splice(idx, 1);
      setNewOrderItems(updated);
  };

  const updateItemQty = (idx: number, qty: number) => {
      const updated = [...newOrderItems];
      updated[idx].qty = qty;
      setNewOrderItems(updated);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
      e.preventDefault();
      if(newOrderItems.length === 0) {
          alert("Please add at least one product");
          return;
      }
      
      const totalAmount = newOrderItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
      const itemsPayload = newOrderItems.map(i => ({
          productId: i.product.id,
          name: i.product.name,
          sku: i.product.sku,
          quantity: i.qty,
          price: i.product.price,
          cost: i.product.costPrice || 0
      }));

      // Determine customer name
      let finalCustomerName = manualCustomerName;
      if (selectedCustomerId) {
          const c = customers.find(u => u.uid === selectedCustomerId);
          if (c) finalCustomerName = c.displayName;
      }

      try {
          Backend.createOrder({
              customerName: finalCustomerName || 'Guest',
              customerId: selectedCustomerId, // Pass ID to link to existing customer
              totalAmount: totalAmount,
              items: itemsPayload
          });
          
          refreshOrders();
          setShowCreateModal(false);
          setManualCustomerName('');
          setSelectedCustomerId('');
          setNewOrderItems([]);
      } catch (error: any) {
          alert("Failed to create order: " + error.message);
      }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(orders.map(o => o.id));
    else setSelectedIds([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-3xl font-light text-[#333]">Orders</h2>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-[#eb5202] text-white px-4 py-2 rounded-sm text-sm font-semibold flex items-center gap-2 hover:bg-[#d44900]">
            <Plus size={16} /> Create New Order
        </button>
      </div>

      <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-3 bg-[#f8f8f8] border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
             <div className="relative flex-1 sm:w-64">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search ID, Name..." className="w-full pl-3 pr-8 py-1.5 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#eb5202]" />
                <Search className="absolute right-2 top-2 text-gray-400" size={14} />
             </div>
             <button onClick={handleSearch} className="px-3 py-1.5 bg-white border border-gray-300 text-gray-600 rounded-sm hover:border-[#eb5202] hover:text-[#eb5202] text-sm font-medium">Search</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#f0f0f0] text-xs font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 border-r border-gray-200 w-10 text-center"><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === orders.length && orders.length > 0} /></th>
                <th className="px-4 py-3 border-r border-gray-200">ID</th>
                <th className="px-4 py-3 border-r border-gray-200">Date</th>
                <th className="px-4 py-3 border-r border-gray-200">Customer</th>
                <th className="px-4 py-3 border-r border-gray-200">Total</th>
                <th className="px-4 py-3 border-r border-gray-200">Status</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#fcf5f0] transition-colors">
                  <td className="px-4 py-3 border-r border-gray-100 text-center"><input type="checkbox" checked={selectedIds.includes(order.id)} onChange={() => {}} /></td>
                  <td className="px-4 py-3 border-r border-gray-100 font-medium text-[#333]">{order.id}</td>
                  <td className="px-4 py-3 border-r border-gray-100 text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 border-r border-gray-100 text-gray-800 font-medium">{order.customerName}<div className="text-[10px] text-gray-400 font-normal">{order.customerEmail}</div></td>
                  <td className="px-4 py-3 border-r border-gray-100 font-bold text-[#333]">{formatCurrency(order.totalAmount)}</td>
                  <td className="px-4 py-3 border-r border-gray-100">
                     <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-sm ${order.status === OrderStatus.PENDING ? 'bg-[#fff4e5] text-[#eb5202]' : 'bg-green-100 text-green-700'}`}>{order.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setViewOrder(order)} className="text-[#eb5202] hover:underline text-xs font-bold uppercase">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Order Modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-sm w-full max-w-2xl shadow-2xl">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-semibold text-gray-800">Order #{viewOrder.id}</h3>
                    <button onClick={() => setViewOrder(null)}><X size={20} className="text-gray-500" /></button>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                            <h4 className="text-xs font-bold text-gray-500 uppercase">Customer Info</h4>
                            <p className="font-medium">{viewOrder.customerName}</p>
                            <p className="text-sm text-gray-600">{viewOrder.customerEmail}</p>
                        </div>
                        <div className="text-right">
                             <h4 className="text-xs font-bold text-gray-500 uppercase">Order Totals</h4>
                             <p className="text-2xl font-bold text-[#eb5202]">{formatCurrency(viewOrder.totalAmount)}</p>
                             <p className="text-xs text-gray-400">{viewOrder.status}</p>
                        </div>
                    </div>
                    <table className="w-full text-sm border border-gray-200">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                            <tr>
                                <th className="p-2 text-left">Product</th>
                                <th className="p-2 text-right">Qty</th>
                                <th className="p-2 text-right">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {viewOrder.items.length === 0 ? <tr><td colSpan={3} className="p-4 text-center">No Items (Manual Order)</td></tr> : viewOrder.items.map((item, i) => (
                                <tr key={i} className="border-b border-gray-100">
                                    <td className="p-2">{item.name} <span className="text-xs text-gray-400">({item.sku})</span></td>
                                    <td className="p-2 text-right">{item.quantity}</td>
                                    <td className="p-2 text-right">{formatCurrency(item.price)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}

      {/* Create Order Modal */}
      {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
             <div className="bg-white rounded-sm w-full max-w-lg shadow-2xl">
                 <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-semibold text-gray-800">Create New Order</h3>
                    <button onClick={() => setShowCreateModal(false)}><X size={20} className="text-gray-500" /></button>
                 </div>
                 <form onSubmit={handleCreateOrder} className="p-6 space-y-4">
                     <div className="p-4 bg-gray-50 border border-gray-100 rounded-sm">
                         <label className="block text-xs font-bold text-gray-600 mb-2">Customer</label>
                         <div className="flex gap-2 mb-2">
                             <select 
                                className="flex-1 border border-gray-300 p-2 text-sm rounded-sm"
                                value={selectedCustomerId}
                                onChange={e => {
                                    setSelectedCustomerId(e.target.value);
                                    if(e.target.value) setManualCustomerName('');
                                }}
                             >
                                 <option value="">-- Guest / Manual --</option>
                                 {customers.map(c => (
                                     <option key={c.uid} value={c.uid}>{c.displayName} ({c.email})</option>
                                 ))}
                             </select>
                         </div>
                         {!selectedCustomerId && (
                             <input 
                                required={!selectedCustomerId}
                                type="text" 
                                className="w-full border border-gray-300 p-2 text-sm rounded-sm" 
                                value={manualCustomerName} 
                                onChange={e => setManualCustomerName(e.target.value)} 
                                placeholder="Enter Manual Guest Name" 
                             />
                         )}
                     </div>
                     
                     <div>
                         <label className="block text-xs font-bold text-gray-600 mb-1">Add Products</label>
                         <div className="flex gap-2">
                             <select className="flex-1 border border-gray-300 p-2 text-sm rounded-sm" value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)}>
                                 <option value="">Select a Product...</option>
                                 {availableProducts.map(p => (
                                     <option key={p.id} value={p.id} disabled={p.stock <= 0}>{p.name} ({formatCurrency(p.price)}) - Stock: {p.stock} {p.stock <= 0 ? '(Out)' : ''}</option>
                                 ))}
                             </select>
                             <button type="button" onClick={addItemToOrder} className="bg-gray-100 hover:bg-gray-200 border border-gray-300 px-3 rounded-sm"><Plus size={16}/></button>
                         </div>
                     </div>

                     <div className="bg-gray-50 border border-gray-200 rounded-sm p-3 min-h-[150px]">
                         {newOrderItems.length === 0 ? <p className="text-center text-gray-400 text-sm py-4">No items added</p> : (
                             <ul className="space-y-2">
                                 {newOrderItems.map((item, idx) => (
                                     <li key={idx} className="flex justify-between items-center text-sm bg-white p-2 border border-gray-100">
                                         <div className="flex-1">
                                             <p className="font-medium">{item.product.name}</p>
                                             <p className="text-xs text-gray-500">{formatCurrency(item.product.price)} x {item.qty}</p>
                                         </div>
                                         <div className="flex items-center gap-2">
                                             <input type="number" min="1" max={item.product.stock} value={item.qty} onChange={(e) => updateItemQty(idx, parseInt(e.target.value))} className="w-12 border p-1 text-center" />
                                             <button type="button" onClick={() => removeItemFromOrder(idx)} className="text-red-500"><Trash2 size={14}/></button>
                                         </div>
                                     </li>
                                 ))}
                             </ul>
                         )}
                     </div>

                     <div className="flex justify-between items-center border-t border-gray-200 pt-3">
                         <span className="font-bold text-gray-700">Total:</span>
                         <span className="text-xl font-bold text-[#eb5202]">{formatCurrency(newOrderItems.reduce((acc, i) => acc + (i.product.price * i.qty), 0))}</span>
                     </div>

                     <button type="submit" className="w-full bg-[#eb5202] text-white py-2 rounded-sm font-bold text-sm hover:bg-[#d44900]">Place Order</button>
                 </form>
             </div>
          </div>
      )}
    </div>
  );
};