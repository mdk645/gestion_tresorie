'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AuditLogs() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [logs, setLogs] = useState<any[]>([]);

    useEffect(() => {
        if (user && user.role !== 'SUPERADMIN') {
            router.push('/login');
        }

        if (token) {
            fetch('http://127.0.0.1:8000/api/audit-logs/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setLogs(Array.isArray(data) ? data : []))
                .catch(console.error);
        }
    }, [user, token, router]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Global Audit Logs</h1>
                    <p className="text-muted-foreground">Monitor all system actions directly.</p>
                </div>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Timestamp</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">User</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Action</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Target</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-muted-foreground">No logs found yet.</td>
                            </tr>
                        ) : Array.isArray(logs) && logs.map((log: any) => (
                            <tr key={log.id} className="border-b border-border/20">
                                <td className="py-4 px-4 font-mono text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                                <td className="py-4 px-4 font-medium">{log.user_username || 'System'}</td>
                                <td className="py-4 px-4 text-muted-foreground">{log.action}</td>
                                <td className="py-4 px-4 text-muted-foreground">{log.target_model} #{log.target_id}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
