'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ManagerTransactions() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[]>([]);

    useEffect(() => {
        if (user && user.role !== 'MANAGER') {
            router.push('/login');
        }

        if (token) {
            fetch('http://127.0.0.1:8000/api/transactions/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setTransactions(data))
                .catch(console.error);
        }
    }, [user, token, router]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Branch Transactions</h1>
                    <p className="text-muted-foreground">View all cash-in and cash-out operations for your branch.</p>
                </div>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Date</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Type</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Category</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Amount</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Cashier</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">No transactions recorded yet.</td>
                            </tr>
                        ) : Array.isArray(transactions) && transactions.map((t: any) => (
                            <tr key={t.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-mono text-sm">{new Date(t.date).toLocaleDateString()}</td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${t.type === 'CASH_IN' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                                        {t.type}
                                    </span>
                                </td>
                                <td className="py-4 px-4">{t.category_name}</td>
                                <td className="py-4 px-4 font-semibold">${t.amount}</td>
                                <td className="py-4 px-4 text-muted-foreground">{t.created_by_username}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
