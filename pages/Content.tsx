import React, { useEffect, useState } from 'react';
import { Backend } from '../services/MockBackend';
import { ContentPage, BlogPost, Menu, MenuItem } from '../types';
import { Search, Plus, Edit, Trash2, X, Globe, FileText, List, Image as ImageIcon, ExternalLink, Link as LinkIcon, Save } from 'lucide-react';

export const Content: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'pages' | 'blog' | 'menus'>('pages');

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-2">
                <div>
                    <h2 className="text-3xl font-light text-[#333]">Content Management</h2>
                    <div className="flex gap-6 text-sm mt-4">
                        <TabButton id="pages" label="Pages" icon={FileText} active={activeTab} onClick={() => setActiveTab('pages')} />
                        <TabButton id="blog" label="Blog Posts" icon={ImageIcon} active={activeTab} onClick={() => setActiveTab('blog')} />
                        <TabButton id="menus" label="Navigation Menus" icon={List} active={activeTab} onClick={() => setActiveTab('menus')} />
                    </div>
                </div>
            </div>

            <div className="min-h-[500px]">
                {activeTab === 'pages' && <PagesManager />}
                {activeTab === 'blog' && <BlogManager />}
                {activeTab === 'menus' && <MenuManager />}
            </div>
        </div>
    );
};

const TabButton = ({ id, label, icon: Icon, active, onClick }: any) => (
    <button 
        onClick={onClick} 
        className={`pb-2 border-b-2 flex items-center gap-2 transition-colors ${active === id ? 'border-[#eb5202] text-[#eb5202] font-bold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
    >
        <Icon size={16} />
        {label}
    </button>
);

// --- PAGES MANAGER ---
const PagesManager = () => {
    const [pages, setPages] = useState<ContentPage[]>([]);
    const [term, setTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<Partial<ContentPage>>({ title: '', slug: '', status: 'Draft', author: 'Admin', content: '' });
    const [editId, setEditId] = useState<string | null>(null);

    useEffect(() => refresh(), []);
    const refresh = () => setPages(Backend.getPages());

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (editId) Backend.updatePage(editId, form);
        else Backend.addPage(form);
        refresh();
        setShowModal(false);
    };

    const handleDelete = (id: string) => {
        if(confirm("Delete Page?")) {
            Backend.deletePage(id);
            refresh();
        }
    };

    const openModal = (p?: ContentPage) => {
        if(p) { setForm(p); setEditId(p.id); }
        else { setForm({ title: '', slug: '', status: 'Draft', author: 'Admin', content: '' }); setEditId(null); }
        setShowModal(true);
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-end">
                <button onClick={() => openModal()} className="bg-[#eb5202] text-white px-4 py-2 text-sm font-semibold rounded-sm flex items-center gap-2"><Plus size={16}/> Add Page</button>
            </div>
            
            <div className="bg-white rounded-sm shadow-sm border border-gray-200">
                <table className="w-full text-left text-sm">
                    <thead><tr className="border-b border-gray-200 bg-gray-50 text-gray-500 uppercase text-xs"><th className="p-4">Title</th><th className="p-4">URL Slug</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead>
                    <tbody>
                        {pages.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50 border-b border-gray-100">
                                <td className="p-4 font-medium">{p.title}</td>
                                <td className="p-4 text-gray-500">/{p.slug}</td>
                                <td className="p-4"><StatusBadge status={p.status} /></td>
                                <td className="p-4 flex gap-2">
                                    <button onClick={() => openModal(p)} className="text-blue-600 hover:text-blue-800"><Edit size={16}/></button>
                                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-sm w-full max-w-2xl shadow-lg flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-700">{editId ? 'Edit Page' : 'New Page'}</h3>
                            <button onClick={()=>setShowModal(false)}><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="text-xs font-bold text-gray-600">Page Title</label><input required className="w-full border p-2 text-sm rounded-sm" value={form.title} onChange={e=>setForm({...form, title: e.target.value})} /></div>
                                <div><label className="text-xs font-bold text-gray-600">Slug (URL)</label><input required className="w-full border p-2 text-sm rounded-sm" value={form.slug} onChange={e=>setForm({...form, slug: e.target.value})} /></div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-600">Content (HTML)</label>
                                <textarea rows={10} className="w-full border p-2 text-sm rounded-sm font-mono text-xs" value={form.content} onChange={e=>setForm({...form, content: e.target.value})} placeholder="<p>Enter your HTML content here...</p>" />
                            </div>
                            <div className="flex justify-between items-center">
                                <div><label className="text-xs font-bold text-gray-600 block mb-1">Status</label><select className="border p-2 text-sm rounded-sm bg-white" value={form.status} onChange={e=>setForm({...form, status: e.target.value as any})}><option>Draft</option><option>Published</option></select></div>
                                <button className="bg-[#eb5202] text-white px-6 py-2 text-sm font-bold rounded-sm hover:bg-[#d44900]">Save Page</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- BLOG MANAGER ---
const BlogManager = () => {
    const [blogs, setBlogs] = useState<BlogPost[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<Partial<BlogPost>>({ title: '', slug: '', status: 'Draft', content: '', excerpt: '', image: '', tags: [] });
    const [editId, setEditId] = useState<string | null>(null);

    useEffect(() => refresh(), []);
    const refresh = () => setBlogs(Backend.getBlogs());

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (editId) Backend.updateBlog(editId, form);
        else Backend.addBlog(form);
        refresh();
        setShowModal(false);
    };

    const handleDelete = (id: string) => {
        if(confirm("Delete Post?")) {
            Backend.deleteBlog(id);
            refresh();
        }
    };

    const openModal = (b?: BlogPost) => {
        if(b) { setForm(b); setEditId(b.id); }
        else { setForm({ title: '', slug: '', status: 'Draft', content: '', excerpt: '', image: '', tags: [] }); setEditId(null); }
        setShowModal(true);
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-end">
                <button onClick={() => openModal()} className="bg-[#eb5202] text-white px-4 py-2 text-sm font-semibold rounded-sm flex items-center gap-2"><Plus size={16}/> New Post</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {blogs.map(b => (
                    <div key={b.id} className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden group hover:shadow-md transition-all">
                        <div className="h-40 bg-gray-100 relative overflow-hidden">
                            {b.image ? <img src={b.image} alt={b.title} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-gray-400"><ImageIcon size={32}/></div>}
                            <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 text-[10px] font-bold uppercase rounded shadow-sm">{b.status}</div>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-gray-800 line-clamp-1">{b.title}</h3>
                            <p className="text-xs text-gray-500 mt-1 mb-3 line-clamp-2">{b.excerpt}</p>
                            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-400">{new Date(b.publishedAt).toLocaleDateString()}</span>
                                <div className="flex gap-2">
                                     <button onClick={() => openModal(b)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Edit size={14}/></button>
                                     <button onClick={() => handleDelete(b.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={14}/></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-sm w-full max-w-3xl shadow-lg flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-700">{editId ? 'Edit Post' : 'New Blog Post'}</h3>
                            <button onClick={()=>setShowModal(false)}><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-y-auto">
                            <div className="md:col-span-2 space-y-4">
                                <div><label className="text-xs font-bold text-gray-600">Title</label><input required className="w-full border p-2 text-sm rounded-sm" value={form.title} onChange={e=>setForm({...form, title: e.target.value})} /></div>
                                <div><label className="text-xs font-bold text-gray-600">Content</label><textarea rows={12} className="w-full border p-2 text-sm rounded-sm" value={form.content} onChange={e=>setForm({...form, content: e.target.value})} /></div>
                                <div><label className="text-xs font-bold text-gray-600">Excerpt</label><textarea rows={3} className="w-full border p-2 text-sm rounded-sm" value={form.excerpt} onChange={e=>setForm({...form, excerpt: e.target.value})} /></div>
                            </div>
                            <div className="space-y-4">
                                <div><label className="text-xs font-bold text-gray-600">Status</label><select className="w-full border p-2 text-sm rounded-sm bg-white" value={form.status} onChange={e=>setForm({...form, status: e.target.value as any})}><option>Draft</option><option>Published</option></select></div>
                                <div><label className="text-xs font-bold text-gray-600">Slug</label><input required className="w-full border p-2 text-sm rounded-sm" value={form.slug} onChange={e=>setForm({...form, slug: e.target.value})} /></div>
                                <div><label className="text-xs font-bold text-gray-600">Featured Image URL</label><input className="w-full border p-2 text-sm rounded-sm" value={form.image} onChange={e=>setForm({...form, image: e.target.value})} />
                                {form.image && <img src={form.image} className="mt-2 w-full h-32 object-cover rounded border" alt="Preview"/>}
                                </div>
                                <div><label className="text-xs font-bold text-gray-600">Tags</label><input className="w-full border p-2 text-sm rounded-sm" placeholder="Comma separated" value={form.tags?.join(', ')} onChange={e=>setForm({...form, tags: e.target.value.split(',').map(t=>t.trim())})} /></div>
                                <button className="w-full bg-[#eb5202] text-white py-2 text-sm font-bold rounded-sm hover:bg-[#d44900] mt-4">Save Post</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- MENU MANAGER ---
const MenuManager = () => {
    const [menus, setMenus] = useState<Menu[]>([]);
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    
    // Menu Form
    const [menuForm, setMenuForm] = useState<Partial<Menu>>({ name: '', location: 'Header', items: [] });
    // Item Form
    const [itemForm, setItemForm] = useState<Partial<MenuItem>>({ label: '', url: '', type: 'Custom', target: '_self' });

    useEffect(() => {
        const m = Backend.getMenus();
        setMenus(m);
        if(m.length > 0 && !activeMenuId) setActiveMenuId(m[0].id);
    }, []);

    const activeMenu = menus.find(m => m.id === activeMenuId);

    const handleCreateMenu = () => {
        Backend.addMenu({ name: 'New Menu', location: 'Header', items: [] });
        setMenus(Backend.getMenus());
    };

    const handleDeleteMenu = (id: string) => {
        if(confirm("Delete entire menu?")) {
            Backend.deleteMenu(id);
            const m = Backend.getMenus();
            setMenus(m);
            setActiveMenuId(m[0]?.id || null);
        }
    };

    const handleAddItem = () => {
        if(!activeMenu) return;
        const newItem = { id: Math.random().toString(36).substr(2, 9), ...itemForm } as MenuItem;
        const updatedItems = [...activeMenu.items, newItem];
        Backend.updateMenu(activeMenu.id, { items: updatedItems });
        setMenus(Backend.getMenus());
        setItemForm({ label: '', url: '', type: 'Custom', target: '_self' }); // Reset
    };

    const handleDeleteItem = (itemId: string) => {
        if(!activeMenu) return;
        const updatedItems = activeMenu.items.filter(i => i.id !== itemId);
        Backend.updateMenu(activeMenu.id, { items: updatedItems });
        setMenus(Backend.getMenus());
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 animate-in fade-in slide-in-from-bottom-2">
            {/* Sidebar List of Menus */}
            <div className="w-full lg:w-64 shrink-0 bg-white border border-gray-200 rounded-sm shadow-sm p-4 h-fit">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-700 text-sm">Menus</h3>
                    <button onClick={handleCreateMenu} className="text-[#eb5202] hover:bg-orange-50 p-1 rounded"><Plus size={16}/></button>
                </div>
                <div className="space-y-1">
                    {menus.map(m => (
                        <div key={m.id} 
                             onClick={() => setActiveMenuId(m.id)}
                             className={`flex justify-between items-center p-2 rounded cursor-pointer text-sm ${activeMenuId === m.id ? 'bg-[#eb5202] text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
                            <span>{m.name}</span>
                            <span className="text-[10px] opacity-70 uppercase">{m.location}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Menu Editor */}
            {activeMenu ? (
                <div className="flex-1 bg-white border border-gray-200 rounded-sm shadow-sm p-6">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-4">
                         <div className="flex gap-4 items-center">
                             <input className="text-xl font-bold text-gray-800 border-none focus:ring-0 p-0" value={activeMenu.name} onChange={(e) => {
                                 Backend.updateMenu(activeMenu.id, { name: e.target.value });
                                 setMenus(Backend.getMenus());
                             }} />
                             <select className="text-xs border-gray-300 rounded-sm py-1" value={activeMenu.location} onChange={(e) => {
                                 Backend.updateMenu(activeMenu.id, { location: e.target.value as any });
                                 setMenus(Backend.getMenus());
                             }}>
                                 <option>Header</option><option>Footer</option><option>Sidebar</option>
                             </select>
                         </div>
                         <button onClick={() => handleDeleteMenu(activeMenu.id)} className="text-red-500 text-sm hover:underline">Delete Menu</button>
                    </div>

                    <div className="space-y-2 mb-6">
                        {activeMenu.items.length === 0 && <p className="text-sm text-gray-400 italic">No items in this menu.</p>}
                        {activeMenu.items.map((item, idx) => (
                            <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-sm group">
                                <span className="bg-gray-200 text-gray-500 w-6 h-6 flex items-center justify-center rounded text-xs font-bold">{idx + 1}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-800">{item.label}</p>
                                    <p className="text-xs text-gray-500 flex items-center gap-1"><LinkIcon size={10}/> {item.url} <span className="bg-gray-200 px-1 rounded text-[9px]">{item.type}</span></p>
                                </div>
                                <button onClick={() => handleDeleteItem(item.id)} className="text-gray-400 hover:text-red-500"><X size={16}/></button>
                            </div>
                        ))}
                    </div>

                    <div className="bg-gray-50 p-4 rounded-sm border border-gray-200">
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Add Menu Item</h4>
                        <div className="flex flex-col md:flex-row gap-3 items-end">
                            <div className="w-full md:w-1/3">
                                <label className="text-[10px] font-bold text-gray-400 uppercase">Label</label>
                                <input className="w-full border p-2 text-sm rounded-sm" placeholder="e.g. Home" value={itemForm.label} onChange={e=>setItemForm({...itemForm, label: e.target.value})} />
                            </div>
                            <div className="w-full md:w-1/3">
                                <label className="text-[10px] font-bold text-gray-400 uppercase">URL</label>
                                <input className="w-full border p-2 text-sm rounded-sm" placeholder="e.g. /shop" value={itemForm.url} onChange={e=>setItemForm({...itemForm, url: e.target.value})} />
                            </div>
                            <div className="w-full md:w-1/4">
                                <label className="text-[10px] font-bold text-gray-400 uppercase">Type</label>
                                <select className="w-full border p-2 text-sm rounded-sm" value={itemForm.type} onChange={e=>setItemForm({...itemForm, type: e.target.value as any})}><option>Custom</option><option>Page</option><option>Category</option></select>
                            </div>
                            <button onClick={handleAddItem} className="bg-gray-800 text-white px-4 py-2 text-sm font-bold rounded-sm hover:bg-black">Add</button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400 bg-gray-50 border border-dashed border-gray-300 rounded-sm">Select a menu to edit</div>
            )}
        </div>
    );
};

const StatusBadge = ({ status }: { status: string }) => (
    <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
        {status}
    </span>
);