'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = session?.user?.role === 'admin';

  const adminLinks = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/customers', label: 'Customers' },
    { href: '/admin/entries', label: 'Daily Entries' },
    { href: '/admin/settings', label: 'Settings' },
  ];

  const customerLinks = [
    { href: '/customer', label: 'Dashboard' },
    { href: '/customer/invoice', label: 'Invoices' },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <>
      {/* Mobile Topbar */}
      <div className="md:hidden bg-slate-900 text-white flex justify-between items-center p-4 sticky top-0 z-20">
        <h2 className="text-xl font-bold text-blue-400">Dairy Manager</h2>
        <button onClick={() => setIsOpen(!isOpen)} className="text-white focus:outline-none">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40
        w-64 bg-slate-900 text-white min-h-screen flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 hidden md:block">
          <h2 className="text-2xl font-bold text-blue-400">Dairy Manager</h2>
        </div>
        
        <nav className="flex-1 mt-6 md:mt-0 pt-6 md:pt-0">
          <ul className="space-y-2 px-4">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-700 mt-auto">
          <div className="mb-4 px-2">
            <p className="text-sm text-slate-400">Logged in as:</p>
            <p className="font-medium truncate">{session?.user?.name || session?.user?.username}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
