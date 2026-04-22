'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    if (!user) return null;

    const links = [
        { name: 'Dashboard', href: `/dashboard/${user.role.toLowerCase()}`, icon: '📊' },
        // SuperAdmin Links
        ...(user.role === 'SUPERADMIN' ? [
            { name: 'Branches', href: '/dashboard/admin/branches', icon: '🏢' },
            { name: 'Users', href: '/dashboard/admin/users', icon: '👥' },
            { name: 'Settings', href: '/dashboard/admin/settings', icon: '⚙️' },
            { name: 'Audit Logs', href: '/dashboard/admin/logs', icon: '🛡️' },
        ] : []),
        // Manager Links
        ...(user.role === 'MANAGER' ? [
            { name: 'Folios', href: '/dashboard/manager/folios', icon: '📁' },
            { name: 'Transactions', href: '/dashboard/manager/transactions', icon: '💸' },
            { name: 'Cashiers', href: '/dashboard/manager/cashiers', icon: '👩‍💼' },
        ] : []),
        // Cashier Links
        ...(user.role === 'CASHIER' ? [
            { name: 'My Folio', href: '/dashboard/cashier/folio', icon: '🧾' },
            { name: 'New Transaction', href: '/dashboard/cashier/transaction', icon: '➕' },
            { name: 'Invoices', href: '/dashboard/cashier/invoices', icon: '📄' },
        ] : []),
    ];

    return (
        <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-border h-screen sticky top-0 flex flex-col shadow-xl">
            <div className="p-6 border-b border-border/50">
                <h2 className="text-2xl font-bold tracking-tight text-gradient">NexaSoft</h2>
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-semibold">Treasury Portal</p>
            </div>

            <div className="px-6 py-4 border-b border-border/50 bg-primary/5">
                <p className="font-semibold text-foreground truncate">{user.username}</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/20 text-primary mt-1">
                    {user.role}
                </span>
                {user.branch_name && (
                    <p className="text-xs text-muted-foreground mt-1 truncate">📍 {user.branch_name}</p>
                )}
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {links.map((link) => {
                    const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                    return (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                                    : 'text-foreground/80 hover:bg-primary/10 hover:text-primary'
                                }`}
                        >
                            <span className="text-xl">{link.icon}</span>
                            <span className="font-medium text-sm">{link.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-border/50">
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-colors duration-200 font-medium text-sm"
                >
                    <span>🚪</span> Logout
                </button>
            </div>
        </aside>
    );
}
