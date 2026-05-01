import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export default async function CustomerDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) return null;

  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const entries = await prisma.dailyEntry.findMany({
    where: { 
      userId: parseInt(session.user.id),
      date: { gte: firstDayOfMonth }
    },
    orderBy: { date: 'desc' }
  });

  const products = await prisma.product.findMany();
  const milkPrice = Number(products.find(p => p.name.toLowerCase() === 'milk')?.price || 0);
  const curdPrice = Number(products.find(p => p.name.toLowerCase() === 'curd')?.price || 0);
  const paneerPrice = Number(products.find(p => p.name.toLowerCase() === 'paneer')?.price || 0);

  const totalMilk = entries.reduce((sum, entry) => sum + Number(entry.milkQty || 0), 0);
  
  const totalBill = entries.reduce((sum, entry) => {
    return sum + 
      (Number(entry.milkQty || 0) * milkPrice) + 
      (Number(entry.curdQty || 0) * curdPrice) + 
      (Number(entry.paneerQty || 0) * paneerPrice);
  }, 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Welcome, {session.user.name || session.user.username}</h1>
        <Link 
          href="/customer/invoice"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
        >
          <FileText size={18} /> View Invoice
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium mb-2">This Month's Milk</h3>
          <p className="text-3xl font-bold text-blue-600">{totalMilk.toFixed(1)} L</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium mb-2">Current Bill (Est.)</h3>
          <p className="text-3xl font-bold text-amber-500">₹{totalBill.toFixed(2)}</p>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">This Month's Entries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="p-4 font-medium text-slate-500">Date</th>
                <th className="p-4 font-medium text-slate-500">Milk (L)</th>
                <th className="p-4 font-medium text-slate-500">Curd (Kg)</th>
                <th className="p-4 font-medium text-slate-500">Paneer (Kg)</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(entry => (
                <tr key={entry.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="p-4 text-slate-800 font-medium">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="p-4 text-slate-500">{entry.milkQty?.toString() || '-'}</td>
                  <td className="p-4 text-slate-500">{entry.curdQty?.toString() || '-'}</td>
                  <td className="p-4 text-slate-500">{entry.paneerQty?.toString() || '-'}</td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">No entries this month.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
