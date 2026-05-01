import { getCustomers } from '@/app/actions/customer';
import CustomerClient from './CustomerClient';

export default async function CustomersPage() {
  const customers = await getCustomers();
  
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Manage Customers</h1>
      <CustomerClient initialCustomers={customers} />
    </div>
  );
}
