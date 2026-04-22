'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ManagerFolios() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [folios, setFolios] = useState<any[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [openingBalance, setOpeningBalance] = useState('');

    const fetchFolios = () => {
        if (token) {
            fetch('http://127.0.0.1:8000/api/folios/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setFolios(Array.isArray(data) ? data : []))
                .catch(console.error);
        }
    };

    useEffect(() => {
        if (user && user.role !== 'MANAGER') {
            router.push('/login');
        }

        fetchFolios();
    }, [user, token, router]);

    const handleOpenFolio = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        try {
            const res = await fetch('http://127.0.0.1:8000/api/folios/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    opening_balance: openingBalance || 0
                })
            });

            if (res.ok) {
                setIsMenuOpen(false);
                setOpeningBalance('');
                fetchFolios();
            } else {
                alert('Failed to open folio');
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Branch Folios</h1>
                    <p className="text-muted-foreground">Monitor and verify daily cash operations for your branch.</p>
                </div>
                <button
                    onClick={() => setIsMenuOpen(true)}
                    className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift flex gap-2 items-center"
                >
                    <span>➕</span> Open New Folio
                </button>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">ID</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Cashier</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Status</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Opened</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {folios.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">No folios found for this branch.</td>
                            </tr>
                        ) : Array.isArray(folios) && folios.map((f: any) => (
                            <tr key={f.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-medium">#{f.id}</td>
                                <td className="py-4 px-4">{f.opened_by_username}</td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${f.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                                        f.status === 'CLOSED' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                        {f.status}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-muted-foreground">{new Date(f.opened_at).toLocaleDateString()}</td>
                                <td className="py-4 px-4 text-right">
                                    <button className="text-primary hover:underline text-sm font-medium">
                                        {f.status === 'CLOSED' ? 'Verify' : 'View'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isMenuOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-border">
                        <h2 className="text-2xl font-bold mb-6 text-foreground">Open New Folio</h2>
                        <form onSubmit={handleOpenFolio} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Opening Balance (Optional)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={openingBalance}
                                    onChange={(e) => setOpeningBalance(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g 150.00"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 rounded-xl text-foreground font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 rounded-xl text-white font-medium bg-primary hover:bg-blue-600 shadow-lg shadow-primary/30 transition-all hover-lift"
                                >
                                    Open Folio
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
