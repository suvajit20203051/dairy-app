'use client';

import { useState } from 'react';
import { addDailyEntry, updateDailyEntry, deleteDailyEntry } from '@/app/actions/entry';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function EntryClient({ customers, initialEntries }: { customers: any[], initialEntries: any[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Default to today's date
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({ userId: '', date: today, milkQty: '', curdQty: '', paneerQty: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOpenModal = (entry?: any) => {
    if (entry) {
      setEditingId(entry.id);
      setFormData({ 
        userId: entry.userId.toString(), 
        date: new Date(entry.date).toISOString().split('T')[0], 
        milkQty: entry.milkQty?.toString() || '', 
        curdQty: entry.curdQty?.toString() || '', 
        paneerQty: entry.paneerQty?.toString() || '' 
      });
    } else {
      setEditingId(null);
      setFormData({ userId: customers[0]?.id.toString() || '', date: today, milkQty: '', curdQty: '', paneerQty: '' });
    }
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.userId) return setError('Please select a customer');
    
    setLoading(true);
    setError('');
    try {
      if (editingId) {
        await updateDailyEntry(editingId, formData);
      } else {
        await addDailyEntry(formData);
      }
      setIsModalOpen(false);
      window.location.reload();
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      await deleteDailyEntry(id);
      window.location.reload();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-800">Entry Logs</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={18} /> New Entry
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-4 font-medium text-slate-500">Date</th>
              <th className="p-4 font-medium text-slate-500">Customer</th>
              <th className="p-4 font-medium text-slate-500">Milk (L)</th>
              <th className="p-4 font-medium text-slate-500">Curd (Kg)</th>
              <th className="p-4 font-medium text-slate-500">Paneer (Kg)</th>
              <th className="p-4 font-medium text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(entry => (
              <tr key={entry.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                <td className="p-4 text-slate-800 font-medium">{new Date(entry.date).toLocaleDateString()}</td>
                <td className="p-4 text-slate-800">{entry.user.name}</td>
                <td className="p-4 text-slate-500">{entry.milkQty?.toString() || '-'}</td>
                <td className="p-4 text-slate-500">{entry.curdQty?.toString() || '-'}</td>
                <td className="p-4 text-slate-500">{entry.paneerQty?.toString() || '-'}</td>
                <td className="p-4 flex gap-3">
                  <button onClick={() => handleOpenModal(entry)} className="text-blue-600 hover:text-blue-800 p-1">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(entry.id)} className="text-red-600 hover:text-red-800 p-1">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">No entries found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Entry' : 'New Daily Entry'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Customer</label>
                  <select disabled={!!editingId} required value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-100">
                    <option value="">Select...</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Milk Quantity (Liters)</label>
                <input type="number" step="0.1" value={formData.milkQty} onChange={e => setFormData({...formData, milkQty: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0.0" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Curd (Kg) <span className="text-xs text-slate-400">Optional</span></label>
                  <input type="number" step="0.1" value={formData.curdQty} onChange={e => setFormData({...formData, curdQty: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0.0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Paneer (Kg) <span className="text-xs text-slate-400">Optional</span></label>
                  <input type="number" step="0.1" value={formData.paneerQty} onChange={e => setFormData({...formData, paneerQty: e.target.value})} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0.0" />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={loading} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors disabled:opacity-50">
                  {loading ? 'Saving...' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
