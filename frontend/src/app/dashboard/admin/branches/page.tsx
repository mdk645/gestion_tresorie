'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Branches() {
    const { user, token } = useAuth();
    const router = useRouter();
    const [branches, setBranches] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newBranchName, setNewBranchName] = useState('');
    const [newBranchAddress, setNewBranchAddress] = useState('');

    const fetchBranches = () => {
        if (token) {
            fetch('http://127.0.0.1:8000/api/branches/', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => setBranches(data))
                .catch(console.error);
        }
    };

    useEffect(() => {
        if (user && user.role !== 'SUPERADMIN') {
            router.push('/login');
        }
        fetchBranches();
    }, [user, token, router]);

    const handleCreateBranch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        try {
            const res = await fetch('http://127.0.0.1:8000/api/branches/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: newBranchName,
                    address: newBranchAddress
                })
            });

            if (res.ok) {
                setIsModalOpen(false);
                setNewBranchName('');
                setNewBranchAddress('');
                fetchBranches();
            } else {
                alert('Failed to create branch');
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Branches Management</h1>
                    <p className="text-muted-foreground">Manage all NexaSoft branches here.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/30 transition-all hover-lift flex gap-2 items-center"
                >
                    <span>➕</span> Add Branch
                </button>
            </div>

            <div className="glass p-8 rounded-2xl w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border/50">
                            <th className="pb-3 px-4 font-semibold text-foreground/80">ID</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Name</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80">Address</th>
                            <th className="pb-3 px-4 font-semibold text-foreground/80 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {branches.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-muted-foreground">No branches found.</td>
                            </tr>
                        ) : Array.isArray(branches) && branches.map((b: any) => (
                            <tr key={b.id} className="border-b border-border/20 hover:bg-primary/5 transition-colors">
                                <td className="py-4 px-4 font-medium">#{b.id}</td>
                                <td className="py-4 px-4 font-semibold">{b.name}</td>
                                <td className="py-4 px-4 text-muted-foreground">{b.address || 'N/A'}</td>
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
                        <h2 className="text-2xl font-bold mb-6 text-foreground">Create New Branch</h2>
                        <form onSubmit={handleCreateBranch} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Branch Name</label>
                                <input
                                    type="text"
                                    required
                                    value={newBranchName}
                                    onChange={(e) => setNewBranchName(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g Downtown Branch"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Address</label>
                                <input
                                    type="text"
                                    value={newBranchAddress}
                                    onChange={(e) => setNewBranchAddress(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-border bg-transparent focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="e.g 123 Business Rd"
                                />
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
                                    Create Branch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
