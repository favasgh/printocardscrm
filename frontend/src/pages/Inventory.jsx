import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Layers, Search, Plus, Filter, AlertTriangle, ArrowUpDown,
  Building2, CheckCircle2, ChevronRight, X, Sparkles, Tag, ShieldAlert
} from 'lucide-react';

export default function Inventory() {
  const { user, hasPermission } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Stock Adjustment State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustType, setAdjustType] = useState('STOCK_ADJUSTMENT');
  const [adjustNotes, setAdjustNotes] = useState('');

  // Add Product State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    brand: 'Printo Cards and Technologies',
    category: 'PVC Blank Cards',
    unit: 'PCS',
    sellingPrice: '',
    costPrice: '',
    currentStock: '',
    reorderLevel: 500
  });

  const isAccountsOrAdmin =
    user?.roleId?.code === 'SUPER_ADMIN' ||
    user?.roleId?.code === 'ADMIN' ||
    user?.departmentId?.code === 'ACCOUNTS' ||
    user?.departmentId?.code === 'MGMT';

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, brandFilter, lowStockOnly, search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = { search };
      if (categoryFilter) params.category = categoryFilter;
      if (brandFilter) params.brand = brandFilter;
      if (lowStockOnly) params.lowStockOnly = 'true';

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    try {
      const res = await api.post(`/products/${selectedProduct._id}/adjust-stock`, {
        adjustmentQuantity: Number(adjustQty),
        type: adjustType,
        notes: adjustNotes
      });
      if (res.data.success) {
        setAdjustModalOpen(false);
        setAdjustQty('');
        setAdjustNotes('');
        fetchProducts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to adjust stock');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/products', formData);
      if (res.data.success) {
        setAddModalOpen(false);
        setFormData({
          sku: '',
          name: '',
          brand: 'Printo Cards and Technologies',
          category: 'PVC Blank Cards',
          unit: 'PCS',
          sellingPrice: '',
          costPrice: '',
          currentStock: '',
          reorderLevel: 500
        });
        fetchProducts();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create product');
    }
  };

  return (
    <div className="space-y-6">

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold font-heading text-slate-800 dark:text-white flex items-center gap-2">
            Products & Card Inventory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            CR80/CR79 cards, RFID, MIFARE, Evolis/Zebra ribbons, printers & warehouse stock levels
          </p>
        </div>

        {hasPermission('inventory', 'create') && (
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-3.5 py-2 bg-printo-orange hover:bg-printo-orange-hover text-white text-xs font-semibold rounded-xl shadow-sm flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Add Product SKU
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by SKU, name, or category..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-1 focus:ring-printo-orange"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Categories</option>
          <option value="PVC Blank Cards">PVC Blank Cards</option>
          <option value="Smart Cards (MIFARE 1K/4K)">Smart Cards (MIFARE)</option>
          <option value="RFID Cards (125KHz)">RFID Cards (125KHz)</option>
          <option value="Card Printers">Card Printers</option>
          <option value="Printer Ribbons">Printer Ribbons</option>
          <option value="Custom Lanyards">Custom Lanyards</option>
          <option value="Card Holders">Card Holders</option>
          <option value="Yoyo Reels">Yoyo Reels</option>
        </select>

        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 outline-none"
        >
          <option value="">All Brands</option>
          <option value="Printo Cards and Technologies">Printo Cards and Technologies</option>
          <option value="Evolis">Evolis</option>
          <option value="Zebra">Zebra</option>
        </select>

        <button
          onClick={() => setLowStockOnly(!lowStockOnly)}
          className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${lowStockOnly
              ? 'bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-950/40'
              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Low Stock Alerts</span>
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">SKU & Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Unit Price</th>
                {isAccountsOrAdmin && <th className="py-3 px-4 text-slate-500">Cost Price</th>}
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {products.map((p) => {
                const isLow = p.currentStock <= p.reorderLevel;
                return (
                  <tr key={p._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-white">{p.name}</div>
                      <div className="text-[10px] font-mono text-printo-orange font-semibold">{p.sku}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{p.category}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {p.brand}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      ₹{p.sellingPrice.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">/ {p.unit}</span>
                      {p.slabPricing?.length > 0 && (
                        <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                          Slabs: ₹{p.slabPricing[p.slabPricing.length - 1].price} for {p.slabPricing[p.slabPricing.length - 1].minQty}+
                        </div>
                      )}
                    </td>
                    {isAccountsOrAdmin && (
                      <td className="py-3 px-4 font-mono font-bold text-slate-500">
                        ₹{p.costPrice ? p.costPrice.toLocaleString() : '-'}
                      </td>
                    )}
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800 dark:text-white font-mono">
                        {p.currentStock.toLocaleString()} {p.unit}
                      </span>
                      <div className="text-[10px] text-slate-400">Reorder at {p.reorderLevel}</div>
                    </td>
                    <td className="py-3 px-4">
                      {isLow ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 flex items-center gap-1 w-max">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 flex items-center gap-1 w-max">
                          <CheckCircle2 className="w-3 h-3" /> In Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedProduct(p);
                          setAdjustModalOpen(true);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold text-printo-orange hover:bg-orange-50 rounded-lg transition"
                      >
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADJUST STOCK MODAL */}
      {adjustModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
                  Adjust Inventory Stock
                </h3>
                <p className="text-xs text-slate-400">{selectedProduct.name} ({selectedProduct.sku})</p>
              </div>
              <button onClick={() => setAdjustModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs flex justify-between items-center">
                <span className="text-slate-400">Current Warehouse Stock:</span>
                <span className="font-bold text-slate-800 dark:text-white font-mono">
                  {selectedProduct.currentStock} {selectedProduct.unit}
                </span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Adjustment Type</label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                >
                  <option value="STOCK_ADJUSTMENT">Stock Intake / Stock Count Adjustment</option>
                  <option value="PURCHASE_RECEIPT">Vendor Purchase Goods Receipt (GRN)</option>
                  <option value="PRODUCTION_CONSUMPTION">Production Floor Raw Material Consumption</option>
                  <option value="RETURN">Customer Return / Replacement</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Adjustment Quantity (+ to add, - to reduce)
                </label>
                <input
                  type="number"
                  required
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="e.g. +500 or -200"
                  className="w-full mt-1 p-2 text-xs font-mono font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Movement Notes</label>
                <input
                  type="text"
                  required
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="e.g. Received new shipment from warehouse"
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Post Stock Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Create New Product Master
            </h3>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g. CR80-WHT-076"
                    className="w-full mt-1 p-2 text-xs font-mono uppercase bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Brand</label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  >
                    <option value="Printo Cards and Technologies">Printo Cards and Technologies</option>
                    <option value="Evolis">Evolis</option>
                    <option value="Zebra">Zebra</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full mt-1 p-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    className="w-full mt-1 p-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Cost Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    className="w-full mt-1 p-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-printo-orange text-white rounded-xl shadow-md"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
