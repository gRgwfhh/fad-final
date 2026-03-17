import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';
import { X, Clock, Check } from 'lucide-react';

// Department mapping
const departmentMap = {
    'Human Resources': ['HR', 'Human Resources'],
    'Budgeting': ['Budget', 'Budgeting'],
    'Accounting': ['Accounting'],
    'Procurement': ['Procurement'],
};

const getCategoryDisplayName = (category) => {
    const normalizedCategory = String(category || '').trim().toLowerCase();
    if (normalizedCategory === 'budgeting' || normalizedCategory === 'budget') return 'Budget';
    return category;
};

export default function HeadDashboard({ head, categories = [], status, unreadNotifications = 0, pendingCounts = {}, pendingQueue = {}, approvedQueue = {}, rejectedQueue = {}, liquidatedQueue = {} }) {
    const [sideMenuOpen, setSideMenuOpen] = useState(false);
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const [selectedRequestType, setSelectedRequestType] = useState('pending');
    const toggleSideMenu = () => setSideMenuOpen(v => !v);

    const filteredCategories = (Array.isArray(categories) ? categories : []).filter(Boolean);

    const getHeadViewRoute = (category) => {
        const categoryKey = category.toLowerCase();

        if (categoryKey === 'procurement') return '/head/requests';
        if (categoryKey === 'budgeting') return '/head/budget/liquidations';

        return '/head/requests';
    };

    const getStatusTab = (status) => {
        const normalized = String(status || '').toLowerCase();
        if (normalized === 'approved' || normalized === 'completed') return 'approved';
        if (normalized === 'rejected') return 'rejected';
        if (normalized === 'liquidated') return 'liquidations';
        return 'pending';
    };

    const openRequestRow = (req) => {
        const source = String(req?.request_source || '').toLowerCase();
        const id = req?.id;
        const tab = getStatusTab(req?.status);
        const basePath = '/head/requests';
        const params = new URLSearchParams({
            tab,
            request_id: String(id ?? ''),
            request_source: source || 'requests',
        });

        window.location.href = `${basePath}?${params.toString()}`;
    };

    // Check if head can access this department
    const canAccessDepartment = (category) => {
        const headDept = (head?.department || '').toLowerCase();
        if (!headDept) return false;

        const categoryKey = category.toLowerCase();
        
        // Map common variations
        const deptMappings = {
            'human resources': ['hr', 'human resources'],
            'budgeting': ['budget', 'budgeting'],
            'accounting': ['accounting'],
            'procurement': ['procurement'],
        };

        const allowedDepts = deptMappings[categoryKey] || [categoryKey];
        return allowedDepts.some(dept => headDept.includes(dept));
    };

    const accessibleCategories = filteredCategories.filter(canAccessDepartment);
    const statusQueueByType = {
        pending: pendingQueue,
        approved: approvedQueue,
        rejected: rejectedQueue,
        liquidations: liquidatedQueue,
    };

    const selectedQueue = statusQueueByType[selectedRequestType] || {};
    const scopedRequests = accessibleCategories.flatMap((category) => selectedQueue[category] || []);
    const submittedByHeadRequests = Object.values(selectedQueue)
        .flat()
        .filter((req) => req?.submitted_by_head === true);
    const selectedRequests = [...scopedRequests, ...submittedByHeadRequests].filter((req, index, arr) => {
        const reqKey = `${req?.request_source || 'requests'}:${req?.id || '0'}`;
        return index === arr.findIndex((row) => `${row?.request_source || 'requests'}:${row?.id || '0'}` === reqKey);
    });

    const handleCategoryClick = (category) => {
        if (canAccessDepartment(category)) {
            // If it's their department, go to requests page to review
            window.location.href = '/head/requests';
        } else {
            // If it's not their department, go to request form (like an employee would)
            window.location.href = `/request?department=${encodeURIComponent(category)}`;
        }
    };

    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape') {
                if (sideMenuOpen) {
                    setSideMenuOpen(false);
                } else if (showRequestToggle) {
                    setShowRequestToggle(false);
                }
            }
        };

        window.addEventListener('keydown', handleEscKey);
        return () => window.removeEventListener('keydown', handleEscKey);
    }, [sideMenuOpen, showRequestToggle]);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Head Dashboard" />

            <Header
                user={head}
                role="head"
                accountLabel="Head Account"
                unreadNotifications={unreadNotifications}
            />

            <div className="relative">
                <div className="fixed left-8 top-1/2 transform -translate-y-1/2 z-40">
                    <button onClick={toggleSideMenu} className={`w-14 h-14 bg-[#0a1b44] border border-white/10 rounded-lg flex flex-col justify-center items-center gap-1.5 hover:bg-opacity-80 transition-all ${sideMenuOpen ? 'opacity-0 invisible' : 'opacity-100 visible'}`}>
                        <span className="w-7 h-1 bg-white rounded"></span>
                        <span className="w-7 h-1 bg-white rounded"></span>
                        <span className="w-7 h-1 bg-white rounded"></span>
                    </button>

                    {sideMenuOpen && (
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white/40 backdrop-blur-lg rounded-3xl p-8 w-56 flex flex-col gap-6 shadow-2xl">
                            <button onClick={toggleSideMenu} className="absolute top-4 right-4 text-white font-black text-2xl hover:text-[#091538]">✕</button>
                            <Link href="/head_dashboard" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Dashboard</Link>
                            <Link href="/head/requests" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Requests</Link>
                            <Link href="/head/review-log" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Review</Link>
                        </div>
                    )}
                </div>

                <main className="w-full mt-20 px-8 pt-0 pb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {!showRequestToggle && (
                        <div className="flex justify-end mb-16 -mt-12">
                            <button
                                onClick={() => setShowRequestToggle(true)}
                                className="flex items-center justify-center gap-2 bg-white text-[#091538] px-10 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 font-bold text-base italic"
                            >
                                <span>VIEW REQUEST STATUS</span>
                            </button>
                        </div>
                    )}

                    <div className="flex gap-6 transition-all duration-500 -mt-8 w-full max-w-7xl mx-auto">
                        <div className={`transition-all duration-500 ${showRequestToggle ? 'flex-1' : 'flex-1'} ${sideMenuOpen ? 'translate-x-24' : ''}`}>
                            <div className="grid grid-cols-2 gap-x-24 gap-y-24 w-full">
                                {filteredCategories.map((category, i) => {
                                    const hasAccess = canAccessDepartment(category);

                                    return (
                                        <div
                                            key={i}
                                            className="flex flex-col items-end"
                                            onClick={() => handleCategoryClick(category)}
                                        >
                                            <div className={`w-full h-32 bg-white rounded-3xl shadow-2xl flex items-center justify-center transition-all ${
                                                hasAccess 
                                                    ? 'hover:shadow-3xl cursor-pointer opacity-100' 
                                                    : 'hover:shadow-3xl cursor-pointer opacity-100'
                                            }`}>
                                                <span className="text-[#091538] text-3xl tracking-widest text-center px-8 uppercase" style={{ fontWeight: '900', fontStyle: 'italic', fontFamily: "'Montserrat', sans-serif", WebkitTextStroke: '1.5px #091538', textShadow: '0 0 2px #091538', letterSpacing: '0.18em' }}>{getCategoryDisplayName(category)}</span>
                                            </div>
                                            <div className="px-6 py-1 rounded-b text-xs uppercase tracking-widest mr-8 bg-gray-400" style={{ fontWeight: '900', fontStyle: 'italic', WebkitTextStroke: '0', letterSpacing: '0.2em', color: '#091538' }}>
                                                {hasAccess ? `Requests: ${pendingCounts[category] ?? 0}` : 'SUBMIT REQUEST'}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className={`overflow-hidden transition-all duration-500 ease-out ${showRequestToggle ? 'w-96 opacity-100' : 'w-0 opacity-0'}`}>
                            <div className="w-96">
                                <div className="bg-white rounded-[20px] shadow-xl p-5 mb-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <label htmlFor="request-type" className="text-sm font-semibold text-[#091538]">
                                            Select Request Status
                                        </label>
                                        <button
                                            onClick={() => setShowRequestToggle(false)}
                                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
                                            title="Close (ESC)"
                                        >
                                            <X size={20} className="text-gray-600 group-hover:text-red-500" />
                                        </button>
                                    </div>
                                    <select
                                        id="request-type"
                                        value={selectedRequestType}
                                        onChange={(e) => setSelectedRequestType(e.target.value)}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-[#091538] font-medium focus:ring-2 focus:ring-[#091538] focus:border-transparent transition-all"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                        <option value="liquidations">Liquidations</option>
                                    </select>
                                </div>

                                <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                    {selectedRequestType === 'pending' && (
                                        <div className="bg-yellow-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Clock size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Pending Requests</h3>
                                            </div>
                                        </div>
                                    )}

                                    {selectedRequestType === 'approved' && (
                                        <div className="bg-green-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Check size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Approved Requests</h3>
                                            </div>
                                        </div>
                                    )}

                                    {selectedRequestType === 'rejected' && (
                                        <div className="bg-red-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <X size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Rejected Requests</h3>
                                            </div>
                                        </div>
                                    )}

                                    {selectedRequestType === 'liquidations' && (
                                        <div className="bg-blue-500 px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <Check size={20} className="text-white font-bold" />
                                                <h3 className="font-bold text-white text-lg">Liquidated Requests</h3>
                                            </div>
                                        </div>
                                    )}

                                    <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                        {selectedRequests.length > 0 ? (
                                            selectedRequests.map((req) => (
                                                    <div
                                                        key={`${req.department || 'department'}-${req.id}`}
                                                        onClick={() => openRequestRow(req)}
                                                        className={`p-3 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 transition-colors cursor-pointer ${
                                                            selectedRequestType === 'approved'
                                                                ? 'border-green-500'
                                                                : selectedRequestType === 'rejected'
                                                                    ? 'border-red-500'
                                                                    : selectedRequestType === 'liquidations'
                                                                        ? 'border-blue-500'
                                                                    : 'border-yellow-500'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="text-sm font-semibold text-[#091538]">{req.title}</p>
                                                            <div className="flex items-center gap-2">
                                                                {req?.submitted_by_head === true && (
                                                                    <span className="text-[10px] px-2 py-0.5 rounded-full font-black bg-[#091538] text-white uppercase tracking-wide">
                                                                        My Submission
                                                                    </span>
                                                                )}
                                                                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                                                    selectedRequestType === 'approved'
                                                                        ? 'bg-green-100 text-green-700'
                                                                        : selectedRequestType === 'rejected'
                                                                            ? 'bg-red-100 text-red-700'
                                                                        : selectedRequestType === 'liquidations'
                                                                            ? 'bg-blue-100 text-blue-700'
                                                                            : 'bg-yellow-100 text-yellow-700'
                                                                }`}>
                                                                    {req.form_type || getCategoryDisplayName(req.department)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {getCategoryDisplayName(req.department)}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">{req.date}</p>
                                                    </div>
                                            ))
                                        ) : (
                                            <p className="text-sm text-gray-500 italic text-center py-3">
                                                No {selectedRequestType} requests
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}