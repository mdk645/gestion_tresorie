'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Settings() {
    const { user, token } = useAuth();
    const router = useRouter();

    const [categories, setCategories] = useState<any[]>([]);
    const [taxes, setTaxes] = useState<any[]>([]);

    const [newCatName, setNewCatName] = useState('');
    const [newCatType, setNewCatType] = useState('INCOME');

    const [newTaxName, setNewTaxName] = useState('');
    const [newTaxPercent, setNewTaxPercent] = useState('');

    const fetchData = () => {
        if (token) {
            fetch('http://127.0.0.1:8000/api/categories/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setCategories(data))
                .catch(console.error);

            fetch('http://127.0.0.1:8000/api/taxes/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setTaxes(data))
                .catch(console.error);
        }
    };

    useEffect(() => {
        if (user && user.role !== 'SUPERADMIN') {
            router.push('/login');
        }
        fetchData();
    }, [user, token, router]);

    const handleCreateCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        try {
            await fetch('http://127.0.0.1:8000/api/categories/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name: newCatName, type: newCatType })
            });
            setNewCatName('');
            fetchData();
        } catch (err) { console.error(err); }
    };

    const handleCreateTax = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        try {
            await fetch('http://127.0.0.1:8000/api/taxes/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name: newTaxName, percentage: newTaxPercent, active: true })
            });
            setNewTaxName('');
            setNewTaxPercent('');
            fetchData();
        } catch (err) { console.error(err); }
    };

    return (
        <div className="space-y-6 relative">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">System Settings</h1>
                <p className="text-muted-foreground">Configure global categories and taxes used by cashiers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Categories Section */}
                <div className="glass p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-4">Categories</h2>
                    <form onSubmit={handleCreateCategory} className="flex gap-2 mb-6">
                        <input required value={newCatName} onChange={e => setNewCatName(e.target.value)} type="text" placeholder="Category Name" className="flex-1 px-3 py-2 rounded-lg border border-border" />
                        <select value={newCatType} onChange={e => setNewCatType(e.target.value)} className="px-3 py-2 rounded-lg border border-border">
                            <option value="INCOME">Income</option>
                            <option value="EXPENSE">Expense</option>
                        </select>
                        <button type="submit" className="bg-primary text-white px-4 rounded-lg font-medium">Add</button>
                    </form>
                    <ul className="space-y-2">
                        {Array.isArray(categories) && categories.map((c: any) => (
                            <li key={c.id} className="flex justify-between items-center p-3 border border-border/50 rounded-lg">
                                <span className="font-medium">{c.name}</span>
                                <span className={`text-xs px-2 py-1 rounded ${c.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.type}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Taxes Section */}
                <div className="glass p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-4">Tax Rates</h2>
                    <form onSubmit={handleCreateTax} className="flex gap-2 mb-6">
                        <input required value={newTaxName} onChange={e => setNewTaxName(e.target.value)} type="text" placeholder="Tax Name (e.g VAT)" className="flex-1 px-3 py-2 rounded-lg border border-border" />
                        <input required value={newTaxPercent} onChange={e => setNewTaxPercent(e.target.value)} type="number" step="0.01" placeholder="%" className="w-20 px-3 py-2 rounded-lg border border-border" />
                        <button type="submit" className="bg-primary text-white px-4 rounded-lg font-medium">Add</button>
                    </form>
                    <ul className="space-y-2">
                        {Array.isArray(taxes) && taxes.map((t: any) => (
                            <li key={t.id} className="flex justify-between items-center p-3 border border-border/50 rounded-lg">
                                <span className="font-medium">{t.name}</span>
                                <span className="text-sm font-bold">{t.percentage}%</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
