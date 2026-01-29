import React, { useState, useRef, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import DashboardHeader from '../Components/DashboardHeader';

export default function HeadDashboard({ head, categories = [], status }) {
    const [notifOpen, setNotifOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [sideMenuOpen, setSideMenuOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(status === 'success');
    const [preview, setPreview] = useState(head?.profile_image || 'images/def_prof.jpg');
    const [form, setForm] = useState({
        first_name: head?.first_name || '',
        last_name: head?.last_name || '',
        email: head?.email || '',
        profile_image: null,
    });

    // Normalize image path so it always resolves correctly in the browser
    const imageSrc = preview
        ? (preview.startsWith('http') || preview.startsWith('/') || preview.startsWith('data:') ? preview : '/' + preview)
        : '/images/def_prof.jpg';
    const fileRef = useRef();

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [showSuccess]);

    const toggleNotif = () => { setNotifOpen(v => !v); setDropdownOpen(false); };
    const toggleDropdown = () => setDropdownOpen(v => !v);
    const openProfile = () => { setProfileOpen(true); setDropdownOpen(false); };
    const toggleSideMenu = () => setSideMenuOpen(v => !v);

    const submitProfile = async (e) => {
        e.preventDefault();
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        const fd = new FormData();
        fd.append('first_name', form.first_name);
        fd.append('last_name', form.last_name);
        fd.append('email', form.email);
        if (form.profile_image) fd.append('profile_image', form.profile_image);

        try {
            const res = await fetch('/head/profile/update', {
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
                // Update profile image in session storage for persistence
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

    // Close notifications, dropdowns and modals when user presses Escape
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') {
                if (sideMenuOpen) setSideMenuOpen(false);
                if (notifOpen) setNotifOpen(false);
                if (dropdownOpen) setDropdownOpen(false);
                if (profileOpen) { setProfileOpen(false); setEditMode(false); }
                if (logoutOpen) setLogoutOpen(false);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [sideMenuOpen, notifOpen, dropdownOpen, profileOpen, logoutOpen]);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Head Dashboard" />

            {/* Success Toast Alert */}
            {showSuccess && (
                <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-8 py-3 rounded-full font-black uppercase text-sm italic shadow-lg z-[1000] animate-pulse">
                    Profile Updated Successfully!
                </div>
            )}

            <DashboardHeader
                displayName={`${form.first_name} ${form.last_name}`}
                imageSrc={imageSrc}
                onToggleNotif={toggleNotif}
                onToggleDropdown={toggleDropdown}
                dropdownOpen={dropdownOpen}
                onOpenProfile={openProfile}
                onOpenLogout={() => setLogoutOpen(true)}
                accountLabel="Head Account"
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
                            <a href="#" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Dashboard</a>
                            <a href="#" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Requests</a>
                            <a href="#" className="text-white font-black uppercase text-sm italic hover:text-[#091538]">Review</a>
                        </div>
                    )}
                </div>

                {/* Main Dashboard Grid */}
                <main className="w-full px-8 py-16 flex items-center justify-center min-h-[calc(100vh-80px)]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    <div className={`grid grid-cols-2 gap-x-24 gap-y-24 w-full max-w-7xl transition-transform duration-400 ${sideMenuOpen ? 'translate-x-24' : ''}`}>
                        {categories.map((category, i) => (
                            <div key={i} className="flex flex-col items-end" onClick={() => alert('Opening Database: ' + category)}>
                                <div className="w-full h-32 bg-white rounded-3xl shadow-2xl flex items-center justify-center hover:shadow-3xl cursor-pointer transition-shadow">
                                    <span className="text-[#091538] text-3xl tracking-widest text-center px-8 uppercase" style={{ fontWeight: '900', fontStyle: 'italic', fontFamily: "'Montserrat', sans-serif", WebkitTextStroke: '1.5px #091538', textShadow: '0 0 2px #091538', letterSpacing: '0.18em' }}>{category}</span>
                                </div>
                                <div className="bg-gray-400 px-6 py-1 rounded-b text-xs text-gray-700 uppercase tracking-widest mr-8" style={{ fontWeight: '900', fontStyle: 'italic', WebkitTextStroke: '0.3px #333', letterSpacing: '0.2em' }}>Requests:</div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>

            {/* Notifications Panel */}
            <div className={`fixed right-0 top-0 bg-white rounded-l-3xl w-96 h-screen p-12 transform transition-transform z-40 ${notifOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <button onClick={toggleNotif} className="absolute top-8 left-8 text-gray-400 hover:text-red-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div className="mt-12 text-center">
                    <h2 className="font-black text-[#091538] text-2xl uppercase italic tracking-tighter mb-10">Notifications</h2>
                    <div className="h-[1px] bg-gray-100 w-full mb-10"></div>
                    <p className="text-gray-400 font-bold italic">No new requests or alerts</p>
                </div>
            </div>

            {/* Profile Modal */}
            {profileOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={() => setProfileOpen(false)}>
                    <div className="bg-white rounded-2xl w-[650px] p-12 flex gap-10 relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setProfileOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-red-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>

                        <div className="w-1/3 text-center">
                            <img src={imageSrc} alt="Profile Preview" className="w-40 h-40 rounded-full border-4 border-[#091538] p-1 mb-4 object-cover mx-auto" />
                            <p className="font-black text-[10px] text-gray-400 uppercase italic mb-6 tracking-widest">Head Controls</p>
                            <button type="button" onClick={() => fileRef.current.click()} className="w-full border-2 border-gray-200 py-2 text-[10px] font-black uppercase mb-2 hover:bg-gray-50 transition-all">Change Photo</button>
                            <button onClick={() => setEditMode(true)} className={`w-full border-2 border-[#091538] bg-[#091538] text-white py-2 text-[10px] font-black uppercase transition-all ${editMode ? 'hidden' : ''}`}>Edit Details</button>
                        </div>

                        <div className="w-2/3 pt-6">
                            <form onSubmit={submitProfile} encType="multipart/form-data">
                                <input type="file" name="profile_image" ref={fileRef} accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files[0]; setForm({...form, profile_image: f}); handleFile(f); if(!editMode) setEditMode(true); }} />

                                {!editMode && (
                                    <div>
                                        <h2 className="text-4xl font-black text-[#091538] uppercase italic leading-none mb-2 tracking-tighter">{(form.first_name + ' ' + form.last_name).toUpperCase()}</h2>
                                        <p className="text-gray-400 font-bold text-sm mb-8 italic tracking-widest">POSITION: UNIT HEAD</p>
                                        <div className="space-y-3">
                                            <p className="text-gray-600 font-bold text-sm flex items-center gap-2"><span className="w-2 h-2 bg-blue-600 rounded-full"></span> {form.email || 'No email set'}</p>
                                        </div>
                                    </div>
                                )}

                                {editMode && (
                                    <div className="space-y-4">
                                        <h2 className="text-xl font-black text-[#091538] uppercase italic mb-4">Update Head Profile</h2>
                                        <input type="text" name="first_name" value={form.first_name} onChange={(e) => setForm({...form, first_name: e.target.value})} className="w-full border-b-2 border-gray-200 focus:border-[#091538] outline-none py-1 text-sm font-bold" />
                                        <input type="text" name="last_name" value={form.last_name} onChange={(e) => setForm({...form, last_name: e.target.value})} className="w-full border-b-2 border-gray-200 focus:border-[#091538] outline-none py-1 text-sm font-bold" />
                                        <input type="email" name="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="w-full border-b-2 border-gray-200 focus:border-[#091538] outline-none py-1 text-sm font-bold" />
                                        <div className="flex gap-2 pt-4">
                                            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded font-black text-[10px] uppercase">Save Changes</button>
                                            <button type="button" onClick={() => setEditMode(false)} className="bg-gray-200 text-gray-600 px-4 py-2 rounded font-black text-[10px] uppercase">Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Modal */}
            {logoutOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={() => setLogoutOpen(false)}>
                    <div className="bg-white rounded-3xl p-10 w-[400px] text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 font-black text-2xl italic">!</div>
                        <h2 className="text-2xl font-black text-[#091538] uppercase italic mb-2">Logout?</h2>
                        <p className="text-gray-500 font-bold text-sm mb-8 italic">Are you sure you want to exit your Head session?</p>
                        <div className="flex gap-4">
                            <button onClick={() => setLogoutOpen(false)} className="flex-1 py-3 bg-gray-100 rounded-xl font-black text-gray-500 uppercase text-xs">Cancel</button>
                            <button onClick={logout} className="flex-1 py-3 bg-red-600 rounded-xl font-black text-white uppercase text-xs hover:bg-red-700 transition-colors">Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}