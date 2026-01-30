import React, { useState, useRef, useEffect } from 'react';

export default function Header({ user, role = 'head', accountLabel = 'Account' }) {
    const initialImageSrc = user?.profile_image 
        ? (user.profile_image.startsWith('http') || user.profile_image.startsWith('/') || user.profile_image.startsWith('data') 
            ? user.profile_image 
            : `/${user.profile_image}`)
        : '/images/def_prof.jpg';

    const [notificationOpen, setNotificationOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [preview, setPreview] = useState(initialImageSrc);
    const [form, setForm] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        profile_image: null,
    });

    const fileRef = useRef();
    const headerRef = useRef();
    const dropdownRef = useRef();
    const notificationRef = useRef();
    const imageSrc = preview || '/images/def_prof.jpg';
    const updateEndpoint = role === 'head' ? '/head/profile/update' : '/employee/profile/update';
    // Display name uses form state to reflect real-time updates
    const displayName = `${form.first_name || 'User'} ${form.last_name || ''}`.trim() || 'User';

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [showSuccess]);

    const submitProfile = async (e) => {
        e.preventDefault();
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        const fd = new FormData();
        fd.append('first_name', form.first_name);
        fd.append('last_name', form.last_name);
        fd.append('email', form.email);
        if (form.profile_image) fd.append('profile_image', form.profile_image);

        try {
            const res = await fetch(updateEndpoint, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': token,
                    'Accept': 'application/json',
                },
                body: fd,
            });

            if (res.redirected) {
                window.location.href = res.url;
                return;
            }

            const data = await res.json();
            if (data.errors) {
                alert(Object.values(data.errors)[0][0]);
                return;
            }

            if (data.success) {
                if (data.profile_image) {
                    const imagePath = data.profile_image.startsWith('/') ? data.profile_image : '/' + data.profile_image;
                    setPreview(imagePath);
                }
                setEditMode(false);
                setProfileOpen(false);
                setShowSuccess(true);
            }
        } catch (error) {
            console.error('Profile update error:', error);
            alert('An error occurred while updating your profile');
        }
    };

    const logout = async () => {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        await fetch('/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': token,
            },
            body: JSON.stringify({}),
        }).then(async (res) => {
            if (res.ok) {
                const data = await res.json();
                window.location.href = data.redirect || '/';
            }
        });
    };

    const handleFile = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target.result);
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                if (notificationOpen) setNotificationOpen(false);
                if (dropdownOpen) setDropdownOpen(false);
                if (profileOpen) { setProfileOpen(false); setEditMode(false); }
                if (logoutOpen) setLogoutOpen(false);
            }
        };

        const onClickOutside = (e) => {
            if (headerRef.current && !headerRef.current.contains(e.target)) {
                setNotificationOpen(false);
                setDropdownOpen(false);
            }
        };

        window.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onClickOutside);
        return () => {
            window.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onClickOutside);
        };
    }, [notificationOpen, dropdownOpen, profileOpen, logoutOpen]);

    const handleNotificationClick = () => {
        setNotificationOpen(!notificationOpen);
        setDropdownOpen(false);
    };

    const handleDropdownClick = () => {
        setDropdownOpen(!dropdownOpen);
        setNotificationOpen(false);
    };

    return (
        <>
            {/* Success Toast Alert */}
            {showSuccess && (
                <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000] animate-pulse">
                    Profile Updated Successfully!
                </div>
            )}

            {/* Navigation Header */}
            <nav ref={headerRef} className="bg-white w-full px-10 py-4 flex justify-between items-center shadow-lg relative z-50">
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
                    <div className="flex items-center gap-4 cursor-pointer" onClick={handleDropdownClick}>
                        <div className="text-right">
                            <p className="text-sm text-gray-900 leading-none" style={{ fontWeight: '900', WebkitTextStroke: '0.3px #000' }}>
                                {displayName.toUpperCase()}
                            </p>
                            <p className="text-[10px] font-bold text-gray-400">Online <span className="text-green-500">•</span></p>
                        </div>
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm">
                            <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                    </div>

                    <button onClick={handleNotificationClick} className="hover:scale-110 transition-transform relative">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    </button>
                </div>

                {/* Notification Panel */}
                {notificationOpen && (
                    <div className="absolute top-20 right-10 w-80 bg-white rounded-xl border border-gray-200 shadow-xl z-50 max-h-96 overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3">
                            <p className="text-sm font-black uppercase tracking-widest text-gray-700">Notifications</p>
                        </div>
                        <div className="divide-y divide-gray-100">
                            <div className="px-4 py-4 hover:bg-gray-50 transition-colors cursor-pointer">
                                <p className="text-xs font-bold text-gray-700">System Notification</p>
                                <p className="text-xs text-gray-600 mt-1">No new notifications at the moment</p>
                                <p className="text-[10px] text-gray-400 mt-2">Just now</p>
                            </div>
                        </div>
                    </div>
                )}

                {dropdownOpen && (
                    <div className="absolute top-20 right-8 w-[180px] bg-white rounded-xl border border-gray-200 shadow-lg z-50">
                        <div className="px-4 py-3">
                            <p className="text-[9px] font-black uppercase tracking-widest text-gray-500 border-b pb-2 mb-2">{accountLabel}</p>
                            <button onClick={() => { setProfileOpen(true); setDropdownOpen(false); }} className="w-full text-left py-2 text-xs font-black text-gray-700 hover:bg-gray-50 rounded uppercase transition-colors">Profile</button>
                            <button onClick={() => { setLogoutOpen(true); setDropdownOpen(false); }} className="w-full text-left py-2 text-xs font-black text-red-600 hover:bg-red-50 rounded uppercase flex justify-between items-center transition-colors">
                                <span>Logout</span>
                                <span className="bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">!</span>
                            </button>
                        </div>
                    </div>
                )}
            </nav>

            {/* Profile Modal */}
            {profileOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]">
                    <div className="bg-white rounded-3xl p-10 w-[550px] relative shadow-2xl">
                        <button onClick={() => { setProfileOpen(false); setEditMode(false); }} className="absolute top-6 right-6 text-3xl text-gray-600 hover:text-gray-900 transition-colors font-black">×</button>
                        <h2 className="text-2xl font-black text-[#091538] mb-8 uppercase tracking-wider">Your Profile</h2>

                        <form onSubmit={submitProfile} className="space-y-6">
                            <div className="flex flex-col items-center">
                                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-200 mb-4 shadow-lg">
                                    <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
                                </div>
                                {editMode && (
                                    <>
                                        <input type="file" ref={fileRef} onChange={(e) => { setForm({ ...form, profile_image: e.target.files[0] }); handleFile(e.target.files[0]); }} accept="image/*" className="hidden" />
                                        <button type="button" onClick={() => fileRef.current?.click()} className="text-sm font-bold text-blue-600 hover:text-blue-800 underline uppercase tracking-wide">Change Photo</button>
                                    </>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">First Name</label>
                                    <input type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Last Name</label>
                                    <input type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Email</label>
                                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                            </div>

                            <div className="flex gap-4 pt-4">
                                {!editMode ? (
                                    <button type="button" onClick={() => setEditMode(true)} className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg">Edit Profile</button>
                                ) : (
                                    <>
                                        <button type="button" onClick={() => { setEditMode(false); setForm({ first_name: user?.first_name || '', last_name: user?.last_name || '', email: user?.email || '', profile_image: null }); setPreview(initialImageSrc); }} className="flex-1 bg-gray-400 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide">Cancel</button>
                                        <button type="submit" className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg">Save Changes</button>
                                    </>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            {logoutOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100]">
                    <div className="bg-white rounded-3xl p-10 w-[450px] text-center shadow-2xl">
                        <div className="mb-6">
                            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </div>
                            <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase">Confirm Logout</h3>
                            <p className="text-gray-600 font-medium">Are you sure you want to log out?</p>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={() => setLogoutOpen(false)} className="flex-1 bg-gray-300 text-gray-700 font-black py-3 rounded-lg hover:bg-gray-400 transition-colors uppercase tracking-wide">Cancel</button>
                            <button onClick={logout} className="flex-1 bg-red-600 text-white font-black py-3 rounded-lg hover:bg-red-700 transition-colors uppercase tracking-wide shadow-lg">Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
