import { getProducts } from '@/app/actions/product';
import SettingsClient from './SettingsClient';

export default async function SettingsPage() {
  const products = await getProducts();
  
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Settings</h1>
      <SettingsClient initialProducts={products} />
    </div>
  );
}
