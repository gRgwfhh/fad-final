import React, { useState, useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';

export default function ReviewLog({ head, reviewLogData = [] }) {
    // Map form names by department
    const formsByDepartment = {
        'Human Resources': ['Employee Request'],
        'Procurement': ['Procurement Request', 'PO Form'],
        'Supplies': ['Requisition and Issue Slip'],
        'Budget': ['Budget Request', 'Fund Transfer'],
        'Accounting': ['Accounting Document', 'Payment Voucher'],
    };

    // Get forms for this head's department
    const departmentForms = formsByDepartment[head.department] || [];

    // State for filters
    const [actionTypeFilter, setActionTypeFilter] = useState('');
    const [nameFilter, setNameFilter] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [filteredSuggestions, setFilteredSuggestions] = useState([]);
    const [showNameSuggestions, setShowNameSuggestions] = useState(false);

    // Get unique requestee names for search dropdown
    const uniqueRequestees = [...new Set(reviewLogData.map(item => item.requestee))];

    // Handle name filter input change
    const handleNameFilterChange = (e) => {
        const value = e.target.value;
        setNameFilter(value);
        
        if (value.trim()) {
            const suggestions = uniqueRequestees.filter(name =>
                name.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredSuggestions(suggestions);
            setShowNameSuggestions(true);
        } else {
            setShowNameSuggestions(false);
        }
    };

    // Handle suggestion selection
    const handleSuggestionClick = (suggestion) => {
        setNameFilter(suggestion);
        setShowNameSuggestions(false);
    };

    // Filter the data based on all filters
    const filteredData = useMemo(() => {
        return reviewLogData.filter(item => {
            // Action type filter
            if (actionTypeFilter && item.status.toLowerCase() !== actionTypeFilter.toLowerCase()) {
                return false;
            }

            // Name filter
            if (nameFilter && !item.requestee.toLowerCase().includes(nameFilter.toLowerCase())) {
                return false;
            }

            // Date range filter
            const itemDate = new Date(item.dateFiled);
            if (startDate) {
                const start = new Date(startDate);
                if (itemDate < start) return false;
            }
            if (endDate) {
                const end = new Date(endDate);
                if (itemDate > end) return false;
            }

            return true;
        });
    }, [actionTypeFilter, nameFilter, startDate, endDate, reviewLogData]);

    // Helper function to get status badge color
    const getStatusColor = (status) => {
        const statusLower = status.toLowerCase();
        switch (statusLower) {
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'rejected':
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            case 'completed':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Clear all filters
    const clearFilters = () => {
        setActionTypeFilter('');
        setNameFilter('');
        setStartDate('');
        setEndDate('');
        setShowNameSuggestions(false);
    };

    return (
        <>
            <Head title="Review Log" />
            
            <div className="min-h-screen" style={{ backgroundColor: '#091538' }}>
                {/* Back Arrow Button */}
                <Link
                    href="/head_dashboard"
                    className="fixed left-6 top-6 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                    aria-label="Back to previous page"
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
                    <div className="w-full">
                        {/* Title Section with Form Buttons */}
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h1 className="text-white text-2xl font-bold">Review Log</h1>
                                {head.department && (
                                    <p className="text-gray-300 text-sm mt-1">
                                        Showing records for: <span className="font-semibold text-white">{head.department}</span> Department
                                    </p>
                                )}
                            </div>
                            {departmentForms.length > 1 && (
                                <div className="flex gap-4">
                                    {departmentForms.map((form, idx) => (
                                        <button 
                                            key={idx} 
                                            className="bg-white text-black px-6 py-2 rounded-full font-bold hover:opacity-80 transition whitespace-nowrap"
                                            title={form}
                                        >
                                            {form.length > 15 ? form.substring(0, 15) + '...' : form}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* White Content Box */}
                        <div className="bg-white rounded-3xl p-8">
                            {/* Results Count */}
                            <div className="mb-4 text-sm text-gray-600">
                                Showing <span className="font-bold text-[#091538]">{filteredData.length}</span> of <span className="font-bold">{reviewLogData.length}</span> records
                            </div>
                            
                            {/* Table Headers */}
                            <div className="mb-8">
                                <div className="grid grid-cols-5 gap-4 mb-6">
                                    <div className="font-bold italic text-gray-800">REQUESTEE</div>
                                    <div className="font-bold italic text-gray-800">DATE FILED</div>
                                    <div className="font-bold italic text-gray-800">STATUS</div>
                                    <div className="font-bold italic text-gray-800">RECEIVED BY</div>
                                    <div className="font-bold italic text-gray-800">RECEIVED FROM</div>
                                </div>
                                <div className="border-t-2 border-gray-400"></div>
                            </div>

                            {/* Table Data */}
                            <div className="mb-8 space-y-4 max-h-96 overflow-y-auto">
                                {filteredData.length > 0 ? (
                                    filteredData.map((row) => (
                                        <div key={row.id} className="grid grid-cols-5 gap-4 py-3 border-b border-gray-300 hover:bg-gray-50 transition-colors">
                                            <div className="text-gray-700 font-medium">{row.requestee}</div>
                                            <div className="text-gray-700">{row.dateFiled}</div>
                                            <div>
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                                                    {row.status}
                                                </span>
                                            </div>
                                            <div className="text-gray-700">{row.receivedBy}</div>
                                            <div className="text-gray-700">{row.receivedFrom}</div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 py-8">
                                        {reviewLogData.length === 0 ? (
                                            <div>
                                                <p className="text-lg font-semibold mb-2">No records in the system</p>
                                                <p className="text-sm">There are currently no requests in the database.</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-lg font-semibold mb-2">No matching records</p>
                                                <p className="text-sm">Try adjusting your filters to see more results.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Filters Section */}
                            <div className="border-t-2 border-gray-400 pt-6">
                                <div className="grid grid-cols-3 gap-6 mb-4">
                                    {/* Action Type Filter */}
                                    <div>
                                        <label className="block text-sm font-bold italic text-gray-800 mb-2">
                                            ACTION TYPE:
                                        </label>
                                        <select
                                            value={actionTypeFilter}
                                            onChange={(e) => setActionTypeFilter(e.target.value)}
                                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:outline-none focus:border-gray-600 text-gray-700"
                                        >
                                            <option value="">All Types</option>
                                            <option value="pending">Pending</option>
                                            <option value="approved">Approved</option>
                                            <option value="rejected">Rejected</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                    {/* Name Search Filter */}
                                    <div className="relative">
                                        <label className="block text-sm font-bold italic text-gray-800 mb-2">
                                            NAME:
                                        </label>
                                        <input
                                            type="text"
                                            value={nameFilter}
                                            onChange={handleNameFilterChange}
                                            onFocus={() => nameFilter && setShowNameSuggestions(true)}
                                            placeholder="Search name..."
                                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:outline-none focus:border-gray-600 text-gray-700"
                                        />
                                        {showNameSuggestions && filteredSuggestions.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 bg-white border-2 border-gray-400 rounded-lg mt-1 z-10 shadow-lg">
                                                {filteredSuggestions.map((suggestion, idx) => (
                                                    <div
                                                        key={idx}
                                                        onClick={() => handleSuggestionClick(suggestion)}
                                                        className="px-4 py-2 hover:bg-gray-200 cursor-pointer text-gray-700"
                                                    >
                                                        {suggestion}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Date Range Filter */}
                                    <div>
                                        <label className="block text-sm font-bold italic text-gray-800 mb-2">
                                            DATE RANGE:
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="flex-1 px-3 py-2 border-2 border-gray-400 rounded-lg focus:outline-none focus:border-gray-600 text-gray-700"
                                            />
                                            <span className="flex items-center text-gray-700">to</span>
                                            <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="flex-1 px-3 py-2 border-2 border-gray-400 rounded-lg focus:outline-none focus:border-gray-600 text-gray-700"
                                            />
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Clear Filters Button */}
                                <div className="flex justify-end">
                                    <button
                                        onClick={clearFilters}
                                        className="bg-[#091538] text-white px-6 py-2 rounded-lg font-bold hover:opacity-90 transition-all uppercase tracking-widest text-sm"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
