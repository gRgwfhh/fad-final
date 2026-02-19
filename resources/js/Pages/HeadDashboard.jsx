import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';

// Department mapping
const departmentMap = {
    'Human Resources': ['HR', 'Human Resources'],
    'Budgeting': ['Budget', 'Budgeting'],
    'Accounting': ['Accounting'],
    'Reports': ['Reports'],
    'Procurement': ['Procurement'],
    'Supplies': ['Supplies'],
};

export default function HeadDashboard({ head, categories = [], status, unreadNotifications = 0, pendingCounts = {} }) {
    const [sideMenuOpen, setSideMenuOpen] = useState(false);
    const [showRequestToggle, setShowRequestToggle] = useState(false);
    const toggleSideMenu = () => setSideMenuOpen(v => !v);

    const getHeadViewRoute = (category) => {
        const categoryKey = category.toLowerCase();

        if (categoryKey === 'procurement') return '/head/procurement/requests';
        if (categoryKey === 'supplies') return '/head/supplies/requests';
        if (categoryKey === 'budgeting') return '/head/budget/liquidations';

        return '/head/requests';
    };

    // Check if head can access this department
    const canAccessDepartment = (category) => {
        const headDept = head.department.toLowerCase();
        const categoryKey = category.toLowerCase();
        
        // Map common variations
        const deptMappings = {
            'human resources': ['hr', 'human resources'],
            'budgeting': ['budget', 'budgeting'],
            'accounting': ['accounting'],
            'reports': ['reports'],
            'procurement': ['procurement'],
            'supplies': ['supplies'],
        };

        const allowedDepts = deptMappings[categoryKey] || [categoryKey];
        return allowedDepts.some(dept => headDept.includes(dept));
    };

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

            {/* Main Content with Sidebar */}
            <div className="relative">
                {/* VIEW Button - Hidden when toggle is open */}
                {!showRequestToggle && (
                    <div className="flex justify-end px-8 pt-6">
                        <button
                            onClick={() => setShowRequestToggle(true)}
                            className="flex items-center justify-center gap-2 bg-white text-[#091538] px-10 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 font-bold text-base italic"
                        >
                            <span>VIEW</span>
                        </button>
                    </div>
                )}

                {/* Left Sidebar with Hamburger Menu - Fixed and Centered */}
                <div className="fixed left-8 top-1/2 transform -translate-y-1/2 z-40">
                    <button onClick={toggleSideMenu} className={`w-14 h-14 bg-[#0a1b44] border border-white/10 rounded-lg flex flex-col justify-center items-center gap-1.5 hover:bg-opacity-80 transition-all ${sideMenuOpen ? 'opacity-0 invisible' : 'opacity-100 visible'}`}>
                        <span className="w-7 h-1 bg-white rounded"></span>
                        <span className="w-7 h-1 bg-white rounded"></span>
                        <span className="w-7 h-1 bg-white rounded"></span>
                    </button>

                    {/* Side Menu */}
                    {sideMenuOpen && (
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white/40 backdrop-blur-lg rounded-3xl p-8 w-56 flex flex-col gap-6 shadow-2xl">
                            <button onClick={toggleSideMenu} className="absolute top-4 right-4 text-white font-black text-2xl hover:text-[#091538]">✕</button>
                            <Link href="/head_dashboard" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Dashboard</Link>
                            <Link href="/head/requests" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Requests</Link>
                            <Link href="/head/review-log" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Review</Link>
                        </div>
                    )}
                </div>

                {/* Main Dashboard Grid */}
                <main className="w-full px-8 py-16 flex items-center justify-center min-h-[calc(100vh-80px)]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    <div className="flex gap-6 transition-all duration-500 w-full max-w-7xl">
                        <div className={`transition-all duration-500 flex-1 ${sideMenuOpen ? 'translate-x-24' : ''}`}>
                            <div className="grid grid-cols-2 gap-x-24 gap-y-24 w-full">
                                {categories.map((category, i) => {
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
                                            <span className="text-[#091538] text-3xl tracking-widest text-center px-8 uppercase" style={{ fontWeight: '900', fontStyle: 'italic', fontFamily: "'Montserrat', sans-serif", WebkitTextStroke: '1.5px #091538', textShadow: '0 0 2px #091538', letterSpacing: '0.18em' }}>{category}</span>
                                        </div>
                                        <div className="px-6 py-1 rounded-b text-xs text-white uppercase tracking-widest mr-8 bg-gray-400" style={{ fontWeight: '900', fontStyle: 'italic', WebkitTextStroke: '0.3px #333', letterSpacing: '0.2em' }}>
                                            {hasAccess ? `Requests: ${pendingCounts[category] ?? 0}` : 'Submit Request'}
                                        </div>
                                    </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right Side - Sliding View Panel */}
                        <div className={`overflow-hidden transition-all duration-500 ease-out ${
                            showRequestToggle ? 'w-96 opacity-100' : 'w-0 opacity-0'
                        }`}>
                            <div className="w-96">
                                <div className="bg-white rounded-[20px] shadow-xl p-5 mb-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="text-sm font-semibold text-[#091538]">
                                            Head View Panel
                                        </label>
                                        <button
                                            onClick={() => setShowRequestToggle(false)}
                                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
                                            title="Close (ESC)"
                                        >
                                            <span className="text-gray-600 group-hover:text-red-500 font-bold">✕</span>
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500">Open department queues quickly.</p>
                                </div>

                                <div className="bg-white rounded-[20px] shadow-xl overflow-hidden">
                                    <div className="bg-[#091538] px-5 py-3">
                                        <h3 className="font-bold text-white text-lg">Requests by Department</h3>
                                    </div>
                                    <div className="p-4 space-y-2 h-[480px] overflow-y-auto">
                                        {categories.filter(canAccessDepartment).length > 0 ? (
                                            categories.filter(canAccessDepartment).map((category) => (
                                                <div
                                                    key={category}
                                                    className="p-3 bg-gray-50 rounded-lg border-l-4 border-[#091538] hover:bg-gray-100 transition-colors"
                                                >
                                                    <p className="text-sm font-semibold text-[#091538]">{category}</p>
                                                    <p className="text-xs text-gray-600 mt-1">Pending: {pendingCounts[category] ?? 0}</p>
                                                    <button
                                                        onClick={() => window.location.href = getHeadViewRoute(category)}
                                                        className="mt-2 text-xs bg-[#091538] text-white px-3 py-1 rounded-md hover:bg-[#0a1f50] transition-colors"
                                                    >
                                                        Open
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-sm text-gray-500 italic text-center py-3">
                                                No department access configured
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