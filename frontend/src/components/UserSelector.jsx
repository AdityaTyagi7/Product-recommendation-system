import { useEffect, useState, useRef } from 'react';
import { getUsers, createUser } from '../services/api';
import toast from 'react-hot-toast';
import { User, Plus, ChevronDown, Check } from 'lucide-react';

export default function UserSelector({ activeUserId, onUserChange }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', email: '' });
    const [creating, setCreating] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const loadUsers = async () => {
        try {
            const res = await getUsers();
            setUsers(res.data.users || []);
            if (!activeUserId && res.data.users.length > 0) {
                onUserChange(res.data.users[0].id);
            }
        } catch { toast.error('Failed to load users'); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadUsers(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email) return toast.error('Fill in all fields');
        setCreating(true);
        try {
            const res = await createUser(form);
            toast.success(`User "${form.name}" created!`);
            setForm({ name: '', email: '' });
            setShowForm(false);
            await loadUsers();
            onUserChange(res.data.user.id);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to create user');
        } finally { setCreating(false); }
    };

    return (
        <div className="glass-card p-4 z-[100]">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00ADB5]/20 to-[#00ADB5]/20 flex items-center justify-center border border-black/[0.08]">
                        <User size={14} className="text-[#00ADB5]" />
                    </div>
                    <span className="text-[#222831] font-semibold text-sm">Active User</span>
                </div>
                <button
                    onClick={() => setShowForm(v => !v)}
                    className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                >
                    {showForm ? 'Cancel' : <><Plus size={12} /> New User</>}
                </button>
            </div>

            <div className={`overflow-hidden transition-all duration-400 ease-out-expo ${showForm ? 'max-h-60 opacity-100 mb-3' : 'max-h-0 opacity-0'
                }`}>
                <form onSubmit={handleCreate} className="p-3 rounded-xl border border-slate-200 space-y-2 bg-slate-50">
                    <input className="input-field text-sm py-2" placeholder="Name" value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    <input className="input-field text-sm py-2" placeholder="Email" type="email" value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                    <button type="submit" disabled={creating} className="btn-primary w-full text-sm py-2">
                        {creating ? 'Creating...' : 'Create User'}
                    </button>
                </form>
            </div>

            {loading ? (
                <div className="h-10 shimmer rounded-xl" />
            ) : users.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-2">No users yet. Create one!</p>
            ) : (
                <div ref={dropdownRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setDropdownOpen(v => !v)}
                        className="select-field text-sm w-full flex items-center justify-between gap-2 text-left"
                    >
                        <span className="truncate">
                            {users.find(u => u.id === activeUserId)
                                ? `${users.find(u => u.id === activeUserId).name} (${users.find(u => u.id === activeUserId).email})`
                                : '-- Select a user --'}
                        </span>
                        <ChevronDown size={16} className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {dropdownOpen && (
                        <div className="absolute z-50 mt-2 w-full rounded-xl overflow-hidden"
                            style={{
                                background: 'rgba(255, 255, 255, 0.98)',
                                border: '1px solid rgba(0, 0, 0, 0.08)',
                                backdropFilter: 'blur(24px)',
                                boxShadow: '0 16px 48px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.02)',
                            }}>
                            <div className="max-h-60 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                                {users.map(u => (
                                    <button
                                        key={u.id}
                                        type="button"
                                        onClick={() => {
                                            onUserChange(u.id);
                                            setDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-all duration-150 group ${u.id === activeUserId
                                            ? 'bg-[#00ADB5]/15 border-l-2 border-blue-400'
                                            : 'border-l-2 border-transparent hover:bg-black/[0.06]'
                                            }`}
                                        style={{ borderBottom: '1px solid rgba(238, 238, 238,0.04)' }}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[#222831] text-sm font-medium truncate group-hover:text-[#00ADB5] transition-colors duration-200">
                                                {u.name}
                                            </p>
                                            <p className="text-slate-500 text-xs truncate mt-0.5">{u.email}</p>
                                        </div>
                                        {u.id === activeUserId && (
                                            <Check size={14} className="text-[#00ADB5] flex-shrink-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
