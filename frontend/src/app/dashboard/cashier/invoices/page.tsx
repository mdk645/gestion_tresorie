'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Invoices() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [invoices, setInvoices] = useState<any[]>([]);

    useEffect(() => {
        if (user && user.role !== 'CASHIER') {
            router.push('/login');
        }

        if (token) {
            fetch('http://127.0.0.1:8000/api/invoices/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setInvoices(data))
                .catch(console.error);
        }
    }, [user, token, router]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Invoices</h1>
                    <p className="text-muted-foreground">Manage client and supplier invoices.</p>
                </div>
                <button className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift flex gap-2 items-center">
                    <span>➕</span> New Invoice
                </button>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Reference</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Entity</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Amount</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Due Date</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">No invoices generated.</td>
                            </tr>
                        ) : Array.isArray(invoices) && invoices.map((inv: any) => (
                            <tr key={inv.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-mono text-sm">{inv.reference || `#${inv.id}`}</td>
                                <td className="py-4 px-4">{inv.entity_name}</td>
                                <td className="py-4 px-4 font-semibold">${inv.amount}</td>
                                <td className="py-4 px-4 text-muted-foreground">{new Date(inv.due_date).toLocaleDateString()}</td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${inv.status === 'PAID' ? 'text-green-600 bg-green-50' : 'text-yellow-600 bg-yellow-50'}`}>
                                        {inv.status}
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
