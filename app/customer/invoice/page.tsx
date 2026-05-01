import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import InvoiceClient from './InvoiceClient';

export default async function InvoicePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const user = await prisma.user.findUnique({
    where: { id: parseInt(session.user.id) }
  });

  const entries = await prisma.dailyEntry.findMany({
    where: { 
      userId: parseInt(session.user.id),
      date: { gte: firstDayOfMonth }
    },
    orderBy: { date: 'asc' }
  });

  const products = await prisma.product.findMany();
  
  // Create an object with basic user details, entries, and products to pass to client
  const invoiceData = {
    user: { name: user?.name, phone: user?.phone, address: user?.address },
    entries: entries.map(e => ({
      id: e.id,
      date: new Date(e.date).toISOString(),
      milkQty: Number(e.milkQty || 0),
      curdQty: Number(e.curdQty || 0),
      paneerQty: Number(e.paneerQty || 0),
    })),
    prices: {
      milk: Number(products.find(p => p.name.toLowerCase() === 'milk')?.price || 0),
      curd: Number(products.find(p => p.name.toLowerCase() === 'curd')?.price || 0),
      paneer: Number(products.find(p => p.name.toLowerCase() === 'paneer')?.price || 0),
    },
    monthName: today.toLocaleString('default', { month: 'long', year: 'numeric' })
  };

  return <InvoiceClient data={invoiceData} />;
}
