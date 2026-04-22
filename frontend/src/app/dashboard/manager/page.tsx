'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function ManagerDashboard() {
    const { token, user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (user && user.role !== 'MANAGER') {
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
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Branch Overview</h1>
                    <p className="text-muted-foreground">Welcome back, Manager. Here is the summary for <span className="font-semibold text-primary">{stats.branch_name}</span>.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Open Folios" value={stats.open_folios} icon="📂" color="bg-yellow-50 text-yellow-600" />
                <StatCard title="Branch Balance" value={`$${stats.balance}`} icon="💰" color="bg-green-50 text-green-600" />
                <StatCard title="Total Cash In" value={`$${stats.total_income}`} icon="📉" color="bg-emerald-50 text-emerald-600" />
                <StatCard title="Total Cash Out" value={`$${stats.total_expense}`} icon="📈" color="bg-red-50 text-red-600" />
            </div>

            <div className="mt-12 glass p-8 rounded-2xl">
                <h2 className="text-xl font-semibold mb-4 text-foreground/80">Pending Verifications</h2>
                <p className="text-sm text-muted-foreground">Cashier folios waiting for your approval will appear here.</p>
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
