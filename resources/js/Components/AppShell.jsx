import { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { LayoutDashboard, ShoppingCart, Package, Tags, FileText, Users, LogOut, Menu, X, Settings, Clock } from 'lucide-react';
import ShiftWidget from './ShiftWidget';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Produk', icon: Package },
  { href: '/admin/categories', label: 'Kategori', icon: Tags },
  { href: '/admin/reports', label: 'Laporan', icon: FileText },
  { href: '/admin/users', label: 'Pengguna', icon: Users },
  { href: '/admin/shifts', label: 'Shift Kasir', icon: Clock },
  { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
];

const allLinks = [
  { href: '/pos', label: 'Kasir (POS)', icon: ShoppingCart },
  ...adminLinks,
];

export default function AppShell({ children }) {
  const { auth, url } = usePage().props;
  const pathname = usePage().url.split('?')[0];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const isAdmin = auth?.user?.role === 'admin';

  const links = isAdmin ? allLinks : [{ href: '/pos', label: 'Kasir (POS)', icon: ShoppingCart }];

  function handleLogout(e) {
    e.preventDefault();
    router.post('/logout');
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Desktop */}
      <aside className={`hidden md:flex flex-col bg-white border-r border-gray-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
        <div className="p-4 border-b border-gray-200 flex items-center justify-between h-16">
          {!collapsed && (
            <div>
              <h1 className="text-xl font-bold text-[#1D6DE5]">ForCash</h1>
              <p className="text-xs text-gray-400">POS System</p>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
            <Menu size={20} />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                title={collapsed ? link.label : undefined}
                className={`group flex items-center rounded-lg text-sm font-medium transition-colors ${
                  collapsed ? 'justify-center px-3 py-2' : 'gap-3 px-3 py-2'
                } ${active ? 'bg-[#EBF3FF] text-[#1D6DE5]' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Icon size={18} />
                {!collapsed && link.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <ShiftWidget collapsed={collapsed} />
          <div className={`flex items-center mb-3 ${collapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="w-8 h-8 rounded-full bg-[#1D6DE5] text-white flex items-center justify-center text-sm font-bold shrink-0">
              {auth?.user?.name?.[0] || 'U'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{auth?.user?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{auth?.user?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            title={collapsed ? 'Keluar' : undefined}
            className={`flex items-center text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors ${collapsed ? 'justify-center w-full py-2' : 'gap-2 w-full px-3 py-2'}`}
          >
            <LogOut size={16} />
            {!collapsed && 'Keluar'}
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-[#1D6DE5]">ForCash</h1>
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>
        {mobileOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 p-3 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
            >
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        )}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
