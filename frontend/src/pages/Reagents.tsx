import { useEffect, useState } from 'react';
import axios from 'axios';

export interface Reagent {
  id: string;
  name: string;
  supplier?: string;
  catalogNumber?: string;
  productUrl?: string;
  price?: number;
  stock: number;
  minStockThreshold: number;
  expirationDate?: string;
  storagePlacement?: string;
  fileAttachments?: string;
}

const Reagents = () => {
  const [reagents, setReagents] = useState<Reagent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReagents = async () => {
      try {
        const response = await axios.get('/api/reagents');
        setReagents(response.data);
      } catch (error) {
        console.error('Error fetching reagents:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReagents();
  }, []);

  const updateStock = async (id: string, operation: 'add' | 'use') => {
    // Optimistic UI update
    setReagents(currentReagents =>
      currentReagents.map(r =>
        r.id === id
          ? { ...r, stock: r.stock + (operation === 'add' ? 1 : -1) }
          : r
      )
    );

    try {
      await axios.patch(`/api/reagents/${id}/stock`, { operation });
    } catch (error) {
      console.error('Failed to update stock:', error);
      // Revert if error (simple implementation)
      const response = await axios.get('/api/reagents');
      setReagents(response.data);
    }
  };

  const getStorageColor = (placement?: string) => {
    switch (placement) {
      case '+4°C': return 'bg-blue-100 text-blue-800';
      case '-80°C': return 'bg-indigo-100 text-indigo-800';
      case 'Liquid Nitrogen': return 'bg-cyan-100 text-cyan-800';
      case 'Room Temperature': return 'bg-green-100 text-green-800';
      case 'Acid Cabinet': return 'bg-red-100 text-red-800';
      case 'Base Cabinet': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const [formData, setFormData] = useState<Partial<Reagent>>({
    name: '', supplier: '', catalogNumber: '', productUrl: '', price: 0, stock: 0, minStockThreshold: 0, storagePlacement: '+4°C', expirationDate: '', fileAttachments: ''
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/reagents', formData);
      setReagents([...reagents, response.data]);
      setFormData({ name: '', supplier: '', catalogNumber: '', productUrl: '', price: 0, stock: 0, minStockThreshold: 0, storagePlacement: '+4°C', expirationDate: '', fileAttachments: '' });
    } catch (error) {
      console.error('Failed to create reagent:', error);
    }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold tracking-widest text-gray-900 uppercase mb-8">Lab Reagent Tracker</h2>

        {/* Simple create form */}
        <form onSubmit={handleCreate} className="mb-12 grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-6 border border-gray-200">
          <input className="border p-2" placeholder="Reagent Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <input className="border p-2" placeholder="Supplier" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})} />
          <input className="border p-2" placeholder="Catalog Number" value={formData.catalogNumber} onChange={e => setFormData({...formData, catalogNumber: e.target.value})} />
          <input className="border p-2" type="number" placeholder="Price" value={formData.price || ''} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} />
          <input className="border p-2" type="number" placeholder="Initial Stock" value={formData.stock || ''} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} />
          <input className="border p-2" type="number" placeholder="Min Threshold" value={formData.minStockThreshold || ''} onChange={e => setFormData({...formData, minStockThreshold: parseInt(e.target.value)})} />
          <input className="border p-2" placeholder="Product URL" value={formData.productUrl || ''} onChange={e => setFormData({...formData, productUrl: e.target.value})} />
          <input className="border p-2" type="date" placeholder="Expiration Date" value={formData.expirationDate || ''} onChange={e => setFormData({...formData, expirationDate: e.target.value})} />
          <input className="border p-2" placeholder="File Attachments (URLs)" value={formData.fileAttachments || ''} onChange={e => setFormData({...formData, fileAttachments: e.target.value})} />
          <select className="border p-2" value={formData.storagePlacement} onChange={e => setFormData({...formData, storagePlacement: e.target.value})}>
            <option>+4°C</option>
            <option>-80°C</option>
            <option>Liquid Nitrogen</option>
            <option>Room Temperature</option>
            <option>Acid Cabinet</option>
            <option>Base Cabinet</option>
          </select>
          <button type="submit" className="bg-black text-white px-4 py-2 uppercase tracking-widest hover:bg-gray-800 md:col-span-4">Add Reagent</button>
        </form>

        {reagents.length === 0 ? (
          <p>No reagents tracked.</p>
        ) : (
          <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 xl:grid-cols-3 xl:gap-x-8">
            {reagents.map((reagent) => {
              const isLowStock = reagent.stock <= reagent.minStockThreshold;
              return (
                <div key={reagent.id} className={`group relative border p-6 flex flex-col justify-between ${isLowStock ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}>
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{reagent.name}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStorageColor(reagent.storagePlacement)}`}>
                        {reagent.storagePlacement || 'Unspecified'}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1 mt-4">
                      <p><span className="font-semibold text-gray-900">Supplier:</span> {reagent.supplier || 'N/A'} {reagent.catalogNumber && `(${reagent.catalogNumber})`}</p>
                      {reagent.price != null && reagent.price !== 0 && <p><span className="font-semibold text-gray-900">Price:</span> ${reagent.price}</p>}
                      <p><span className="font-semibold text-gray-900">Stock:</span> {reagent.stock} <span className="text-gray-400">(Min: {reagent.minStockThreshold})</span></p>
                      {reagent.expirationDate && <p><span className="font-semibold text-gray-900">Expires:</span> {new Date(reagent.expirationDate).toLocaleDateString()}</p>}
                      {reagent.productUrl && <p><span className="font-semibold text-gray-900">Product URL:</span> <a href={reagent.productUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline">Link</a></p>}
                      {reagent.fileAttachments && <p><span className="font-semibold text-gray-900">Attachments:</span> {reagent.fileAttachments}</p>}
                    </div>
                    {isLowStock && (
                      <p className="mt-2 text-sm font-bold text-red-600">Reorder Alert: Stock low!</p>
                    )}
                  </div>
                  <div className="mt-6 flex items-center justify-between space-x-2 border-t pt-4">
                    <button
                      onClick={() => updateStock(reagent.id, 'use')}
                      className="w-full bg-white border border-gray-300 text-gray-700 px-4 py-2 text-sm uppercase tracking-widest hover:bg-gray-50"
                    >
                      -1 Use
                    </button>
                    <button
                      onClick={() => updateStock(reagent.id, 'add')}
                      className="w-full bg-black text-white px-4 py-2 text-sm uppercase tracking-widest hover:bg-gray-800"
                    >
                      +1 Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reagents;
