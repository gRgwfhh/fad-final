import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';

// Request Item Component
const RequestItem = ({ request, statusColor }) => {
    return (
        <div className="bg-white border-l-4 hover:shadow-md transition-shadow rounded-lg p-4 mb-4" style={{ borderLeftColor: statusColor }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <h4 className="font-bold text-gray-900 text-lg mb-1">{request.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">Type: <span className="font-semibold">{request.form_type}</span></p>
                    {request.description && (
                        <p className="text-sm text-gray-700 line-clamp-2">{request.description}</p>
                    )}
                </div>
                <div className="flex flex-col justify-between">
                    <div>
                        <p className="text-xs text-gray-500 mb-2">Submitted: {request.submitted_at}</p>
                        {request.completed_at && (
                            <p className="text-xs text-gray-500 mb-2">Completed: {request.completed_at}</p>
                        )}
                        {request.admin_notes && (
                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                                <p className="text-xs font-semibold text-yellow-900 mb-1">Admin Notes:</p>
                                <p className="text-xs text-yellow-800 line-clamp-2">{request.admin_notes}</p>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end pt-2">
                        <a
                            href={`/employee/document/${request.id}`}
                            className="px-4 py-2 bg-[#091538] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                        >
                            View
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Status Pill Button Component
const StatusPill = ({ status, count, isActive, onClick, bgColor, textColor }) => {
    return (
        <button
            onClick={onClick}
            className={`px-8 py-3 rounded-full font-bold text-lg transition-all transform hover:scale-105 active:scale-95 ${
                isActive
                    ? `${bgColor} ${textColor} shadow-lg`
                    : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
            }`}
        >
            {status.toUpperCase()} ({count})
        </button>
    );
};

export default function EmployeeReviewLog({ employee, requestsByStatus = {}, statistics = {} }) {
    const [activeStatus, setActiveStatus] = useState('pending');
    const [searchFilter, setSearchFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');

    // Define status configurations
    const statuses = [
        {
            key: 'pending',
            label: 'Pending',
            bgColor: 'bg-[#091538]',
            textColor: 'text-white',
            borderColor: '#F59E0B',
            count: statistics.pending || 0,
        },
        {
            key: 'approved',
            label: 'Approved',
            bgColor: 'bg-green-500',
            textColor: 'text-white',
            borderColor: '#10B981',
            count: statistics.approved || 0,
        },
        {
            key: 'rejected',
            label: 'Rejected',
            bgColor: 'bg-red-500',
            textColor: 'text-white',
            borderColor: '#EF4444',
            count: statistics.rejected || 0,
        },
        {
            key: 'completed',
            label: 'Completed',
            bgColor: 'bg-indigo-500',
            textColor: 'text-white',
            borderColor: '#6366F1',
            count: statistics.completed || 0,
        },
    ];

    // Get current status data
    const currentStatusData = statuses.find(s => s.key === activeStatus);
    const currentRequests = requestsByStatus[activeStatus] || [];

    // Filter requests based on search and date
    const filteredRequests = currentRequests.filter(req => {
        const matchesSearch = req.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
            req.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
            req.form_type.toLowerCase().includes(searchFilter.toLowerCase());
        
        const matchesDate = !dateFilter || req.submitted_at.includes(dateFilter);
        
        return matchesSearch && matchesDate;
    });

    // Clear filters
    const clearFilters = () => {
        setSearchFilter('');
        setDateFilter('');
    };

    return (
        <>
            <Head title="My Request Review Log" />
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Back Arrow Button */}
                <Link
                    href="/employee_dashboard"
                    className="fixed left-6 top-6 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                    aria-label="Back to dashboard"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </Link>

                {/* Header Component */}
                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                />

                {/* Main Content Area */}
                <div className="pt-12 px-6 pb-8 max-w-7xl mx-auto">
                    {/* Title Section */}
                    <div className="mb-12">
                        <h1 className="text-white text-3xl font-bold mb-2">My Request Review Log</h1>
                        <p className="text-gray-300 text-base">Track and manage all your requests</p>
                    </div>

                    {/* Status Pills */}
                    <div className="flex flex-wrap gap-4 mb-12 justify-start">
                        {statuses.map((status) => (
                            <StatusPill
                                key={status.key}
                                status={status.label}
                                count={status.count}
                                isActive={activeStatus === status.key}
                                onClick={() => setActiveStatus(status.key)}
                                bgColor={status.bgColor}
                                textColor={status.textColor}
                            />
                        ))}
                    </div>

                    {/* White Content Box */}
                    <div className="bg-white rounded-3xl p-8 shadow-xl">
                        {/* Filter Section */}
                        <div className="mb-8 pb-6 border-b-2 border-gray-200">
                            <h3 className="text-gray-900 font-bold text-lg mb-4">Filter Requests</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Search Filter */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        SEARCH
                                    </label>
                                    <input
                                        type="text"
                                        value={searchFilter}
                                        onChange={(e) => setSearchFilter(e.target.value)}
                                        placeholder="Enter title or description..."
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#091538] text-gray-700"
                                    />
                                </div>

                                {/* Date Filter */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        DATE
                                    </label>
                                    <input
                                        type="date"
                                        value={dateFilter}
                                        onChange={(e) => setDateFilter(e.target.value)}
                                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#091538] text-gray-700"
                                    />
                                </div>

                                {/* Clear Button */}
                                <div className="flex items-end">
                                    <button
                                        onClick={clearFilters}
                                        className="w-full px-6 py-2 bg-[#091538] text-white font-bold rounded-lg hover:opacity-90 transition-all"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Results Count */}
                        <div className="mb-6 text-sm text-gray-600">
                            Showing <span className="font-bold text-[#091538]">{filteredRequests.length}</span> of <span className="font-bold">{currentRequests.length}</span> {currentStatusData?.label.toLowerCase()} request(s)
                        </div>

                        {/* Requests List */}
                        <div>
                            {filteredRequests.length > 0 ? (
                                <div className="space-y-4 max-h-96 overflow-y-auto">
                                    {filteredRequests.map((request) => (
                                        <RequestItem
                                            key={request.id}
                                            request={request}
                                            statusColor={currentStatusData?.borderColor}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="text-4xl mb-4">📭</div>
                                    <p className="text-gray-500 text-lg font-semibold mb-2">
                                        {currentRequests.length === 0 
                                            ? `No ${currentStatusData?.label.toLowerCase()} requests`
                                            : 'No matching requests found'}
                                    </p>
                                    <p className="text-gray-400 text-base">
                                        {currentRequests.length === 0 
                                            ? 'Try a different status'
                                            : 'Try adjusting your filters'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
