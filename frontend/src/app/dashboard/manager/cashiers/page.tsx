'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function CashierFolios() {
    const { user, token } = useAuth();
    const router = useRouter();

    const [cashiers, setCashiers] = useState<any[]>([]);

    useEffect(() => {
        if (user && user.role !== 'MANAGER') {
            router.push('/login');
        } else if (token) {
            fetch('http://127.0.0.1:8000/api/users/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    const users = Array.isArray(data) ? data : [];
                    setCashiers(users.filter((u: any) => u.role === 'CASHIER'));
                })
                .catch(console.error);
        }
    }, [user, token, router]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Cashiers</h1>
                    <p className="text-muted-foreground">Manage cashiers for your branch.</p>
                </div>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Username</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Email</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Full Name</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cashiers.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-muted-foreground">No cashiers found in this branch.</td>
                            </tr>
                        ) : Array.isArray(cashiers) && cashiers.map((c: any) => (
                            <tr key={c.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-medium">{c.username}</td>
                                <td className="py-4 px-4 text-muted-foreground">{c.email || 'N/A'}</td>
                                <td className="py-4 px-4">{c.first_name} {c.last_name}</td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${c.is_active ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                                        {c.is_active ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
