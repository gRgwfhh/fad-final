import React, { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ManageAccounts() {
    const { admin, statistics = {}, heads = [], employees = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState('heads');
    const [toggleOn, setToggleOn] = useState(false);

    const accounts = activeTab === 'heads' ? heads : employees;
    const tabLabel = activeTab === 'heads' ? 'HEAD ACCOUNTS' : 'EMPLOYEE ACCOUNTS';
    const stats = activeTab === 'heads'
        ? {
            label: 'Head',
            online: statistics.onlineHeads ?? 0,
            total: statistics.totalHeads ?? 0,
            offline: statistics.offlineHeads ?? 0,
        }
        : {
            label: 'Employee',
            online: statistics.onlineEmployees ?? 0,
            total: statistics.totalEmployees ?? 0,
            offline: statistics.offlineEmployees ?? 0,
        };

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
                    {/* Toggle Switch */}

                    {/* Tab Buttons */}
                    <div className="flex gap-6">
                        <button
                            onClick={() => setActiveTab('heads')}
                            className={`px-8 py-3 rounded-2xl font-black uppercase tracking-widest transition-all ${
                                activeTab === 'heads'
                                    ? 'bg-pink-300 text-[#091538]'
                                    : 'bg-white text-[#091538] hover:opacity-90'
                            }`}
                        >
                            Head Accounts
                        </button>
                        <button
                            onClick={() => setActiveTab('employees')}
                            className={`px-8 py-3 rounded-2xl font-black uppercase tracking-widest transition-all ${
                                activeTab === 'employees'
                                    ? 'bg-pink-300 text-[#091538]'
                                    : 'bg-white text-[#091538] hover:opacity-90'
                            }`}
                        >
                            Employee Accounts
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
                            { label: `Online ${stats.label} Accounts`, value: stats.online },
                            { label: `${stats.label} Accounts`, value: stats.total },
                            { label: `Offline ${stats.label} Accounts`, value: stats.offline },
                        ].map((item) => (
                            <div key={item.label} className="flex items-center gap-6">
                                <div className="w-24 h-24 rounded-full bg-gray-300 flex-shrink-0" />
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {accounts.map((account, index) => (
                            <div
                                key={account.id || index}
                                className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow cursor-pointer"
                            >
                                {/* Profile Image Area */}
                                <div className="h-48 bg-gray-300 flex items-center justify-center">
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
                                </div>

                                {/* Account Info */}
                                <div className="p-6 text-center">
                                    <h3 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                        {account.first_name} {account.last_name}
                                    </h3>
                                    <div className="flex items-center justify-center gap-2 mt-4">
                                        <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                        <p className="text-xs uppercase text-gray-600 font-bold tracking-widest">
                                            Status Online
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty Card Placeholders */}
                        {[...Array(Math.max(0, 6 - accounts.length))].map((_, i) => (
                            <div
                                key={`empty-${i}`}
                                className="bg-white rounded-3xl shadow-2xl h-96 hover:shadow-3xl transition-shadow"
                            />
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}
