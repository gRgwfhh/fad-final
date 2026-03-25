import React, { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import DesignationDropdown from './DesignationDropdown';

const buildProfileState = (user) => ({
    first_name: user?.first_name ?? user?.firstname ?? '',
    middle_name: user?.middle_name ?? user?.middlename ?? '',
    last_name: user?.last_name ?? user?.lastname ?? '',
    suffix: user?.suffix ?? '',
    designation_id: user?.designation_id ?? '',
    contact: user?.contact ?? '',
    place_of_birth: user?.place_of_birth ?? '',
    email: user?.email ?? '',
    profile_image: null,
});

const resolveProfileImage = (profileImage) => {
    if (!profileImage) {
        return '/images/def_prof.jpg';
    }

    return profileImage.startsWith('http') || profileImage.startsWith('/') || profileImage.startsWith('data')
        ? profileImage
        : `/${profileImage}`;
};

export default function Header({ user, role = 'head', accountLabel = 'Account', unreadNotifications = 0 }) {
    const isAdmin = role === 'admin';
    const useHeadStyleNameLayout = role === 'head' || role === 'admin';
    const initialProfile = buildProfileState(user);
    const initialImageSrc = resolveProfileImage(user?.profile_image);

    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationCount, setNotificationCount] = useState(unreadNotifications);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [profileTab, setProfileTab] = useState('edit'); // 'edit' or 'password'
    const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
    const [passwordErrors, setPasswordErrors] = useState({});
    const [savedProfile, setSavedProfile] = useState(initialProfile);
    const [savedImageSrc, setSavedImageSrc] = useState(initialImageSrc);
    const [preview, setPreview] = useState(initialImageSrc);
    const [form, setForm] = useState(initialProfile);

    const fileRef = useRef();
    const headerRef = useRef();
    const dropdownRef = useRef();
    const notificationRef = useRef();
    const imageSrc = preview || '/images/def_prof.jpg';
    const updateEndpoint = role === 'head' ? '/head/profile/update' : (role === 'employee' ? '/employee/profile/update' : '/admin/profile/update');
    // Display name uses form state to reflect real-time updates
    const middleInitial = String(form.middle_name || '').trim().charAt(0);
    const displayName = `${form.first_name || 'User'}${middleInitial ? ` ${middleInitial}.` : ''} ${form.last_name || ''}${form.suffix ? ` ${form.suffix}` : ''}`.trim() || 'User';

    useEffect(() => {
        const nextProfile = buildProfileState(user);
        const nextImageSrc = resolveProfileImage(user?.profile_image);

        setSavedProfile(nextProfile);
        setSavedImageSrc(nextImageSrc);
        setPreview(nextImageSrc);
        setForm(nextProfile);
    }, [user]);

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
        fd.append('middle_name', form.middle_name || '');
        fd.append('last_name', form.last_name);
        fd.append('suffix', form.suffix || '');
        if (!isAdmin && form.designation_id !== '') {
            fd.append('designation_id', String(form.designation_id));
        }
        if (!isAdmin) {
            fd.append('contact', form.contact || '');
            fd.append('place_of_birth', form.place_of_birth || '');
        }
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
                const nextSavedProfile = {
                    first_name: form.first_name,
                    middle_name: form.middle_name || '',
                    last_name: form.last_name,
                    suffix: form.suffix || '',
                    designation_id: form.designation_id,
                    contact: form.contact || '',
                    place_of_birth: form.place_of_birth || '',
                    email: form.email,
                    profile_image: null,
                };
                const nextImageSrc = data.profile_image
                    ? resolveProfileImage(data.profile_image)
                    : savedImageSrc;

                setSavedProfile(nextSavedProfile);
                setSavedImageSrc(nextImageSrc);
                setForm(nextSavedProfile);

                if (data.profile_image) {
                    setPreview(nextImageSrc);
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

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordErrors({});

        if (passwordForm.new_password !== passwordForm.confirm_password) {
            setPasswordErrors({ confirm_password: 'Passwords do not match' });
            return;
        }

        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const endpoint = role === 'head' ? '/head/change-password' : (role === 'employee' ? '/employee/change-password' : '/admin/change-password');

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                body: JSON.stringify({
                    email: email,
                    current_password: passwordForm.current_password,
                    new_password: passwordForm.new_password,
                    confirm_password: passwordForm.confirm_password,
                }),
            });

            const data = await res.json();

            if (res.status === 200) {
                setShowSuccess(true);
                setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
                setTimeout(() => {
                    setProfileOpen(false);
                    setProfileTab('edit');
                }, 2000);
                return;
            }

            if (res.status === 422 && data.errors) {
                setPasswordErrors(data.errors);
            } else {
                setPasswordErrors({ general: data.message || 'An error occurred' });
            }
        } catch (error) {
            console.error('Password change error:', error);
            setPasswordErrors({ general: 'Network error' });
        }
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

    // Listen for real-time notifications
    useEffect(() => {
        if (!window.Echo || !user) return;

        const userId = user.id;
        const channelName = `${role}.${userId}`;

        console.log(`Subscribing to private channel: ${channelName}`);

        const channel = window.Echo.private(channelName)
            .listen('.NotificationSent', (event) => {
                console.log('New notification received:', event);
                
                // Add notification to the list
                setNotifications(prev => [event.notification, ...prev]);
                
                // Increment unread count
                setNotificationCount(prev => prev + 1);
            });

        return () => {
            console.log(`Unsubscribing from channel: ${channelName}`);
            channel.stopListening('.NotificationSent');
            window.Echo.leave(channelName);
        };
    }, [user, role]);

    const handleNotificationClick = async () => {
        setNotificationOpen(!notificationOpen);
        setDropdownOpen(false);
        
        // Fetch notifications when opening
        if (!notificationOpen) {
            try {
                const response = await fetch('/notifications', {
                    headers: {
                        'Accept': 'application/json',
                    },
                });
                const data = await response.json();
                setNotifications(data.notifications || []);
            } catch (error) {
                console.error('Error fetching notifications:', error);
            }
        }
    };

    const handleNotificationRead = async (notification) => {
        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            await fetch('/notifications/read', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ notification_id: notification.id }),
            });
            
            // Update local state
            setNotifications(notifications.map(n => 
                n.id === notification.id ? { ...n, is_read: true } : n
            ));
            setNotificationCount(Math.max(0, notificationCount - 1));
            
            // Navigate based on role and notification type
            if (notification.related_request_id) {
                setNotificationOpen(false);
                
                if (role === 'employee') {

    // ✅ PCV APPROVED → go to LIQUIDATION PAGE
    if (
        notification.type === 'budget_request_approved' ||
        notification.type === 'request_approved'
    ) {
        router.visit(`/employee/budget/request/${notification.related_request_id}`);
    }

    // ❌ OTHER REQUESTS → go to document viewer
    else if (
        notification.type === 'procurement_request_approved' || 
        notification.type === 'procurement_request_rejected' ||
        notification.type === 'request_rejected' ||
        notification.type === 'request_completed'
    ) {
        router.visit(`/employee/document/${notification.related_request_id}`);
    }

    else {
        router.visit('/employee_dashboard');
    }
} else if (role === 'head') {
    const rawType = String(notification.type || '').toLowerCase();
    if (rawType === 'budget_request_approved') {
        router.visit(`/employee/budget/request/${notification.related_request_id}`);
        return;
    }
    const isLiquidationNotification = rawType.includes('liquidation');
    const isApprovedNotification = rawType.includes('approved');
    const isRejectedNotification = rawType.includes('rejected') || rawType.includes('declined');
    const isProcurementNotification = rawType.includes('procurement') || rawType.includes('rfq');
    const isBudgetNotification = rawType.includes('budget') || rawType.includes('pcv') || rawType.includes('liquidation');
    const isAccountingNotification = rawType.includes('accounting') || rawType.includes('coaf') || rawType.includes('conpca') || rawType.includes('cnpca');
    const isConpcaNotification = rawType.includes('conpca') || rawType.includes('cnpca');
    const notificationType = encodeURIComponent(notification.type || '');
    const requestSource = isProcurementNotification
        ? (rawType.includes('rfq') ? 'rfq' : 'procurement_requests')
        : isBudgetNotification
            ? 'budget_requests'
            : isConpcaNotification
                ? 'conpca_documents'
            : isAccountingNotification
                ? 'accounting_documents'
                : 'requests';
    const targetTab = isLiquidationNotification
        ? 'liquidations'
        : isApprovedNotification
            ? 'approved'
            : isRejectedNotification
                ? 'rejected'
                : 'pending';
    const targetPath = '/head/requests';
    router.visit(`${targetPath}?tab=${targetTab}&request_id=${notification.related_request_id}&request_source=${requestSource}&notification_type=${notificationType}`);
}
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            await fetch('/notifications/read-all', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': token,
                    'Accept': 'application/json',
                },
            });
            
            // Update local state
            setNotifications(notifications.map(n => ({ ...n, is_read: true })));
            setNotificationCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const formatNotificationTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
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
                        {notificationCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                {notificationCount > 9 ? '9+' : notificationCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Notification Panel */}
                {notificationOpen && (
                    <div className="absolute top-20 right-10 w-80 bg-white rounded-xl border border-gray-200 shadow-xl z-50 max-h-96 overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
                            <p className="text-sm font-black uppercase tracking-widest text-gray-700">Notifications</p>
                            {notificationCount > 0 && (
                                <button 
                                    onClick={handleMarkAllRead}
                                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>
                        <div className="divide-y divide-gray-100">
                            {notifications.length > 0 ? (
                                notifications.map((notification) => {
                                    const isApproved = notification.type === 'procurement_request_approved' || notification.type === 'request_approved' || notification.type === 'budget_request_approved';
                                    const isRejected = notification.type === 'procurement_request_rejected' || notification.type === 'request_rejected' || notification.type === 'budget_request_rejected';
                                    const isLiquidation = notification.type === 'budget_liquidation_submitted';
                                    const hasDocument = notification.related_request_id && (isApproved || isRejected || notification.type === 'request_completed' || isLiquidation);
                                    const hasHeadNavigation = role === 'head' && !!notification.related_request_id;
                                    
                                    return (
                                        <div 
                                            key={notification.id}
                                            className={`px-4 py-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.is_read ? 'bg-blue-50' : ''}`}
                                            onClick={() => handleNotificationRead(notification)}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-2">
                                                    {isApproved && (
                                                        <span className="text-green-600">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                        </span>
                                                    )}
                                                    {isRejected && (
                                                        <span className="text-red-600">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                            </svg>
                                                        </span>
                                                    )}
                                                    <p className="text-xs font-bold text-gray-700">{notification.title}</p>
                                                </div>
                                                {!notification.is_read && (
                                                    <span className="bg-blue-500 rounded-full h-2 w-2 flex-shrink-0 mt-1"></span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                                            {(hasDocument && role === 'employee') || hasHeadNavigation ? (
                                                <p className="text-[10px] text-blue-600 font-semibold mt-1">
                                                    📄 Click to view document
                                                </p>
                                            ) : null}
                                            <p className="text-[10px] text-gray-400 mt-2">{formatNotificationTime(notification.created_at)}</p>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="px-4 py-4">
                                    <p className="text-xs font-bold text-gray-700">No Notifications</p>
                                    <p className="text-xs text-gray-600 mt-1">You're all caught up!</p>
                                </div>
                            )}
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
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] overflow-y-auto">
                    <div className="bg-white rounded-3xl p-10 w-[550px] relative shadow-2xl my-8">
                        <button onClick={() => { setProfileOpen(false); setEditMode(false); setProfileTab('edit'); }} className="absolute top-6 right-6 text-3xl text-gray-600 hover:text-gray-900 transition-colors font-black">×</button>
                        <h2 className="text-2xl font-black text-[#091538] mb-8 uppercase tracking-wider">Your Account</h2>

                        {/* Tab Buttons */}
                        <div className="flex gap-4 mb-8">
                            <button
                                onClick={() => { setProfileTab('edit'); setEditMode(false); }}
                                className={`flex-1 py-2 rounded-lg font-black uppercase tracking-wide transition-colors ${
                                    profileTab === 'edit'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Profile
                            </button>
                            <button
                                onClick={() => setProfileTab('password')}
                                className={`flex-1 py-2 rounded-lg font-black uppercase tracking-wide transition-colors ${
                                    profileTab === 'password'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Change Password
                            </button>
                        </div>

                        {/* Edit Profile Tab */}
                        {profileTab === 'edit' && (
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

                                <div className={useHeadStyleNameLayout ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4'}>
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">First Name</label>
                                        <input type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Middle Name</label>
                                        <input type="text" value={form.middle_name} onChange={(e) => setForm({ ...form, middle_name: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Last Name</label>
                                        <input type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Suffix</label>
                                        <input type="text" value={form.suffix} onChange={(e) => setForm({ ...form, suffix: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" placeholder="Jr., Sr., III" />
                                    </div>
                                </div>

                                {!isAdmin && (
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Designation</label>
                                        <div className={editMode ? '' : 'pointer-events-none opacity-90'}>
                                            <DesignationDropdown
                                                value={form.designation_id}
                                                onChange={(id) => setForm({ ...form, designation_id: id })}
                                                placeholder="Select designation..."
                                            />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Email</label>
                                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={!editMode} className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium" />
                                </div>

                                {!isAdmin && (
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Contact Number</label>
                                        <input
                                            type="text"
                                            value={form.contact}
                                            onChange={(e) => setForm({ ...form, contact: e.target.value })}
                                            disabled={!editMode}
                                            className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium"
                                        />
                                    </div>
                                )}

                                {!isAdmin && (
                                    <div>
                                        <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Place of Birth</label>
                                        <input
                                            type="text"
                                            value={form.place_of_birth}
                                            onChange={(e) => setForm({ ...form, place_of_birth: e.target.value })}
                                            disabled={!editMode}
                                            className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors disabled:bg-gray-100 font-medium"
                                        />
                                    </div>
                                )}

                                <div className="flex gap-4 pt-4">
                                    {!editMode ? (
                                        <button type="button" onClick={() => setEditMode(true)} className="flex-1 bg-[#091538] text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg">Edit Profile</button>
                                    ) : (
                                        <>
                                            <button type="button" onClick={() => { setEditMode(false); setForm(savedProfile); setPreview(savedImageSrc); }} className="flex-1 bg-gray-400 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide">Cancel</button>
                                            <button type="submit" className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg">Save Changes</button>
                                        </>
                                    )}
                                </div>
                            </form>
                        )}

                        {/* Change Password Tab */}
                        {profileTab === 'password' && (
                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                {passwordErrors.general && (
                                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
                                        {passwordErrors.general}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.current_password}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        required
                                    />
                                    {passwordErrors.current_password && <p className="text-red-500 text-xs mt-1">{passwordErrors.current_password[0]}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.new_password}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        required
                                    />
                                    {passwordErrors.new_password && <p className="text-red-500 text-xs mt-1">{passwordErrors.new_password[0]}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Confirm Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirm_password}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-[#091538] outline-none transition-colors font-medium"
                                        required
                                    />
                                    {passwordErrors.confirm_password && <p className="text-red-500 text-xs mt-1">{passwordErrors.confirm_password}</p>}
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => { setProfileTab('edit'); setPasswordForm({ current_password: '', new_password: '', confirm_password: '' }); setPasswordErrors({}); }}
                                        className="flex-1 bg-gray-400 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="flex-1 bg-green-600 text-white font-black py-3 rounded-lg hover:opacity-90 transition-opacity uppercase tracking-wide shadow-lg">
                                        Change Password
                                    </button>
                                </div>
                            </form>
                        )}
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
