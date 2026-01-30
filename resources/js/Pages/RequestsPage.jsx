import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';

export default function RequestsPage({ head }) {
    // Sample data for requests
    const requestsData = [
        { id: 'REQ-001', requestee: 'John Doe', type: 'Document Request', dateSubmitted: '2026-01-15', status: 'Pending', action: 'View' },
        { id: 'REQ-002', requestee: 'Jane Smith', type: 'Leave Request', dateSubmitted: '2026-01-20', status: 'Approved', action: 'View' },
        { id: 'REQ-003', requestee: 'Michael Johnson', type: 'Budget Request', dateSubmitted: '2026-01-10', status: 'In Progress', action: 'View' },
        { id: 'REQ-004', requestee: 'Sarah Williams', type: 'Procurement Request', dateSubmitted: '2026-01-25', status: 'Pending', action: 'View' },
        { id: 'REQ-005', requestee: 'Robert Brown', type: 'Document Request', dateSubmitted: '2026-01-05', status: 'Completed', action: 'View' },
        { id: 'REQ-006', requestee: 'Emma Davis', type: 'Supply Request', dateSubmitted: '2026-01-18', status: 'Pending', action: 'View' },
        { id: 'REQ-007', requestee: 'David Wilson', type: 'Travel Request', dateSubmitted: '2026-01-22', status: 'Approved', action: 'View' },
        { id: 'REQ-008', requestee: 'Lisa Anderson', type: 'Report Request', dateSubmitted: '2026-01-12', status: 'In Progress', action: 'View' },
    ];

    return (
        <>
            <Head title="Requests Table" />
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Back Arrow Button */}
                <Link
                    href="/head_dashboard"
                    className="fixed left-6 top-32 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </Link>

                {/* Header Component */}
                <Header
                    user={head}
                    role="head"
                    accountLabel="Head Account"
                />

                {/* Main Content Area */}
                <div className="pt-12 px-6 pb-8">
                    <div className="max-w-7xl mx-auto">
                        {/* White Content Box */}
                        <div className="bg-white rounded-3xl p-8">
                            {/* Table Title */}
                            <h2 className="text-3xl font-black italic text-gray-900 mb-8">REQUESTS TABLE</h2>

                            {/* Table Headers */}
                            <div className="mb-8">
                                <div className="grid grid-cols-6 gap-4 mb-6">
                                    <div className="font-black italic text-gray-900">REQUEST ID</div>
                                    <div className="font-black italic text-gray-900">REQUESTEE</div>
                                    <div className="font-black italic text-gray-900">TYPE</div>
                                    <div className="font-black italic text-gray-900">DATE SUBMITTED</div>
                                    <div className="font-black italic text-gray-900">STATUS</div>
                                    <div className="font-black italic text-gray-900">ACTION</div>
                                </div>
                            </div>

                            {/* Table Data */}
                            <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                {requestsData.length > 0 ? (
                                    requestsData.map((row) => (
                                        <div key={row.id} className="grid grid-cols-6 gap-4 py-4 border-b border-gray-300">
                                            <div className="text-gray-700 font-medium">{row.id}</div>
                                            <div className="text-gray-700">{row.requestee}</div>
                                            <div className="text-gray-700">{row.type}</div>
                                            <div className="text-gray-700">{row.dateSubmitted}</div>
                                            <div className="text-gray-700">{row.status}</div>
                                            <div>
                                                <button className="text-blue-600 hover:text-blue-800 font-medium underline">
                                                    {row.action}
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 py-8">
                                        No requests found
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
