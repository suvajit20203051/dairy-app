import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  const totalCustomers = await prisma.user.count({
    where: { role: 'customer' }
  });
  
  // Today's date logic
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Daily Milk Sold
  const todaysEntries = await prisma.dailyEntry.findMany({
    where: { date: { equals: today } }
  });
  const dailyMilkSold = todaysEntries.reduce((sum, entry) => sum + Number(entry.milkQty || 0), 0);
  
  // Monthly Revenue Calculation (basic estimate based on current product prices)
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthlyEntries = await prisma.dailyEntry.findMany({
    where: { date: { gte: firstDayOfMonth } }
  });
  
  const products = await prisma.product.findMany();
  const milkPrice = Number(products.find(p => p.name.toLowerCase() === 'milk')?.price || 0);
  const curdPrice = Number(products.find(p => p.name.toLowerCase() === 'curd')?.price || 0);
  const paneerPrice = Number(products.find(p => p.name.toLowerCase() === 'paneer')?.price || 0);

  const monthlyRevenue = monthlyEntries.reduce((sum, entry) => {
    return sum + 
      (Number(entry.milkQty || 0) * milkPrice) + 
      (Number(entry.curdQty || 0) * curdPrice) + 
      (Number(entry.paneerQty || 0) * paneerPrice);
  }, 0);

  const recentEntries = await prisma.dailyEntry.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { user: true }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium mb-2">Total Customers</h3>
          <p className="text-3xl font-bold text-blue-600">{totalCustomers}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium mb-2">Today's Milk Sold</h3>
          <p className="text-3xl font-bold text-emerald-600">{dailyMilkSold.toFixed(1)} L</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 font-medium mb-2">Monthly Revenue (Est.)</h3>
          <p className="text-3xl font-bold text-amber-500">₹{monthlyRevenue.toFixed(2)}</p>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Recent Entries</h2>
        </div>
        <div className="p-6">
          {recentEntries.length > 0 ? (
            <div className="space-y-4">
              {recentEntries.map((entry) => (
                <div key={entry.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{entry.user.name || entry.user.username}</p>
                    <p className="text-sm text-slate-500">{new Date(entry.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">Milk: {entry.milkQty?.toString() || 0} L</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No recent entries found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
