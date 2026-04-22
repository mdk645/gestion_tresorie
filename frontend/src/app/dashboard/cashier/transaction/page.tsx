'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function NewTransaction() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [activeFolio, setActiveFolio] = useState<any>(null);
    const [categories, setCategories] = useState<any[]>([]);

    const [type, setType] = useState('CASH_IN');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');

    useEffect(() => {
        if (user && user.role !== 'CASHIER') {
            router.push('/login');
        } else if (token && user) {
            // Find open folio
            fetch('http://127.0.0.1:8000/api/folios/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    const folios = Array.isArray(data) ? data : [];
                    const open = folios.find((f: any) => f.status === 'OPEN' && f.opened_by_username === user.username);
                    setActiveFolio(open || null);
                })
                .catch(console.error);

            // Fetch categories
            fetch('http://127.0.0.1:8000/api/categories/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setCategories(Array.isArray(data) ? data : []))
                .catch(console.error);
        }
    }, [user, token, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !activeFolio) {
            alert('No active folio found to record this transaction.');
            return;
        }

        try {
            const parsedAmount = parseFloat(amount || '0');
            const res = await fetch('http://127.0.0.1:8000/api/transactions/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    folio: activeFolio.id,
                    amount: parsedAmount,
                    type,
                    category: categoryId || null,
                    tax_amount: 0.00,
                    net_amount: parsedAmount
                })
            });

            if (res.ok) {
                alert('Transaction saved successfully.');
                setAmount('');
                setCategoryId('');
            } else {
                alert('Failed to save transaction');
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Record Transaction</h1>
                    <p className="text-muted-foreground">Log a new cash-in or cash-out flow.</p>
                </div>
            </div>

            <div className="glass p-8 rounded-2xl w-full max-w-2xl mx-auto">
                {!activeFolio ? (
                    <div className="text-center text-red-500 py-8">
                        <p className="text-lg font-bold">⚠️ Cannot Record Transaction</p>
                        <p>You must open a Folio first before recording operations.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex justify-between items-center">
                            <span className="font-semibold text-primary">Active Folio</span>
                            <span className="font-bold">#{activeFolio.id}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Type</label>
                                <select value={type} onChange={e => setType(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-white/50 dark:bg-gray-800">
                                    <option value="CASH_IN">Cash In (+)</option>
                                    <option value="CASH_OUT">Cash Out (-)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold">Amount</label>
                                <input required value={amount} onChange={e => setAmount(e.target.value)} type="number" step="0.01" className="w-full px-4 py-3 rounded-xl border border-border bg-white/50 dark:bg-gray-800" placeholder="0.00" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold">Category</label>
                            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-white/50 dark:bg-gray-800">
                                <option value="">Select Category (Optional)</option>
                                {categories.filter((c: any) => c.type === type).map((c: any) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 rounded-xl shadow-lg shadow-primary/30 transition-all hover-lift">
                            Save Transaction
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
