'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function MyFolio() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [activeFolio, setActiveFolio] = useState<any>(null);
    const [openingBalance, setOpeningBalance] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const fetchActiveFolio = () => {
        if (token && user) {
            fetch('http://127.0.0.1:8000/api/folios/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    const folios = Array.isArray(data) ? data : [];
                    // Find an open folio created by this cashier
                    const open = folios.find((f: any) => f.status === 'OPEN' && f.opened_by_username === user.username);
                    setActiveFolio(open || null);
                })
                .catch(console.error);
        }
    };

    useEffect(() => {
        if (user && user.role !== 'CASHIER') {
            router.push('/login');
        } else {
            fetchActiveFolio();
        }
    }, [user, token, router]);

    const handleOpenFolio = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;
        try {
            const res = await fetch('http://127.0.0.1:8000/api/folios/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ opening_balance: openingBalance || 0 })
            });
            if (res.ok) {
                setIsMenuOpen(false);
                setOpeningBalance('');
                fetchActiveFolio();
            } else {
                alert('Failed to open folio');
            }
        } catch (err) { console.error(err); }
    };

    const handleCloseFolio = async () => {
        if (!token || !activeFolio) return;
        const confirmClose = window.confirm("Are you sure you want to close this folio for the day?");
        if (!confirmClose) return;

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/folios/${activeFolio.id}/`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: 'CLOSED', closed_at: new Date().toISOString() })
            });
            if (res.ok) {
                alert('Folio closed successfully.');
                fetchActiveFolio();
            } else {
                alert('Failed to close folio');
            }
        } catch (err) { console.error(err); }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Current Folio</h1>
                    <p className="text-muted-foreground">Manage your currently active shift folio.</p>
                </div>
                {activeFolio ? (
                    <button onClick={handleCloseFolio} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-red-500/30 transition-all hover-lift">
                        Close Folio
                    </button>
                ) : (
                    <button onClick={() => setIsMenuOpen(true)} className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift flex gap-2 items-center">
                        <span>➕</span> Open Folio
                    </button>
                )}
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                {activeFolio ? (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-border/50 pb-6">
                            <div>
                                <h2 className="text-2xl font-bold">Folio #{activeFolio.id}</h2>
                                <p className="text-muted-foreground">Opened at: {new Date(activeFolio.opened_at).toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Status</p>
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-700">
                                    ACTIVE
                                </span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Opening Balance</p>
                                <p className="text-3xl font-bold">${activeFolio.opening_balance}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Current Transactions</p>
                                <p className="text-3xl font-bold">{activeFolio.transactions ? activeFolio.transactions.length : 0}</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground py-12">
                        <span className="text-4xl block mb-4">💤</span>
                        <p className="text-lg font-medium text-foreground">No active folio.</p>
                        <p className="text-sm mt-2 max-w-sm mx-auto">You must open a new folio to start recording transactions for this shift.</p>
                    </div>
                )}
            </div>

            {isMenuOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-border">
                        <h2 className="text-2xl font-bold mb-6 text-foreground">Start Shift</h2>
                        <form onSubmit={handleOpenFolio} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Opening Cash Balance</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={openingBalance}
                                    onChange={(e) => setOpeningBalance(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g 150.00"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button type="button" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 rounded-xl text-foreground font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-6 py-2 rounded-xl text-white font-medium bg-primary hover:bg-blue-600 shadow-lg shadow-primary/30 transition-all hover-lift">
                                    Open Register
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
