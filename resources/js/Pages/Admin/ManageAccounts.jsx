import React, { useEffect, useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../../Components/Header';

export default function ManageAccounts() {
    const { admin, statistics = {}, heads = [], employees = [], designations = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState('all');
    const [headsState, setHeadsState] = useState(heads);
    const [employeesState, setEmployeesState] = useState(employees);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');
    const [errors, setErrors] = useState({});
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [form, setForm] = useState({
        first_name: '',
        middle_name: '',
        last_name: '',
        suffix: '',
        email: '',
        contact: '',
        designation_id: '',
        new_password: '',
        new_password_confirmation: '',
    });

    useEffect(() => {
        setHeadsState(heads);
    }, [heads]);

    useEffect(() => {
        setEmployeesState(employees);
    }, [employees]);

    const accounts = useMemo(() => {
        const headRows = headsState.map((h) => ({ ...h, type: 'head', label: 'Head' }));
        const employeeRows = employeesState.map((e) => ({ ...e, type: 'employee', label: 'Employee' }));

        if (activeTab === 'all') {
            return [...headRows, ...employeeRows];
        }

        if (activeTab === 'heads') {
            return headRows;
        }

        return employeeRows;
    }, [activeTab, employeesState, headsState]);

    const openEditor = (account) => {
        setSelectedAccount(account);
        setSaveMessage('');
        setErrors({});
        setForm({
            first_name: account.first_name || '',
            middle_name: account.middle_name || '',
            last_name: account.last_name || '',
            suffix: account.suffix || '',
            email: account.email || '',
            contact: account.contact || '',
            designation_id: account.designation_id ?? '',
            new_password: '',
            new_password_confirmation: '',
        });
    };

    const closeEditor = () => {
        setSelectedAccount(null);
        setErrors({});
        setSaveMessage('');
    };

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    const handleDelete = () => {
        if (!selectedAccount) return;
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!selectedAccount) return;

        setShowDeleteConfirm(false);
        setIsDeleting(true);
        setSaveMessage('');
        setErrors({});

        try {
            const res = await fetch(`/admin/manage-accounts/${selectedAccount.type}/${selectedAccount.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
            });

            const data = await res.json();

            if (!res.ok) {
                setSaveMessage(data?.message || data?.error || 'Unable to delete account.');
                return;
            }

            if (selectedAccount.type === 'head') {
                setHeadsState((prev) => prev.filter((row) => row.id !== selectedAccount.id));
            } else {
                setEmployeesState((prev) => prev.filter((row) => row.id !== selectedAccount.id));
            }

            closeEditor();
            setSaveMessage(data?.message || 'Account deleted successfully.');
        } catch (error) {
            setSaveMessage('Something went wrong while deleting the account.');
        } finally {
            setIsDeleting(false);
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (!selectedAccount) {
            return;
        }

        setIsSaving(true);
        setSaveMessage('');
        setErrors({});

        try {
            const payload = {
                first_name: form.first_name,
                middle_name: form.middle_name,
                last_name: form.last_name,
                suffix: form.suffix,
                email: form.email,
                contact: form.contact,
                designation_id: form.designation_id === '' ? null : Number(form.designation_id),
                new_password: form.new_password,
                new_password_confirmation: form.new_password_confirmation,
            };

            const res = await fetch(`/admin/manage-accounts/${selectedAccount.type}/${selectedAccount.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data?.errors) {
                    const mapped = {};
                    Object.keys(data.errors).forEach((key) => {
                        mapped[key] = Array.isArray(data.errors[key]) ? data.errors[key][0] : data.errors[key];
                    });
                    setErrors(mapped);
                } else {
                    setSaveMessage(data?.message || data?.error || 'Unable to update account.');
                }
                return;
            }

            const updated = {
                ...data.account,
                type: selectedAccount.type,
                label: selectedAccount.label,
            };

            if (selectedAccount.type === 'head') {
                setHeadsState((prev) => prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)));
            } else {
                setEmployeesState((prev) => prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)));
            }

            setSelectedAccount(updated);
            setForm((prev) => ({
                ...prev,
                new_password: '',
                new_password_confirmation: '',
            }));
            setSaveMessage(data?.message || 'Account updated successfully.');
        } catch (error) {
            setSaveMessage('Something went wrong while saving changes.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Manage Accounts" />

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="px-10 py-10">
                <a href="/admin/dashboard" className="flex items-center gap-1 text-sm text-gray-300 hover:text-blue-400 mb-6 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Admin Dashboard</span>
                </a>
                {/* Toggle/Tab Buttons */}
                <div className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
                    {/* Tab Buttons */}
                    <div className="flex gap-4">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-6 py-3 rounded-2xl font-bold uppercase tracking-widest transition-all text-sm border-2 ${
                                activeTab === 'all'
                                    ? 'bg-[#091538] text-white border-white'
                                    : 'bg-white text-[#091538] border-transparent hover:border-white'
                            }`}
                        >
                            All Accounts
                        </button>
                        <button
                            onClick={() => setActiveTab('heads')}
                            className={`px-6 py-3 rounded-2xl font-bold uppercase tracking-widest transition-all text-sm border-2 ${
                                activeTab === 'heads'
                                    ? 'bg-[#091538] text-white border-white'
                                    : 'bg-white text-[#091538] border-transparent hover:border-white'
                            }`}
                        >
                            Heads Only
                        </button>
                        <button
                            onClick={() => setActiveTab('employees')}
                            className={`px-6 py-3 rounded-2xl font-bold uppercase tracking-widest transition-all text-sm border-2 ${
                                activeTab === 'employees'
                                    ? 'bg-[#091538] text-white border-white'
                                    : 'bg-white text-[#091538] border-transparent hover:border-white'
                            }`}
                        >
                            Employees Only
                        </button>
                    </div>
                </div>

                {/* Statistics Overview */}
                <section className="bg-white rounded-2xl shadow-2xl w-full mb-12">
                    <div className="px-8 pt-6 pb-3">
                        <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Statistics Overview</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8 pb-8">
                        {[
                            { label: 'Total Head Accounts', value: statistics.totalHeads || 0 },
                            { label: 'Total Employee Accounts', value: statistics.totalEmployees || 0 },
                            { label: 'Total Admin Users', value: statistics.totalAdmins || 0 },
                        ].map((item) => (
                            <div key={item.label} className="flex items-center gap-6">
                                <div className="w-24 h-24 rounded-full bg-[#091538] flex-shrink-0 flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 10a3 3 0 11-6 0 3 3 0 016 0zM9 20H4v-2a6 6 0 0112 0v2H9z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                    <p className="text-4xl font-black text-[#091538] mt-2">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Accounts Grid */}
                <section className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {accounts.length > 0 ? (
                            accounts.map((account) => (
                                <div
                                    key={`${account.type}-${account.id}`}
                                    className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow cursor-pointer"
                                >
                                    {/* Profile Image Area */}
                                    <div className="h-48 bg-gray-300 flex items-center justify-center relative">
                                        {account.profile_image ? (
                                            <img
                                                src={
                                                    account.profile_image.startsWith('http') ||
                                                    account.profile_image.startsWith('/') ||
                                                    account.profile_image.startsWith('data')
                                                        ? account.profile_image
                                                        : `/${account.profile_image}`
                                                }
                                                alt={`${account.first_name} ${account.last_name}${account.suffix ? ` ${account.suffix}` : ''}`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-32 h-32 rounded-full bg-gray-400" />
                                        )}
                                        {/* Account Type Badge */}
                                        <div className="absolute top-3 right-3 bg-[#091538] text-white px-3 py-1 rounded-full text-xs font-black uppercase">
                                            {account.label}
                                        </div>
                                    </div>

                                    {/* Account Info */}
                                    <div className="p-6 text-center">
                                        <h3 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                            {account.first_name} {account.last_name}{account.suffix ? ` ${account.suffix}` : ''}
                                        </h3>
                                        <div className="mt-3 text-left bg-gray-50 rounded-xl p-3 space-y-2">
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wide font-bold text-gray-500">Email</p>
                                                <p className="text-xs text-gray-700 break-all">{account.email || 'Not set'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wide font-bold text-gray-500">Contact Number</p>
                                                <p className="text-xs text-gray-700">{account.contact || 'Not set'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase tracking-wide font-bold text-gray-500">Designation</p>
                                                <p className="text-xs text-gray-700">{account.designation_name || 'Not set'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-6 pb-6">
                                        <button
                                            type="button"
                                            onClick={() => openEditor(account)}
                                            className="w-full bg-[#091538] text-white text-xs font-black uppercase tracking-widest py-3 rounded-xl hover:opacity-90 transition-opacity"
                                        >
                                            Manage Account
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <p className="text-white text-lg font-bold">No accounts found</p>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {selectedAccount && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-8 md:p-10 relative my-8">
                        <button
                            type="button"
                            onClick={closeEditor}
                            className="absolute top-5 right-6 text-3xl text-gray-600 hover:text-gray-900 transition-colors font-black"
                        >
                            ×
                        </button>

                        <h3 className="text-2xl font-black text-[#091538] uppercase tracking-wider mb-2">
                            Manage {selectedAccount.label} Account
                        </h3>
                        <p className="text-gray-400 font-bold text-sm uppercase mb-8">Profile Details</p>

                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">First Name</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.first_name}
                                        onChange={(e) => setForm((prev) => ({ ...prev, first_name: e.target.value }))}
                                    />
                                    {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Middle Name</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.middle_name}
                                        onChange={(e) => setForm((prev) => ({ ...prev, middle_name: e.target.value }))}
                                    />
                                    {errors.middle_name && <p className="text-red-500 text-xs mt-1">{errors.middle_name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Last Name</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.last_name}
                                        onChange={(e) => setForm((prev) => ({ ...prev, last_name: e.target.value }))}
                                    />
                                    {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Suffix</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.suffix}
                                        onChange={(e) => setForm((prev) => ({ ...prev, suffix: e.target.value }))}
                                        placeholder="Jr., Sr., III"
                                    />
                                    {errors.suffix && <p className="text-red-500 text-xs mt-1">{errors.suffix}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Contact</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.contact}
                                        onChange={(e) => setForm((prev) => ({ ...prev, contact: e.target.value }))}
                                    />
                                    {errors.contact && <p className="text-red-500 text-xs mt-1">{errors.contact}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Email</label>
                                    <input
                                        type="email"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.email}
                                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Designation</label>
                                    <select
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium bg-white"
                                        value={form.designation_id}
                                        onChange={(e) => setForm((prev) => ({ ...prev, designation_id: e.target.value }))}
                                    >
                                        <option value="">No designation</option>
                                        {designations.map((designation) => (
                                            <option key={designation.id} value={designation.id}>
                                                {designation.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.designation_id && <p className="text-red-500 text-xs mt-1">{errors.designation_id}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">New Password</label>
                                    <input
                                        type="password"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.new_password}
                                        onChange={(e) => setForm((prev) => ({ ...prev, new_password: e.target.value }))}
                                        placeholder="Leave blank to keep current"
                                    />
                                    {errors.new_password && <p className="text-red-500 text-xs mt-1">{errors.new_password}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Confirm Password</label>
                                    <input
                                        type="password"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        value={form.new_password_confirmation}
                                        onChange={(e) => setForm((prev) => ({ ...prev, new_password_confirmation: e.target.value }))}
                                    />
                                </div>
                            </div>

                            {saveMessage && (
                                <p className={`text-sm font-semibold ${Object.keys(errors).length ? 'text-red-600' : 'text-green-600'}`}>
                                    {saveMessage}
                                </p>
                            )}

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={closeEditor}
                                    className="flex-1 bg-gray-400 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isDeleting || isSaving}
                                    className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg disabled:opacity-60"
                                >
                                    {isDeleting ? 'Deleting...' : 'Delete Account'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || isDeleting}
                                    className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg disabled:opacity-60"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDeleteConfirm && selectedAccount && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                        <div className="mb-6">
                            <h2 className="text-2xl font-black text-[#091538] uppercase tracking-widest mb-4">Delete Account</h2>
                            <p className="text-gray-700 font-semibold text-sm leading-relaxed">
                                Are you sure you want to delete the account for <span className="font-black text-[#091538]">{selectedAccount.first_name} {selectedAccount.last_name}</span>? This action cannot be undone.
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={cancelDelete}
                                disabled={isDeleting}
                                className="flex-1 bg-gray-400 text-white font-bold py-3 rounded-lg hover:bg-gray-500 transition-colors uppercase tracking-wide disabled:opacity-60"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-colors uppercase tracking-wide shadow-lg disabled:opacity-60"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}