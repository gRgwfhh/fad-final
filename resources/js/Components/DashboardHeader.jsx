import React from 'react';

export default function DashboardHeader({
    displayName,
    imageSrc,
    onToggleNotif,
    onToggleDropdown,
    dropdownOpen,
    onOpenProfile,
    onOpenLogout,
    accountLabel = 'Account',
}) {
    return (
        <nav className="bg-white w-full px-10 py-4 flex justify-between items-center shadow-lg relative z-50">
            <div className="flex items-center gap-4">
                <img src="/images/dmw.png" alt="Logo" className="w-12 h-12" />
                <h1
                    className="text-[#091538] text-lg italic uppercase tracking-wider"
                    style={{ fontWeight: '900', WebkitTextStroke: '0.5px #091538', letterSpacing: '0.2em' }}
                >
                    DEPARTMENT OF MIGRANT WORKERS RO - X
                </h1>
            </div>

            <div className="flex items-center gap-8">
                <button onClick={onToggleNotif} className="hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                </button>

                <div className="flex items-center gap-4 cursor-pointer" onClick={onToggleDropdown}>
                    <div className="text-right">
                        <p className="text-sm text-gray-900 leading-none" style={{ fontWeight: '900', WebkitTextStroke: '0.3px #000' }}>
                            {(displayName || '').toUpperCase()}
                        </p>
                        <p className="text-[10px] font-bold text-gray-400">Online <span className="text-green-500">•</span></p>
                    </div>
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm">
                        <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                </div>
            </div>

            {dropdownOpen && (
                <div className="absolute top-20 right-8 w-[180px] bg-white rounded-xl border border-gray-200 shadow-lg z-50">
                    <div className="px-4 py-3">
                        <p className="text-[9px] font-black uppercase tracking-widest text-gray-500 border-b pb-2 mb-2">{accountLabel}</p>
                        <button onClick={onOpenProfile} className="w-full text-left py-2 text-xs font-black text-gray-700 hover:bg-gray-50 rounded uppercase transition-colors">Profile</button>
                        <button onClick={onOpenLogout} className="w-full text-left py-2 text-xs font-black text-red-600 hover:bg-red-50 rounded uppercase flex justify-between items-center transition-colors">
                            <span>Logout</span>
                            <span className="bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">!</span>
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
