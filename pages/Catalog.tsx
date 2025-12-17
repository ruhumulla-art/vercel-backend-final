import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Edit, Trash2, Tag as TagIcon, Layers, Upload, Download, X, Image as ImageIcon, Box, Check, UploadCloud, Copy, Palette, ChevronDown } from 'lucide-react';
import { Product, ProductStatus, Collection, MediaFile, ProductVariant } from '../types';
import { Backend } from '../services/MockBackend';

// Standard Ecommerce Colors
const PREDEFINED_COLORS = [
    { name: 'Brand Custom', code: 'transparent', isSpecial: true }, // Special Custom Option
    { name: 'White', code: '#FFFFFF', border: true },
    { name: 'Black', code: '#000000' },
    { name: 'Red', code: '#FF0000' },
    { name: 'Blue', code: '#0000FF' },
    { name: 'Green', code: '#008000' },
    { name: 'Navy', code: '#000080' },
    { name: 'Yellow', code: '#FFFF00' },
    { name: 'Orange', code: '#FFA500' },
    { name: 'Purple', code: '#800080' },
    { name: 'Pink', code: '#FFC0CB' },
    { name: 'Grey', code: '#808080' },
    { name: 'Brown', code: '#A52A2A' },
    { name: 'Beige', code: '#F5F5DC', border: true },
    { name: 'Maroon', code: '#800000' },
    { name: 'Teal', code: '#008080' },
    { name: 'Olive', code: '#808000' },
    { name: 'Gold', code: '#FFD700' },
    { name: 'Silver', code: '#C0C0C0' },
    { name: 'Multi', code: 'linear-gradient(45deg, red, blue)', isGradient: true }
];

export const Catalog: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'collections'>('products');
  
  // Product State
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  
  // Collection State (was Categories)
  const [collections, setCollections] = useState<Collection[]>([]);
  
  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false); // New state for Media Picker
  
  // Bulk Actions State
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [bulkTargetCollection, setBulkTargetCollection] = useState('');
  
  // Media Picker Context (General Gallery vs Variant)
  const [mediaPickerContext, setMediaPickerContext] = useState<'general' | 'variant'>('general');

  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [editCollection, setEditCollection] = useState<Collection | null>(null);

  // Forms
  const [productForm, setProductForm] = useState<Partial<Product>>({ 
      name: '', sku: '', price: 0, comparePrice: 0, discountPercentage: 0, stock: 0, status: ProductStatus.ACTIVE, 
      description: '', metaTitle: '', metaDescription: '', tags: [], images: [], variants: [], collection: 'General'
  });
  
  // Variant Management State
  const [variantColor, setVariantColor] = useState('');
  const [variantPrice, setVariantPrice] = useState(0);
  const [variantStock, setVariantStock] = useState(0);
  // Variant Images State
  const [variantLocalFiles, setVariantLocalFiles] = useState<File[]>([]);
  const [variantSelectedMedia, setVariantSelectedMedia] = useState<string[]>([]);
  
  // Dropdown State for Colors
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const colorInputRef = useRef<HTMLDivElement>(null);

  const [collectionForm, setCollectionForm] = useState<Partial<Collection>>({
      name: '', description: '', slug: ''
  });

  const [productFormTab, setProductFormTab] = useState<'general' | 'variants' | 'seo' | 'images'>('general');
  
  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Currency Helper
  const formatCurrency = (val: number) => Backend.formatCurrency(val);

  useEffect(() => {
    refreshData();
  }, []);

  // Close color dropdown when clicking outside
  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (colorInputRef.current && !colorInputRef.current.contains(event.target as Node)) {
              setShowColorDropdown(false);
          }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const refreshData = () => {
      setProducts(Backend.getProducts());
      setCollections(Backend.getCollections());
  };

  // --- Search & Filter ---
  const filteredProducts = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.collection.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Selection Logic ---
  const handleSelectAllProducts = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedProductIds(filteredProducts.map(p => p.id));
    else setSelectedProductIds([]);
  };

  const handleSelectOneProduct = (id: string) => {
      if (selectedProductIds.includes(id)) {
          setSelectedProductIds(selectedProductIds.filter(pid => pid !== id));
      } else {
          setSelectedProductIds([...selectedProductIds, id]);
      }
  };

  // --- Bulk Actions ---
  const handleBulkDelete = () => {
      if (window.confirm(`Are you sure you want to delete ${selectedProductIds.length} products? This action cannot be undone.`)) {
          selectedProductIds.forEach(id => {
              Backend.deleteProduct(id);
          });
          refreshData();
          setSelectedProductIds([]);
      }
  };

  const handleBulkUpdateOpen = () => {
      if (collections.length > 0) {
          setBulkTargetCollection(collections[0].name);
      }
      setShowBulkUpdateModal(true);
  };

  const confirmBulkCollectionUpdate = () => {
      if (!bulkTargetCollection) return alert("Please select a collection");
      
      selectedProductIds.forEach(id => {
          Backend.updateProduct(id, { collection: bulkTargetCollection });
      });
      
      refreshData();
      setSelectedProductIds([]);
      setShowBulkUpdateModal(false);
      setBulkTargetCollection('');
  };

  // --- Product Modal Actions ---
  const openProductModal = (product?: Product) => {
    if (product) {
        setEditProduct(product);
        // Deep clone to avoid reference issues
        setProductForm({
            ...product,
            comparePrice: product.comparePrice || 0,
            discountPercentage: product.discountPercentage || 0,
            images: product.images ? [...product.images] : [],
            tags: product.tags ? [...product.tags] : [],
            variants: product.variants ? [...product.variants] : []
        });
    } else {
        setEditProduct(null);
        setProductForm({ 
            name: '', sku: '', price: 0, comparePrice: 0, discountPercentage: 0, stock: 0, status: ProductStatus.ACTIVE, 
            description: '', metaTitle: '', metaDescription: '', tags: [], images: [], variants: [], 
            collection: collections.length > 0 ? collections[0].name : 'General' // Default to first available collection
        });
    }
    setProductFormTab('general');
    // Reset variant inputs
    setVariantColor(''); setVariantPrice(0); setVariantStock(0);
    setVariantLocalFiles([]);
    setVariantSelectedMedia([]);
    setShowProductModal(true);
  };

  const handleProductSubmit = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    
    // Validation
    if ((productForm.comparePrice || 0) > 0 && (productForm.price || 0) > (productForm.comparePrice || 0)) {
        alert("Selling Price cannot be higher than Compare Price.");
        return;
    }

    try {
        if (editProduct) {
            Backend.updateProduct(editProduct.id, productForm);
        } else {
            Backend.addProduct(productForm);
        }
        refreshData();
        setShowProductModal(false);
    } catch (error) {
        console.error("Error saving product:", error);
        alert("Failed to save product. Please check console for details.");
    }
  };

  // --- Pricing Logic ---
  const handlePriceChange = (val: string) => {
      const p = parseFloat(val);
      setProductForm(prev => {
          const comp = prev.comparePrice || 0;
          let disc = 0;
          if (comp > 0 && p < comp) {
              disc = ((comp - p) / comp) * 100;
          }
          return { ...prev, price: p, discountPercentage: parseFloat(disc.toFixed(1)) };
      });
  };

  const handleComparePriceChange = (val: string) => {
      const comp = parseFloat(val);
      setProductForm(prev => {
          const p = prev.price || 0;
          let disc = 0;
          if (comp > 0 && p < comp) {
              disc = ((comp - p) / comp) * 100;
          }
          return { ...prev, comparePrice: comp, discountPercentage: parseFloat(disc.toFixed(1)) };
      });
  };

  const handleDiscountChange = (val: string) => {
      const disc = parseFloat(val);
      if (disc < 0 || disc > 100) return;
      
      setProductForm(prev => {
          const comp = prev.comparePrice || 0;
          let newPrice = prev.price;
          
          if (comp > 0) {
              newPrice = comp - (comp * (disc / 100));
          }
          
          return { 
              ...prev, 
              discountPercentage: disc, 
              price: Math.round(newPrice || 0) // Round figure calculation
          };
      });
  };

  // --- Variant Logic ---
  const generateVariantSku = (baseSku: string | undefined, color: string) => {
      if (!baseSku || !color) return 'N/A';
      
      // Special logic for "Brand Custom" to generate dummy SKU
      if (color === 'Brand Custom') {
          return `${baseSku}-DMY`;
      }

      const colorCode = color.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase();
      return `${baseSku}-${colorCode}`;
  };

  const addVariant = async () => {
      if (!variantColor) return alert("Color is required");
      if (!productForm.sku) return alert("Base Product SKU is required first");

      const finalVariantImages: string[] = [...variantSelectedMedia];

      // Upload local files
      if (variantLocalFiles.length > 0) {
         try {
             for (const file of variantLocalFiles) {
                 const media = await Backend.uploadMedia(file);
                 finalVariantImages.push(media.url);
             }
         } catch(e) {
             console.error("Failed to upload variant image", e);
         }
      }

      const newVariant: ProductVariant = {
          id: Math.random().toString(36).substr(2, 9),
          color: variantColor,
          sku: generateVariantSku(productForm.sku, variantColor),
          price: variantPrice || productForm.price || 0,
          stock: variantStock || 0,
          image: finalVariantImages[0] || '', // Primary image
          images: finalVariantImages // Full gallery
      };

      setProductForm(prev => ({
          ...prev,
          variants: [...(prev.variants || []), newVariant],
          // Update total stock if variants are used
          stock: (prev.variants || []).reduce((acc, v) => acc + v.stock, 0) + newVariant.stock
      }));

      // Reset
      setVariantColor('');
      setVariantLocalFiles([]);
      setVariantSelectedMedia([]);
      setVariantStock(0);
      setShowColorDropdown(false);
      // Keep price same for convenience
  };

  const removeVariant = (id: string) => {
      setProductForm(prev => {
          const updated = (prev.variants || []).filter(v => v.id !== id);
          return {
              ...prev,
              variants: updated,
              stock: updated.reduce((acc, v) => acc + v.stock, 0)
          };
      });
  };

  const handleVariantLocalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
          setVariantLocalFiles(prev => [...prev, ...Array.from(e.target.files || [])]);
      }
  };

  const filteredColors = PREDEFINED_COLORS.filter(c => 
    c.name.toLowerCase().includes(variantColor.toLowerCase())
  );

  // --- Collection Modal Actions ---
  const openCollectionModal = (col?: Collection) => {
      if (col) {
          setEditCollection(col);
          setCollectionForm(col);
      } else {
          setEditCollection(null);
          setCollectionForm({ name: '', description: '', slug: '' });
      }
      setShowCollectionModal(true);
  };

  const handleCollectionSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editCollection) {
          Backend.updateCollection(editCollection.id, collectionForm);
      } else {
          Backend.addCollection(collectionForm);
      }
      refreshData();
      setShowCollectionModal(false);
      
      // If active modal is open, set the new collection (UX Improvement)
      if (showProductModal && collectionForm.name) {
          setProductForm(prev => ({ ...prev, collection: collectionForm.name }));
      }
  };

  const deleteCollection = (id: string) => {
      if(window.confirm('Are you sure you want to delete this collection?')) {
          Backend.deleteCollection(id);
          refreshData();
      }
  };

  // --- Image Handling ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        await processFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        await processFiles(e.target.files);
        // Reset input so same file can be selected again if needed
        e.target.value = '';
    }
  };

  const processFiles = async (files: FileList) => {
    setIsUploading(true);
    const newImages: string[] = [];
    
    try {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            // Only allow images
            if (file.type.startsWith('image/')) {
                const media = await Backend.uploadMedia(file);
                newImages.push(media.url);
            }
        }
        setProductForm(prev => ({ 
            ...prev, 
            images: [...(prev.images || []), ...newImages] 
        }));
    } catch (error) {
        alert("Error uploading images. LocalStorage quota might be exceeded.");
    } finally {
        setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
      const updated = [...(productForm.images || [])];
      updated.splice(index, 1);
      setProductForm({...productForm, images: updated});
  };

  const openMediaPicker = (context: 'general' | 'variant') => {
      setMediaPickerContext(context);
      setShowMediaPicker(true);
  };

  const handleMediaPickerConfirm = (selectedUrls: string[]) => {
      if (mediaPickerContext === 'general') {
          setProductForm(prev => ({ ...prev, images: [...(prev.images || []), ...selectedUrls] }));
      } else {
          setVariantSelectedMedia(prev => [...prev, ...selectedUrls]);
      }
      setShowMediaPicker(false);
  };

  // --- Bulk Import ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            // Robust CSV Regex Parsing to handle quotes
            const parseCSVLine = (str: string) => {
                const arr = [];
                let quote = false;
                let col = "";
                for (let c of str) {
                    if (c === '"') { quote = !quote; continue; }
                    if (c === ',' && !quote) { arr.push(col); col = ""; continue; }
                    col += c;
                }
                arr.push(col);
                return arr;
            };

            const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
            // Skip header if it exists
            const startIdx = lines[0].toLowerCase().startsWith('product_name') ? 1 : 0;
            
            const data = lines.slice(startIdx).map(line => {
                const values = parseCSVLine(line); 
                // Map based on template: product_name,sku,description,price,stock,collection,image_url,meta_title,meta_description,tags,color
                return { 
                    name: values[0]?.trim(), 
                    sku: values[1]?.trim(), 
                    description: values[2]?.trim(),
                    price: values[3]?.trim(),
                    stock: values[4]?.trim(),
                    collection: values[5]?.trim(),
                    image_url: values[6]?.trim(), // Supports semicolon separated
                    meta_title: values[7]?.trim(),
                    meta_description: values[8]?.trim(),
                    tags: values[9]?.trim(),
                    color: values[10]?.trim() // New field for Variant Color
                };
            });
            const count = Backend.bulkImportProducts(data);
            alert(`Imported ${count} products successfully.`);
            refreshData();
            // Reset input
            e.target.value = ''; 
        };
        reader.readAsText(file);
    }
  };

  const downloadTemplate = () => {
      const header = "product_name,sku,description,price,stock,collection,image_url,meta_title,meta_description,tags,color";
      const sample = '"Summer Shirt","SHIRT-001","Great shirt, pure cotton","2999","100","Summer","http://img.com/1.jpg;http://img.com/2.jpg","Best Shirt","Buy this shirt","cotton;summer","Black"';
      const blob = new Blob([`${header}\n${sample}`], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'product_import_template.csv';
      a.click();
  };

  return (
    <div className="space-y-4">
      {/* Page Header & Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-2">
        <div>
          <h2 className="text-3xl font-light text-[#333]">Catalog</h2>
          <div className="flex gap-6 text-sm mt-4">
            <button 
                onClick={() => setActiveTab('products')} 
                className={`pb-2 border-b-2 transition-colors ${activeTab === 'products' ? 'border-[#eb5202] text-[#eb5202] font-bold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Products
            </button>
            <button 
                onClick={() => setActiveTab('collections')} 
                className={`pb-2 border-b-2 transition-colors ${activeTab === 'collections' ? 'border-[#eb5202] text-[#eb5202] font-bold' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Collections
            </button>
          </div>
        </div>
        
        {/* Actions based on Tab */}
        <div className="flex gap-2 w-full sm:w-auto self-end sm:self-center mb-2">
          {activeTab === 'products' && (
              <>
                <label className="bg-white border border-gray-300 text-gray-600 px-3 py-2 rounded-sm flex items-center gap-2 text-xs font-semibold cursor-pointer hover:border-[#eb5202] hover:text-[#eb5202] transition-colors">
                    <Upload size={14} /> Bulk Import
                    <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
                </label>
                <button onClick={downloadTemplate} className="bg-white border border-gray-300 text-gray-600 px-3 py-2 rounded-sm flex items-center gap-2 text-xs font-semibold hover:border-[#eb5202] hover:text-[#eb5202] transition-colors">
                    <Download size={14} /> Template
                </button>
                <button onClick={() => openProductModal()} className="bg-[#eb5202] hover:bg-[#d44900] text-white px-4 py-2 rounded-sm flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wide transition-colors">
                    <Plus size={14} /> Add Product
                </button>
              </>
          )}
          {activeTab === 'collections' && (
              <button onClick={() => openCollectionModal()} className="bg-[#eb5202] hover:bg-[#d44900] text-white px-4 py-2 rounded-sm flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wide transition-colors">
                <Plus size={14} /> Add Collection
              </button>
          )}
        </div>
      </div>

      {/* --- PRODUCTS TAB CONTENT --- */}
      {activeTab === 'products' && (
          <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            <div className="p-3 bg-[#f8f8f8] border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                 <div className="relative flex-1 sm:w-64">
                    <input 
                      type="text" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search SKU, Name, Collection..." 
                      className="w-full pl-3 pr-8 py-1.5 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#eb5202]"
                    />
                    <Search className="absolute right-2 top-2 text-gray-400" size={14} />
                 </div>
              </div>
              {selectedProductIds.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-orange-50 px-3 py-1 rounded border border-orange-100">
                      <span className="font-bold text-[#eb5202]">{selectedProductIds.length}</span> selected
                      <button onClick={handleBulkDelete} className="text-xs hover:text-[#eb5202] underline ml-2">Delete</button>
                      <button onClick={handleBulkUpdateOpen} className="text-xs hover:text-[#eb5202] underline ml-2">Update Collection</button>
                  </div>
              )}
            </div>
    
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#f0f0f0] text-xs font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 border-r border-gray-200 w-10 text-center">
                          <input type="checkbox" onChange={handleSelectAllProducts} checked={filteredProducts.length > 0 && selectedProductIds.length === filteredProducts.length} />
                      </th>
                      <th className="px-4 py-3 border-r border-gray-200 w-16">Image</th>
                      <th className="px-4 py-3 border-r border-gray-200">Name / SKU</th>
                      <th className="px-4 py-3 border-r border-gray-200">Collection</th>
                      <th className="px-4 py-3 border-r border-gray-200 text-right">Price</th>
                      <th className="px-4 py-3 border-r border-gray-200 text-center">Stock</th>
                      <th className="px-4 py-3 border-r border-gray-200 text-center">Status</th>
                      <th className="px-4 py-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredProducts.length === 0 ? (
                        <tr><td colSpan={8} className="p-8 text-center text-gray-500">No products found.</td></tr>
                    ) : filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-[#fcf5f0] transition-colors group">
                        <td className="px-4 py-3 border-r border-gray-100 text-center">
                            <input type="checkbox" checked={selectedProductIds.includes(product.id)} onChange={() => handleSelectOneProduct(product.id)} />
                        </td>
                        <td className="px-4 py-3 border-r border-gray-100">
                            <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200 flex items-center justify-center overflow-hidden">
                                {product.images[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={16} className="text-gray-400"/>}
                            </div>
                        </td>
                        <td className="px-4 py-3 border-r border-gray-100">
                            <div className="font-medium text-[#333]">{product.name}</div>
                            <div className="text-xs text-gray-500">{product.sku}</div>
                            {product.variants && product.variants.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                    {product.variants.map(v => (
                                        <span key={v.id} className="w-2 h-2 rounded-full border border-gray-300" style={{backgroundColor: v.color === 'Brand Custom' ? 'transparent' : v.color.toLowerCase(), background: v.color === 'Brand Custom' ? 'conic-gradient(at center, red, blue, green, yellow)' : undefined}} title={v.color}></span>
                                    ))}
                                    <span className="text-[10px] text-gray-400 ml-1">+{product.variants.length} Variants</span>
                                </div>
                            )}
                        </td>
                        <td className="px-4 py-3 border-r border-gray-100 text-gray-600">
                            <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-xs">
                                <Layers size={10}/> {product.collection}
                            </span>
                        </td>
                        <td className="px-4 py-3 border-r border-gray-100 font-medium text-right">
                            {(product.comparePrice || 0) > product.price && (
                                <div className="text-xs text-gray-400 line-through">{formatCurrency(product.comparePrice || 0)}</div>
                            )}
                            <div className="text-[#333]">{formatCurrency(product.price)}</div>
                        </td>
                        <td className="px-4 py-3 border-r border-gray-100 text-center"><span className={`${product.stock < 10 ? 'text-[#eb5202] font-bold' : 'text-gray-600'}`}>{product.stock}</span></td>
                        <td className="px-4 py-3 border-r border-gray-100 text-center"><span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${product.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{product.status}</span></td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => openProductModal(product)} className="text-[#eb5202] hover:underline font-bold text-xs uppercase flex items-center justify-center gap-1 mx-auto">
                              <Edit size={12}/> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>
          </div>
      )}

      {/* --- BULK UPDATE MODAL --- */}
      {showBulkUpdateModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-sm w-full max-w-sm shadow-2xl">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-semibold text-gray-800">Bulk Update Collection</h3>
                      <button onClick={() => setShowBulkUpdateModal(false)}><X size={20} className="text-gray-500" /></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <p className="text-sm text-gray-600">Assign <b>{selectedProductIds.length}</b> products to:</p>
                      <select 
                          className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none"
                          value={bulkTargetCollection}
                          onChange={(e) => setBulkTargetCollection(e.target.value)}
                      >
                          <option value="" disabled>Select Collection</option>
                          {collections.map(c => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                      </select>
                      <div className="pt-2 flex justify-end gap-2">
                          <button onClick={() => setShowBulkUpdateModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-sm text-sm">Cancel</button>
                          <button onClick={confirmBulkCollectionUpdate} className="px-6 py-2 bg-[#eb5202] text-white hover:bg-[#d44900] rounded-sm text-sm font-semibold">Update</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- COLLECTIONS TAB CONTENT --- */}
      {activeTab === 'collections' && (
          <div className="bg-white rounded-sm shadow-sm border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
              <table className="w-full text-left border-collapse">
                  <thead className="bg-[#f0f0f0] text-xs font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">
                      <tr>
                          <th className="px-4 py-3 border-r border-gray-200">Name</th>
                          <th className="px-4 py-3 border-r border-gray-200">Slug</th>
                          <th className="px-4 py-3 border-r border-gray-200">Description</th>
                          <th className="px-4 py-3 border-r border-gray-200 text-center">Products</th>
                          <th className="px-4 py-3 text-center">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                      {collections.length === 0 ? (
                          <tr><td colSpan={5} className="p-8 text-center text-gray-500">No collections found. Add one to get started.</td></tr>
                      ) : collections.map((col) => (
                          <tr key={col.id} className="hover:bg-[#fcf5f0] transition-colors group">
                              <td className="px-4 py-3 border-r border-gray-100 font-medium text-[#333]">{col.name}</td>
                              <td className="px-4 py-3 border-r border-gray-100 text-gray-500 font-mono text-xs">{col.slug}</td>
                              <td className="px-4 py-3 border-r border-gray-100 text-gray-600 truncate max-w-xs">{col.description || '-'}</td>
                              <td className="px-4 py-3 border-r border-gray-100 text-center font-bold">
                                  {products.filter(p => p.collection === col.name).length}
                              </td>
                              <td className="px-4 py-3 text-center flex items-center justify-center gap-2">
                                  <button onClick={() => openCollectionModal(col)} className="text-gray-400 hover:text-[#eb5202] transition-colors">
                                      <Edit size={16}/>
                                  </button>
                                  <button onClick={() => deleteCollection(col.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                      <Trash2 size={16}/>
                                  </button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      )}

      {/* --- COLLECTION MODAL --- */}
      {showCollectionModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-sm w-full max-w-md shadow-2xl">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-semibold text-gray-800">{editCollection ? 'Edit Collection' : 'New Collection'}</h3>
                      <button onClick={() => setShowCollectionModal(false)}><X size={20} className="text-gray-500" /></button>
                  </div>
                  <form onSubmit={handleCollectionSubmit} className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1">Collection Name <span className="text-red-500">*</span></label>
                          <input required type="text" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={collectionForm.name} onChange={e => setCollectionForm({...collectionForm, name: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1">Slug</label>
                          <input type="text" placeholder="auto-generated" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={collectionForm.slug} onChange={e => setCollectionForm({...collectionForm, slug: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1">Description</label>
                          <textarea rows={3} className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={collectionForm.description} onChange={e => setCollectionForm({...collectionForm, description: e.target.value})} />
                      </div>
                      <div className="pt-4 flex justify-end gap-2 border-t border-gray-100 mt-4">
                          <button type="button" onClick={() => setShowCollectionModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-sm text-sm">Cancel</button>
                          <button type="submit" className="px-6 py-2 bg-[#eb5202] text-white hover:bg-[#d44900] rounded-sm text-sm font-semibold">Save Collection</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

       {/* --- PRODUCT MODAL --- */}
      {showProductModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-sm w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh]">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                      <h3 className="font-semibold text-gray-800">{editProduct ? 'Edit Product' : 'New Product'}</h3>
                      <button onClick={() => setShowProductModal(false)}><X size={20} className="text-gray-500" /></button>
                  </div>
                  
                  {/* Modal Tabs */}
                  <div className="flex border-b border-gray-200 px-6 shrink-0">
                      <button onClick={() => setProductFormTab('general')} className={`py-3 mr-6 text-sm font-medium border-b-2 ${productFormTab === 'general' ? 'border-[#eb5202] text-[#eb5202]' : 'border-transparent text-gray-500'}`}>General</button>
                      <button onClick={() => setProductFormTab('variants')} className={`py-3 mr-6 text-sm font-medium border-b-2 ${productFormTab === 'variants' ? 'border-[#eb5202] text-[#eb5202]' : 'border-transparent text-gray-500'}`}>Variants ({productForm.variants?.length || 0})</button>
                      <button onClick={() => setProductFormTab('seo')} className={`py-3 mr-6 text-sm font-medium border-b-2 ${productFormTab === 'seo' ? 'border-[#eb5202] text-[#eb5202]' : 'border-transparent text-gray-500'}`}>SEO & Meta</button>
                      <button onClick={() => setProductFormTab('images')} className={`py-3 text-sm font-medium border-b-2 ${productFormTab === 'images' ? 'border-[#eb5202] text-[#eb5202]' : 'border-transparent text-gray-500'}`}>Gallery ({productForm.images?.length || 0})</button>
                  </div>

                  <form className="overflow-y-auto p-6 flex-1">
                      {productFormTab === 'general' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Name <span className="text-red-500">*</span></label>
                                    <input required type="text" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Base SKU <span className="text-red-500">*</span></label>
                                    <input required type="text" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})} />
                                    <p className="text-[10px] text-gray-400 mt-1">Variants will append -XXX to this SKU.</p>
                                </div>
                            </div>
                            
                            {/* PRICING SECTION */}
                            <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 border border-gray-200 rounded-sm">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Compare Price (Original)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        min="0"
                                        className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" 
                                        value={productForm.comparePrice || ''} 
                                        onChange={e => handleComparePriceChange(e.target.value)} 
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Discount %</label>
                                    <input 
                                        type="number" 
                                        step="0.1" 
                                        min="0" max="100"
                                        className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" 
                                        value={productForm.discountPercentage || ''} 
                                        onChange={e => handleDiscountChange(e.target.value)} 
                                        placeholder="0%"
                                    />
                                    {(productForm.discountPercentage || 0) > 0 && <p className="text-[10px] text-green-600 font-bold mt-1">Up to {productForm.discountPercentage}% Off</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Selling Price <span className="text-red-500">*</span></label>
                                    <input 
                                        required 
                                        type="number" 
                                        step="1" 
                                        min="0"
                                        className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none font-bold text-[#eb5202]" 
                                        value={productForm.price || ''} 
                                        onChange={e => handlePriceChange(e.target.value)} 
                                    />
                                    {(productForm.comparePrice || 0) > 0 && (productForm.price || 0) > (productForm.comparePrice || 0) && (
                                        <p className="text-[10px] text-red-500 mt-1">Warning: Price &gt; Compare Price</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Total Stock</label>
                                    <input required type="number" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: parseInt(e.target.value)})} disabled={productForm.variants && productForm.variants.length > 0} />
                                    {(productForm.variants && productForm.variants.length > 0) && <p className="text-[10px] text-gray-400 mt-1">Managed by variants</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Status</label>
                                    <select className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.status} onChange={e => setProductForm({...productForm, status: e.target.value as ProductStatus})}>
                                        <option value={ProductStatus.ACTIVE}>Active</option>
                                        <option value={ProductStatus.DEACTIVE}>Deactive</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Collection (Assignment)</label>
                                <select 
                                    className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" 
                                    value={productForm.collection} 
                                    onChange={e => {
                                        const val = e.target.value;
                                        if (val === 'Create New segments') {
                                            openCollectionModal();
                                        } else {
                                            setProductForm({...productForm, collection: val});
                                        }
                                    }}
                                >
                                    <option value="">Select Collection</option>
                                    {collections.map(c => (
                                        <option key={c.id} value={c.name}>{c.name}</option>
                                    ))}
                                    <option disabled>──────────</option>
                                    <option value="Create New segments" className="font-bold text-[#eb5202]">+ Create New Collection</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Description</label>
                                <textarea rows={4} className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} />
                            </div>
                        </div>
                      )}

                      {productFormTab === 'variants' && (
                          <div className="space-y-6">
                              <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm">
                                  <h4 className="text-xs font-bold text-gray-700 uppercase mb-3">Add Color Variant</h4>
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                                      <div className="relative" ref={colorInputRef}>
                                          <label className="block text-[10px] font-bold text-gray-500 mb-1">Color Name</label>
                                          <div className="relative">
                                            <input 
                                                type="text" 
                                                placeholder="Select or Search Color" 
                                                className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none pr-8" 
                                                value={variantColor} 
                                                onChange={e => {
                                                    setVariantColor(e.target.value);
                                                    setShowColorDropdown(true);
                                                }} 
                                                onFocus={() => setShowColorDropdown(true)}
                                            />
                                            <ChevronDown size={14} className="absolute right-2 top-3 text-gray-400 pointer-events-none"/>
                                          </div>
                                          
                                          {/* Custom Color Dropdown */}
                                          {showColorDropdown && (
                                              <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-sm shadow-lg max-h-60 overflow-y-auto z-10">
                                                  {filteredColors.length === 0 && <div className="p-2 text-xs text-gray-400">No matching colors</div>}
                                                  {filteredColors.map((c, idx) => (
                                                      <div 
                                                        key={idx} 
                                                        className="flex items-center gap-2 p-2 hover:bg-gray-50 cursor-pointer text-sm"
                                                        onClick={() => {
                                                            setVariantColor(c.name);
                                                            setShowColorDropdown(false);
                                                        }}
                                                      >
                                                          <div 
                                                            className={`w-4 h-4 rounded-full border ${c.border ? 'border-gray-200' : 'border-transparent'}`} 
                                                            style={{ background: c.isGradient ? c.code : c.code }}
                                                          />
                                                          <span className={c.isSpecial ? "font-bold text-[#eb5202]" : "text-gray-700"}>{c.name}</span>
                                                          {c.isSpecial && <span className="text-[9px] bg-orange-100 text-orange-700 px-1 rounded ml-auto">Dummy SKU</span>}
                                                      </div>
                                                  ))}
                                              </div>
                                          )}
                                      </div>
                                      <div>
                                          <label className="block text-[10px] font-bold text-gray-500 mb-1">Price Override (Optional)</label>
                                          <input type="number" step="0.01" className="w-full border border-gray-300 p-2 text-sm rounded-sm" value={variantPrice || productForm.price} onChange={e => setVariantPrice(parseFloat(e.target.value))} />
                                      </div>
                                      <div>
                                          <label className="block text-[10px] font-bold text-gray-500 mb-1">Stock</label>
                                          <input type="number" className="w-full border border-gray-300 p-2 text-sm rounded-sm" value={variantStock} onChange={e => setVariantStock(parseInt(e.target.value))} />
                                      </div>
                                      <div>
                                           <label className="block text-[10px] font-bold text-gray-500 mb-1">Variant Images (Multiple)</label>
                                           <div className="flex gap-2">
                                                <label className="cursor-pointer bg-white border border-gray-300 text-gray-600 text-xs px-2 py-2 rounded-sm flex items-center gap-2 hover:border-[#eb5202] truncate flex-1 justify-center">
                                                        <Upload size={12}/> {variantLocalFiles.length > 0 ? `${variantLocalFiles.length} files` : 'Upload'}
                                                        <input type="file" multiple className="hidden" accept="image/*" onChange={handleVariantLocalUpload} />
                                                </label>
                                                <button type="button" onClick={() => openMediaPicker('variant')} className="bg-white border border-gray-300 text-gray-600 px-2 rounded-sm hover:border-[#eb5202] flex items-center justify-center">
                                                    <ImageIcon size={14}/>
                                                </button>
                                           </div>
                                      </div>
                                  </div>
                                  
                                  {/* Variant Images Preview */}
                                  {(variantLocalFiles.length > 0 || variantSelectedMedia.length > 0) && (
                                      <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                                          {variantLocalFiles.map((file, idx) => (
                                              <div key={`local-${idx}`} className="relative w-10 h-10 border border-gray-200 rounded overflow-hidden shrink-0">
                                                  <span className="text-[8px] absolute top-0 left-0 bg-gray-200 px-1">Local</span>
                                                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[10px]">{file.name.substring(0,3)}</div>
                                                  <button type="button" onClick={() => setVariantLocalFiles(variantLocalFiles.filter((_, i) => i !== idx))} className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-0.5"><X size={8}/></button>
                                              </div>
                                          ))}
                                          {variantSelectedMedia.map((url, idx) => (
                                              <div key={`media-${idx}`} className="relative w-10 h-10 border border-gray-200 rounded overflow-hidden shrink-0">
                                                  <img src={url} className="w-full h-full object-cover" />
                                                  <button type="button" onClick={() => setVariantSelectedMedia(variantSelectedMedia.filter((_, i) => i !== idx))} className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-0.5"><X size={8}/></button>
                                              </div>
                                          ))}
                                      </div>
                                  )}

                                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
                                      <div className="text-xs text-gray-500">
                                          Preview SKU: <span className="font-mono font-bold text-gray-800">{generateVariantSku(productForm.sku, variantColor)}</span>
                                      </div>
                                      <button type="button" onClick={addVariant} className="bg-gray-800 text-white px-4 py-1.5 text-xs font-bold rounded-sm hover:bg-black flex items-center gap-1">
                                          <Plus size={12}/> Add Variant
                                      </button>
                                  </div>
                              </div>

                              <div className="border border-gray-200 rounded-sm overflow-hidden">
                                  <table className="w-full text-left text-sm">
                                      <thead className="bg-gray-100 text-[10px] font-bold uppercase text-gray-600">
                                          <tr>
                                              <th className="p-3 w-16">Img</th>
                                              <th className="p-3">SKU</th>
                                              <th className="p-3">Color</th>
                                              <th className="p-3 text-right">Price</th>
                                              <th className="p-3 text-right">Stock</th>
                                              <th className="p-3 w-10"></th>
                                          </tr>
                                      </thead>
                                      <tbody className="divide-y divide-gray-100">
                                          {productForm.variants?.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-gray-400 text-xs">No variants added yet.</td></tr>}
                                          {productForm.variants?.map((v) => (
                                              <tr key={v.id} className="bg-white">
                                                  <td className="p-3">
                                                      <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded overflow-hidden relative">
                                                          {v.images?.[0] ? (
                                                              <>
                                                                <img src={v.images[0]} className="w-full h-full object-cover"/>
                                                                {v.images.length > 1 && <span className="absolute bottom-0 right-0 bg-black/60 text-white text-[8px] px-1">+{v.images.length-1}</span>}
                                                              </>
                                                          ) : <Palette size={16} className="m-2 text-gray-400"/>}
                                                      </div>
                                                  </td>
                                                  <td className="p-3 font-mono text-xs">{v.sku}</td>
                                                  <td className="p-3 font-medium">{v.color}</td>
                                                  <td className="p-3 text-right text-gray-600">{formatCurrency(v.price)}</td>
                                                  <td className="p-3 text-right font-bold">{v.stock}</td>
                                                  <td className="p-3 text-center">
                                                      <button onClick={() => removeVariant(v.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button>
                                                  </td>
                                              </tr>
                                          ))}
                                      </tbody>
                                  </table>
                              </div>
                          </div>
                      )}

                      {productFormTab === 'seo' && (
                          <div className="space-y-4">
                              <div>
                                  <label className="block text-xs font-bold text-gray-600 mb-1">Meta Title</label>
                                  <input type="text" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.metaTitle} onChange={e => setProductForm({...productForm, metaTitle: e.target.value})} />
                              </div>
                              <div>
                                  <label className="block text-xs font-bold text-gray-600 mb-1">Meta Description</label>
                                  <textarea rows={3} className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.metaDescription} onChange={e => setProductForm({...productForm, metaDescription: e.target.value})} />
                              </div>
                              <div>
                                  <label className="block text-xs font-bold text-gray-600 mb-1">Tags (Comma separated)</label>
                                  <input type="text" placeholder="summer, cotton, sale" className="w-full border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none" value={productForm.tags?.join(', ')} onChange={e => setProductForm({...productForm, tags: e.target.value.split(',').map(t => t.trim())})} />
                              </div>
                          </div>
                      )}

                      {productFormTab === 'images' && (
                          <div className="space-y-4">
                              {/* Drag & Drop Zone */}
                              <div 
                                className={`border-2 border-dashed rounded-sm p-8 text-center transition-colors cursor-pointer ${isDragging ? 'border-[#eb5202] bg-orange-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('product-image-upload')?.click()}
                              >
                                  <input type="file" id="product-image-upload" multiple accept="image/*" className="hidden" onChange={handleFileSelect} />
                                  <UploadCloud className={`mx-auto mb-2 ${isDragging ? 'text-[#eb5202]' : 'text-gray-400'} ${isUploading ? 'animate-bounce' : ''}`} size={32} />
                                  <p className="text-sm font-medium text-gray-700">{isUploading ? 'Uploading...' : 'Click or Drag & Drop to upload images'}</p>
                                  <p className="text-xs text-gray-500 mt-1">Supports JPG, PNG, WEBP</p>
                              </div>

                              <div className="flex items-center justify-between border-b border-gray-100 pb-2 mt-4">
                                  <label className="block text-xs font-bold text-gray-600">Product Gallery (General)</label>
                                  <button type="button" onClick={() => openMediaPicker('general')} className="text-xs text-[#eb5202] font-bold hover:underline flex items-center gap-1">
                                      <ImageIcon size={12}/> Select from Media Library
                                  </button>
                              </div>

                              {/* Image Grid */}
                              {productForm.images && productForm.images.length > 0 ? (
                                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                                      {productForm.images.map((img, idx) => (
                                          <div key={idx} className="relative aspect-square bg-gray-100 rounded border border-gray-200 group">
                                              <img src={img} alt={`Product ${idx}`} className="w-full h-full object-cover rounded" />
                                              <button 
                                                type="button" 
                                                onClick={() => removeImage(idx)}
                                                className="absolute top-1 right-1 bg-white rounded-full p-1 text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                                              >
                                                  <X size={12} />
                                              </button>
                                              {idx === 0 && <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">Main</span>}
                                          </div>
                                      ))}
                                  </div>
                              ) : (
                                  <div className="text-center py-8 text-gray-400 text-sm border border-gray-100 rounded bg-gray-50">
                                      No images added yet.
                                  </div>
                              )}
                              
                              {/* Manual URL Input Fallback */}
                              <div className="pt-2 border-t border-gray-100">
                                  <label className="block text-xs font-bold text-gray-500 mb-1">Add by URL (Optional)</label>
                                  <div className="flex gap-2">
                                      <input 
                                        type="text" 
                                        placeholder="https://" 
                                        className="flex-1 border border-gray-300 p-2 text-sm rounded-sm focus:border-[#eb5202] outline-none"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                const val = e.currentTarget.value;
                                                if(val) {
                                                    setProductForm(prev => ({...prev, images: [...(prev.images || []), val]}));
                                                    e.currentTarget.value = '';
                                                }
                                            }
                                        }}
                                      />
                                  </div>
                              </div>
                          </div>
                      )}
                  </form>
                  
                  <div className="p-4 border-t border-gray-100 flex justify-end gap-2 shrink-0 bg-gray-50 rounded-b-sm">
                      <button type="button" onClick={() => setShowProductModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-sm text-sm">Cancel</button>
                      <button type="button" onClick={handleProductSubmit} className="px-6 py-2 bg-[#eb5202] text-white hover:bg-[#d44900] rounded-sm text-sm font-semibold">Save Product</button>
                  </div>
              </div>
          </div>
      )}

      {/* --- MEDIA PICKER MODAL --- */}
      {showMediaPicker && (
          <MediaPicker 
            onClose={() => setShowMediaPicker(false)} 
            onConfirm={handleMediaPickerConfirm} 
            existingImages={mediaPickerContext === 'general' ? productForm.images || [] : variantSelectedMedia}
          />
      )}
    </div>
  );
};

// --- Helper Component: Media Picker ---
const MediaPicker: React.FC<{ onClose: () => void, onConfirm: (urls: string[]) => void, existingImages: string[] }> = ({ onClose, onConfirm, existingImages }) => {
    const [mediaItems, setMediaItems] = useState<MediaFile[]>([]);
    const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

    useEffect(() => {
        // Load only images
        const allMedia = Backend.getMedia().filter(m => m.type === 'image');
        setMediaItems(allMedia);
    }, []);

    const toggleSelection = (url: string) => {
        if(selectedUrls.includes(url)) {
            setSelectedUrls(selectedUrls.filter(u => u !== url));
        } else {
            setSelectedUrls([...selectedUrls, url]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-sm w-full max-w-4xl shadow-2xl flex flex-col h-[80vh]">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                    <div>
                        <h3 className="font-semibold text-gray-800">Select Images</h3>
                        <p className="text-xs text-gray-500">{selectedUrls.length} selected</p>
                    </div>
                    <button onClick={onClose}><X size={20} className="text-gray-500" /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                        {mediaItems.map(item => {
                            const isSelected = selectedUrls.includes(item.url);
                            const isAlreadyAdded = existingImages.includes(item.url);
                            return (
                                <div 
                                    key={item.id} 
                                    onClick={() => !isAlreadyAdded && toggleSelection(item.url)}
                                    className={`relative aspect-square bg-white rounded border-2 overflow-hidden cursor-pointer group ${isAlreadyAdded ? 'opacity-50 cursor-not-allowed border-gray-200' : isSelected ? 'border-[#eb5202]' : 'border-transparent hover:border-gray-300'}`}
                                >
                                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                                    {isSelected && (
                                        <div className="absolute inset-0 bg-[#eb5202]/20 flex items-center justify-center">
                                            <div className="bg-[#eb5202] text-white rounded-full p-1"><Check size={16} /></div>
                                        </div>
                                    )}
                                    {isAlreadyAdded && (
                                         <div className="absolute inset-0 bg-gray-100/50 flex items-center justify-center">
                                            <span className="text-[10px] font-bold bg-gray-200 px-1 rounded text-gray-600">Added</span>
                                         </div>
                                    )}
                                    <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] truncate px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {item.name}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    {mediaItems.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <ImageIcon size={48} className="mb-2 opacity-20"/>
                            <p>No images found in Media Library</p>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-2 shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-sm text-sm">Cancel</button>
                    <button 
                        onClick={() => onConfirm(selectedUrls)} 
                        disabled={selectedUrls.length === 0}
                        className="px-6 py-2 bg-[#eb5202] text-white hover:bg-[#d44900] rounded-sm text-sm font-semibold disabled:opacity-50"
                    >
                        Insert {selectedUrls.length > 0 ? `(${selectedUrls.length})` : ''}
                    </button>
                </div>
            </div>
        </div>
    );
};