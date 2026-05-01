'use client';

import { useState } from 'react';
import { updateProductPrice } from '@/app/actions/product';

export default function SettingsClient({ initialProducts }: { initialProducts: any[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState<number | null>(null);

  const handleUpdate = async (id: number, price: number) => {
    setLoading(id);
    try {
      await updateProductPrice(id, price);
      alert('Price updated successfully!');
    } catch (err) {
      alert('Failed to update price');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden max-w-2xl">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-xl font-semibold text-slate-800">Product Pricing</h2>
        <p className="text-slate-500 mt-1">Set the base prices for billing calculation.</p>
      </div>

      <div className="p-6 space-y-6">
        {products.map(product => (
          <div key={product.id} className="flex items-center justify-between border-b border-slate-50 pb-4 last:border-0 last:pb-0">
            <div>
              <p className="font-medium text-slate-800 capitalize">{product.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-500">₹</span>
              <input 
                type="number" 
                step="0.01" 
                value={products.find(p => p.id === product.id)?.price || ''}
                onChange={e => setProducts(products.map(p => p.id === product.id ? { ...p, price: parseFloat(e.target.value) } : p))}
                className="w-24 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-right"
              />
              <button 
                onClick={() => handleUpdate(product.id, products.find(p => p.id === product.id)?.price || 0)}
                disabled={loading === product.id}
                className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading === product.id ? 'Saving...' : 'Update'}
              </button>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <p className="text-slate-500">No products found. Please seed the database.</p>
        )}
      </div>
    </div>
  );
}
