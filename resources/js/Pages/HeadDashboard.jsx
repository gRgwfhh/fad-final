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
    const toggleSideMenu = () => setSideMenuOpen(v => !v);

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
            if (e.key === 'Escape' && sideMenuOpen) {
                setSideMenuOpen(false);
            }
        };

        window.addEventListener('keydown', handleEscKey);
        return () => window.removeEventListener('keydown', handleEscKey);
    }, [sideMenuOpen]);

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
                    <div className={`grid grid-cols-2 gap-x-24 gap-y-24 w-full max-w-7xl transition-transform duration-400 ${sideMenuOpen ? 'translate-x-24' : ''}`}>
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
                </main>
            </div>
        </div>
    );
}