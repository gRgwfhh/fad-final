import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ManageAccounts() {
    const { admin, statistics = {}, heads = [], employees = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState('all');

    const getDisplayAccounts = () => {
        if (activeTab === 'all') {
            return [
                ...heads.map(h => ({ ...h, type: 'Head' })),
                ...employees.map(e => ({ ...e, type: 'Employee' }))
            ];
        } else if (activeTab === 'heads') {
            return heads.map(h => ({ ...h, type: 'Head' }));
        } else {
            return employees.map(e => ({ ...e, type: 'Employee' }));
        }
    };

    const accounts = getDisplayAccounts();

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Manage Accounts" />

            {/* Back Arrow Button */}
            <a
                href="/admin/dashboard"
                className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                aria-label="Back to Admin Dashboard"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </a>

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="px-10 py-10">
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
                <section className="bg-white rounded-2xl shadow-2xl max-w-6xl mx-auto mb-12">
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
                            accounts.map((account, index) => (
                                <div
                                    key={account.id || index}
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
                                                alt={`${account.first_name} ${account.last_name}`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-32 h-32 rounded-full bg-gray-400" />
                                        )}
                                        {/* Account Type Badge */}
                                        <div className="absolute top-3 right-3 bg-[#091538] text-white px-3 py-1 rounded-full text-xs font-black uppercase">
                                            {account.type}
                                        </div>
                                    </div>

                                    {/* Account Info */}
                                    <div className="p-6 text-center">
                                        <h3 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                            {account.first_name} {account.last_name}
                                        </h3>
                                        {account.email && (
                                            <p className="text-gray-600 text-xs mt-2 truncate">{account.email}</p>
                                        )}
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
        </div>
    );
}