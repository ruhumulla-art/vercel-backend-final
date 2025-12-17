import React, { useState, useEffect, useCallback } from 'react';
import { Backend } from '../services/MockBackend';
import { MediaFile, Product } from '../types';
import { UploadCloud, Image as ImageIcon, Film, File as FileIcon, Search, Grid, List as ListIcon, Trash2, Edit2, Link as LinkIcon, X, Copy, Check } from 'lucide-react';

export const Files: React.FC = () => {
    const [media, setMedia] = useState<MediaFile[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'animation'>('all');
    
    // Upload State
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Modals
    const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
    const [linkModalFile, setLinkModalFile] = useState<MediaFile | null>(null);

    useEffect(() => {
        refreshMedia();
    }, []);

    const refreshMedia = () => {
        setMedia(Backend.getMedia());
    };

    // --- Upload Handlers ---
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            await processFiles(e.dataTransfer.files);
        }
    }, []);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await processFiles(e.target.files);
        }
    };

    const processFiles = async (files: FileList) => {
        setUploading(true);
        // Simulate individual uploads
        for (let i = 0; i < files.length; i++) {
            await Backend.uploadMedia(files[i]);
        }
        setUploading(false);
        refreshMedia();
    };

    // --- Actions ---
    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
            Backend.deleteMedia(id);
            refreshMedia();
            if (previewFile?.id === id) setPreviewFile(null);
        }
    };

    const handleRename = (id: string, currentName: string) => {
        const newName = prompt('Enter new file name:', currentName);
        if (newName && newName !== currentName) {
            Backend.updateMedia(id, { name: newName });
            refreshMedia();
        }
    };

    const copyToClipboard = (url: string) => {
        navigator.clipboard.writeText(url);
        alert('Link copied to clipboard!');
    };

    // --- Filtering ---
    const filteredMedia = media.filter(m => {
        const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || m.type === filterType;
        return matchesSearch && matchesType;
    });

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="space-y-4 h-[calc(100vh-100px)] flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-2 shrink-0">
                <div>
                    <h2 className="text-3xl font-light text-[#333]">Media Library</h2>
                    <p className="text-xs text-gray-500 mt-1">Manage images, videos, and animations.</p>
                </div>
                <div className="flex gap-2">
                     <label className={`cursor-pointer bg-[#eb5202] text-white px-4 py-2 rounded-sm text-sm font-semibold flex items-center gap-2 hover:bg-[#d44900] ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <UploadCloud size={16} /> {uploading ? 'Uploading...' : 'Upload Media'}
                        <input type="file" multiple className="hidden" onChange={handleFileSelect} disabled={uploading} accept="image/*,video/*,.gif" />
                    </label>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-3 border border-gray-200 rounded-sm shadow-sm shrink-0">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-2 top-2 text-gray-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search media..." 
                            className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-sm text-sm focus:border-[#eb5202] outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select 
                        className="border border-gray-300 rounded-sm py-1.5 px-2 text-sm focus:border-[#eb5202] outline-none"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as any)}
                    >
                        <option value="all">All Types</option>
                        <option value="image">Images</option>
                        <option value="video">Videos</option>
                        <option value="animation">Animations</option>
                    </select>
                </div>
                <div className="flex gap-1 border border-gray-200 rounded-sm p-0.5">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-sm ${viewMode === 'grid' ? 'bg-gray-200 text-[#333]' : 'text-gray-400 hover:text-[#333]'}`}><Grid size={16}/></button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-sm ${viewMode === 'list' ? 'bg-gray-200 text-[#333]' : 'text-gray-400 hover:text-[#333]'}`}><ListIcon size={16}/></button>
                </div>
            </div>

            {/* Drag Drop Area & List */}
            <div 
                className={`flex-1 overflow-y-auto bg-white border border-gray-200 rounded-sm relative ${isDragging ? 'border-2 border-dashed border-[#eb5202] bg-orange-50' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {isDragging && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/80 backdrop-blur-sm">
                        <div className="text-center">
                            <UploadCloud size={48} className="text-[#eb5202] mx-auto mb-2 animate-bounce" />
                            <h3 className="text-xl font-bold text-gray-700">Drop files to upload</h3>
                        </div>
                    </div>
                )}

                {filteredMedia.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <UploadCloud size={64} className="mb-4 text-gray-200" />
                        <p className="text-lg font-medium">No media found</p>
                        <p className="text-sm">Upload files or adjust search filters.</p>
                    </div>
                ) : (
                    <div className="p-4">
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                                {filteredMedia.map(item => (
                                    <MediaCard 
                                        key={item.id} 
                                        item={item} 
                                        onPreview={() => setPreviewFile(item)} 
                                        onLink={() => setLinkModalFile(item)} 
                                        onDelete={() => handleDelete(item.id)} 
                                        onCopy={() => copyToClipboard(item.url)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold text-xs uppercase">
                                    <tr>
                                        <th className="p-3">Preview</th>
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Type</th>
                                        <th className="p-3">Size</th>
                                        <th className="p-3">Used In</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredMedia.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50 group">
                                            <td className="p-3 w-16">
                                                <div className="w-10 h-10 rounded bg-gray-100 border border-gray-200 overflow-hidden cursor-pointer" onClick={() => setPreviewFile(item)}>
                                                    {item.type === 'video' ? (
                                                       <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white"><Film size={16} /></div> 
                                                    ) : (
                                                       <img src={item.url} className="w-full h-full object-cover" alt="" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-3 font-medium text-gray-800">{item.name}</td>
                                            <td className="p-3 capitalize text-gray-500">{item.type}</td>
                                            <td className="p-3 text-gray-500 font-mono text-xs">{formatBytes(item.size)}</td>
                                            <td className="p-3"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.linkedProductIds.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>{item.linkedProductIds.length} Products</span></td>
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => copyToClipboard(item.url)} title="Copy URL" className="text-gray-400 hover:text-blue-500"><Copy size={14}/></button>
                                                    <button onClick={() => handleRename(item.id, item.name)} title="Rename" className="text-gray-400 hover:text-orange-500"><Edit2 size={14}/></button>
                                                    <button onClick={() => setLinkModalFile(item)} title="Link to Product" className="text-gray-400 hover:text-green-500"><LinkIcon size={14}/></button>
                                                    <button onClick={() => handleDelete(item.id)} title="Delete" className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>

            {/* Preview Modal */}
            {previewFile && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setPreviewFile(null)}>
                    <div className="bg-white rounded-sm w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-700 truncate">{previewFile.name}</h3>
                            <button onClick={() => setPreviewFile(null)}><X size={20} className="text-gray-500 hover:text-gray-800"/></button>
                        </div>
                        <div className="flex-1 bg-gray-900 flex items-center justify-center overflow-auto p-4 relative min-h-[300px]">
                            {previewFile.type === 'video' ? (
                                <video controls className="max-w-full max-h-[60vh] rounded-sm" src={previewFile.url}></video>
                            ) : (
                                <img src={previewFile.url} className="max-w-full max-h-[60vh] object-contain rounded-sm" alt={previewFile.name} />
                            )}
                        </div>
                        <div className="p-4 bg-white border-t border-gray-200 flex justify-between items-center text-sm">
                            <div className="space-x-4 text-gray-500">
                                <span>Size: <span className="font-mono text-gray-800">{formatBytes(previewFile.size)}</span></span>
                                <span>Type: <span className="uppercase text-gray-800">{previewFile.mimeType}</span></span>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => copyToClipboard(previewFile.url)} className="flex items-center gap-1 text-blue-600 hover:underline"><Copy size={14}/> Copy URL</button>
                                <button onClick={() => { setLinkModalFile(previewFile); setPreviewFile(null); }} className="flex items-center gap-1 text-green-600 hover:underline"><LinkIcon size={14}/> Link to Product</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Link to Product Modal */}
            {linkModalFile && <LinkProductModal media={linkModalFile} onClose={() => setLinkModalFile(null)} onSuccess={refreshMedia} />}
        </div>
    );
};

const MediaCard: React.FC<{ item: MediaFile, onPreview: () => void, onLink: () => void, onDelete: () => void, onCopy: () => void }> = ({ item, onPreview, onLink, onDelete, onCopy }) => {
    return (
        <div className="bg-white border border-gray-200 rounded-sm shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="aspect-square bg-gray-100 relative cursor-pointer" onClick={onPreview}>
                {item.type === 'video' ? (
                     <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                         <Film size={32} className="mb-2" />
                         <span className="text-[10px] uppercase font-bold tracking-wider">Video</span>
                     </div>
                ) : (
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                )}
                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); onCopy(); }} title="Copy URL" className="p-2 bg-white rounded-full text-blue-600 hover:bg-blue-50"><Copy size={16}/></button>
                    <button onClick={(e) => { e.stopPropagation(); onLink(); }} title="Link Product" className="p-2 bg-white rounded-full text-green-600 hover:bg-green-50"><LinkIcon size={16}/></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} title="Delete" className="p-2 bg-white rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16}/></button>
                </div>
            </div>
            <div className="p-2">
                <p className="text-xs font-medium text-gray-800 truncate mb-1" title={item.name}>{item.name}</p>
                <div className="flex justify-between items-center text-[10px] text-gray-500">
                    <span className="uppercase">{item.type}</span>
                    {item.linkedProductIds.length > 0 && <span className="bg-green-100 text-green-700 px-1 rounded flex items-center gap-0.5"><LinkIcon size={8}/> {item.linkedProductIds.length}</span>}
                </div>
            </div>
        </div>
    );
};

const LinkProductModal = ({ media, onClose, onSuccess }: { media: MediaFile, onClose: () => void, onSuccess: () => void }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

    useEffect(() => {
        setProducts(Backend.getProducts());
    }, []);

    const filtered = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleLink = () => {
        if (selectedProductId) {
            Backend.linkMediaToProduct(media.id, selectedProductId);
            onSuccess();
            onClose();
            alert(`Successfully linked to product!`);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-sm w-full max-w-md shadow-xl flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                    <h3 className="font-bold text-gray-700">Link Media to Product</h3>
                    <button onClick={onClose}><X size={20} className="text-gray-500" /></button>
                </div>
                
                <div className="p-4 flex gap-4 items-start border-b border-gray-100">
                    <div className="w-16 h-16 bg-gray-100 rounded shrink-0 overflow-hidden border border-gray-200">
                         {media.type === 'video' ? <div className="w-full h-full flex items-center justify-center"><Film size={20} className="text-gray-400"/></div> : <img src={media.url} className="w-full h-full object-cover" />}
                    </div>
                    <div>
                        <p className="font-bold text-sm text-gray-800 truncate w-60">{media.name}</p>
                        <p className="text-xs text-gray-500">Select a product below to attach this media.</p>
                    </div>
                </div>

                <div className="p-4 border-b border-gray-100 shrink-0">
                     <div className="relative">
                        <Search className="absolute left-2 top-2 text-gray-400" size={16} />
                        <input className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-sm text-sm" placeholder="Search product by name or SKU..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                     </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filtered.map(p => {
                        const isLinked = media.linkedProductIds.includes(p.id);
                        return (
                        <div 
                            key={p.id} 
                            onClick={() => !isLinked && setSelectedProductId(p.id)}
                            className={`flex items-center gap-3 p-2 rounded-sm cursor-pointer border ${selectedProductId === p.id ? 'border-[#eb5202] bg-orange-50' : 'border-transparent hover:bg-gray-50'} ${isLinked ? 'opacity-50 cursor-default' : ''}`}
                        >
                            <div className="w-8 h-8 bg-gray-200 rounded shrink-0 overflow-hidden">
                                {p.images[0] && <img src={p.images[0]} className="w-full h-full object-cover" />}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-800">{p.name}</p>
                                <p className="text-xs text-gray-500">{p.sku}</p>
                            </div>
                            {isLinked && <span className="text-xs text-green-600 font-bold flex items-center gap-1"><Check size={12}/> Linked</span>}
                            {selectedProductId === p.id && <Check size={16} className="text-[#eb5202]" />}
                        </div>
                    )})}
                </div>

                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-2 shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-sm text-sm">Cancel</button>
                    <button onClick={handleLink} disabled={!selectedProductId} className="px-6 py-2 bg-[#eb5202] text-white hover:bg-[#d44900] rounded-sm text-sm font-bold disabled:opacity-50">Link Product</button>
                </div>
            </div>
        </div>
    );
};