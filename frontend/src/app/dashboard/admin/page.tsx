'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
    const { token, user } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (user && user.role !== 'SUPERADMIN') {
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Overview</h1>
            <p className="text-muted-foreground">Welcome back, SuperAdmin. Here is the global treasury summary.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Branches" value={stats.total_branches} icon="🏢" color="bg-blue-50 text-blue-600" />
                <StatCard title="Total Users" value={stats.total_users} icon="👥" color="bg-purple-50 text-purple-600" />
                <StatCard title="Global Balance" value={`$${stats.balance}`} icon="💰" color="bg-green-50 text-green-600" />
                <StatCard title="Total Income" value={`$${stats.total_income}`} icon="📈" color="bg-emerald-50 text-emerald-600" />
            </div>

            <div className="mt-12 glass p-8 rounded-2xl">
                <h2 className="text-xl font-semibold mb-4 text-foreground/80">Recent Global Activity</h2>
                <p className="text-sm text-muted-foreground">Detailed audit logs and analytics graphs would appear here.</p>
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
