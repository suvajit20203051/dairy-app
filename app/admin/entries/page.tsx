import { getCustomers } from '@/app/actions/customer';
import { getDailyEntries } from '@/app/actions/entry';
import EntryClient from './EntryClient';

export default async function EntriesPage() {
  const customers = await getCustomers();
  const entries = await getDailyEntries();
  
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Daily Entries</h1>
      <EntryClient customers={customers} initialEntries={entries} />
    </div>
  );
}
