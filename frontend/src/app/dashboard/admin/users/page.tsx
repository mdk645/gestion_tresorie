'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Users() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [users, setUsers] = useState<any[]>([]);
    const [branches, setBranches] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('CASHIER');
    const [branchId, setBranchId] = useState('');

    const fetchData = () => {
        if (token) {
            fetch('http://127.0.0.1:8000/api/users/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setUsers(Array.isArray(data) ? data : []))
                .catch(console.error);

            fetch('http://127.0.0.1:8000/api/branches/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setBranches(Array.isArray(data) ? data : []))
                .catch(console.error);
        }
    };

    useEffect(() => {
        if (user && user.role !== 'SUPERADMIN') {
            router.push('/login');
        }
        fetchData();
    }, [user, token, router]);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        try {
            const res = await fetch('http://127.0.0.1:8000/api/users/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    username,
                    password,
                    role,
                    branch: branchId || null
                })
            });

            if (res.ok) {
                setIsModalOpen(false);
                setUsername('');
                setPassword('');
                setRole('CASHIER');
                setBranchId('');
                fetchData();
            } else {
                const errorData = await res.json();
                alert(`Failed to create user: ${JSON.stringify(errorData)}`);
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">User Management</h1>
                    <p className="text-muted-foreground">Manage Managers and Cashiers across the company.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift flex gap-2 items-center"
                >
                    <span>➕</span> Add User
                </button>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Username</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Role</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Branch</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Status</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">Loading users...</td>
                            </tr>
                        ) : Array.isArray(users) && users.map((u: any) => (
                            <tr key={u.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-medium">{u.username}</td>
                                <td className="py-4 px-4">
                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-secondary text-secondary-foreground">
                                        {u.role}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-muted-foreground">{u.branch_name || 'Global'}</td>
                                <td className="py-4 px-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {u.is_active ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-right">
                                    <button className="text-primary hover:underline text-sm font-medium">Edit</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-border">
                        <h2 className="text-2xl font-bold mb-6 text-foreground">Create New User</h2>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Username</label>
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g cashier_01"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="••••••••"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Role</label>
                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    >
                                        <option value="MANAGER">Manager</option>
                                        <option value="CASHIER">Cashier</option>
                                        <option value="SUPERADMIN">SuperAdmin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Branch</label>
                                    <select
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                        className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                        required={role !== 'SUPERADMIN'}
                                    >
                                        <option value="">Select Branch...</option>
                                        {Array.isArray(branches) && branches.map((b: any) => (
                                            <option key={b.id} value={b.id}>{b.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-foreground font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 rounded-xl text-white font-medium bg-primary hover:bg-blue-600 shadow-lg shadow-primary/30 transition-all hover-lift"
                                >
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
