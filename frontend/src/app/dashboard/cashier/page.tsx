'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function CashierDashboard() {
    const { token, user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (user && user.role !== 'CASHIER') {
            router.push('/login');
        }

        if (token) {
            fetch('http://127.0.0.1:8000/api/dashboard/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setStats(data))
                .catch(console.error);
        }
    }, [token, user, router]);

    if (!stats) return <div className="animate-pulse flex gap-4"><div className="h-32 w-1/4 bg-gray-200 rounded-xl" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Cashier Operations</h1>
                    <p className="text-muted-foreground">Welcome, <span className="font-semibold">{user?.username}</span>. Your current branch: <span className="text-primary">{stats.branch_name}</span></p>
                </div>
                <button className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift">
                    + Open New Folio
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Today's Cash In" value={`$${stats.total_income}`} icon="💵" color="bg-emerald-50 text-emerald-600" />
                <StatCard title="Today's Cash Out" value={`$${stats.total_expense}`} icon="💸" color="bg-red-50 text-red-600" />
                <StatCard title="Net Balance" value={`$${stats.balance}`} icon="⚖️" color="bg-blue-50 text-blue-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="glass p-6 rounded-2xl">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><span>📝</span> Quick Transaction</h2>
                    <div className="opacity-50 pointer-events-none">
                        {/* Placeholder for POS-like form */}
                        <div className="space-y-4">
                            <input type="text" placeholder="Amount" className="w-full px-4 py-2 rounded-lg border border-border" />
                            <select className="w-full px-4 py-2 rounded-lg border border-border">
                                <option>Select Category...</option>
                            </select>
                            <button className="w-full bg-gray-300 text-gray-500 py-2 rounded-lg font-medium">Record (Select Folio First)</button>
                        </div>
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl text-center flex flex-col items-center justify-center min-h-[300px]">
                    <div className="h-20 w-20 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center text-4xl mb-4 shadow-inner">
                        📁
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">No Active Folio</h3>
                    <p className="text-muted-foreground text-sm max-w-xs mt-2">You must open a daily folio before you can record any transactions.</p>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }: { title: string, value: string | number, icon: string, color: string }) {
    return (
        <div className="glass p-6 rounded-2xl hover-lift flex items-center justify-between group">
            <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
                <p className="text-3xl font-bold text-foreground">{value}</p>
            </div>
            <div className={`h-12 w-12 rounded-full flex items-center justify-center text-2xl ${color} shadow-sm group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
        </div>
    );
}
