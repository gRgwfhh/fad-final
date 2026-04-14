import React, { useState } from 'react';
import { Head, Link, usePage, useForm } from '@inertiajs/react';
import Header from '../../Components/Header';
import DesignationDropdown from '../../Components/DesignationDropdown';

export default function AdminDashboard() {
    const { admin, statistics = {}, auditLogs = [], pendingRequests = [], completedRequests = [], archivedRequests = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState(null);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showDesignationsModal, setShowDesignationsModal] = useState(false);
    const [showAddDesignationModal, setShowAddDesignationModal] = useState(false);
    const [showEditDesignationModal, setShowEditDesignationModal] = useState(false);
    const [showDeleteDesignationConfirm, setShowDeleteDesignationConfirm] = useState(false);
    const [designations, setDesignations] = useState([]);
    const [editingDesignation, setEditingDesignation] = useState(null);
    const [deletingDesignation, setDeletingDesignation] = useState(null);
    const [newDesignationName, setNewDesignationName] = useState('');
    const [newDesignationDesc, setNewDesignationDesc] = useState('');
    const [designationLoading, setDesignationLoading] = useState(false);
    const [designationSuccess, setDesignationSuccess] = useState('');
    const [designationError, setDesignationError] = useState('');
    const [showOfficesModal, setShowOfficesModal] = useState(false);
    const [showAddOfficeModal, setShowAddOfficeModal] = useState(false);
    const [showEditOfficeModal, setShowEditOfficeModal] = useState(false);
    const [showDeleteOfficeConfirm, setShowDeleteOfficeConfirm] = useState(false);
    const [offices, setOffices] = useState([]);
    const [editingOffice, setEditingOffice] = useState(null);
    const [deletingOffice, setDeletingOffice] = useState(null);
    const [newOfficeName, setNewOfficeName] = useState('');
    const [newOfficeDescription, setNewOfficeDescription] = useState('');
    const [officeLoading, setOfficeLoading] = useState(false);
    const [officeSuccess, setOfficeSuccess] = useState('');
    const [officeError, setOfficeError] = useState('');
    
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        department: '',
        designation_id: '',
        contact: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const departments = [
        'Human Resources',
        'Records',
        'Budget',
        'Accounting',
        'Supplies',
        'Procurement',
    ];

    const handleRegisterSubmit = (e) => {
        e.preventDefault();
        post('/register-head', {
            onSuccess: () => {
                setShowRegisterModal(false);
                setData({
                    first_name: '',
                    last_name: '',
                    department: '',
                    designation_id: '',
                    contact: '',
                    email: '',
                    password: '',
                    password_confirmation: '',
                });
            },
        });
    };

    // Handle Escape key to close modals
    React.useEffect(() => {
        const fetchDesignations = async () => {
            if (showDesignationsModal && designations.length === 0) {
                try {
                    const response = await fetch('/api/designations/list');
                    const data = await response.json();
                    setDesignations(data);
                } catch (error) {
                    console.error('Error fetching designations:', error);
                    setDesignationError('Failed to load designations');
                }
            }
        };
        fetchDesignations();

        const fetchOffices = async () => {
            if (showOfficesModal && offices.length === 0) {
                try {
                    const response = await fetch('/api/offices');
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }
                    const data = await response.json();
                    setOffices(data);
                    setOfficeError('');
                } catch (error) {
                    console.error('Error fetching offices:', error);
                    setOfficeError('Failed to load offices');
                }
            }
        };
        fetchOffices();

        const handleEscapeKey = (e) => {
            if (e.key === 'Escape') {
                if (showRegisterModal) {
                    setShowRegisterModal(false);
                }
                if (showDesignationsModal) {
                    setShowDesignationsModal(false);
                }
                if (showAddDesignationModal) {
                    setShowAddDesignationModal(false);
                }
                if (showEditDesignationModal) {
                    setShowEditDesignationModal(false);
                }
                if (showDeleteDesignationConfirm) {
                    setShowDeleteDesignationConfirm(false);
                }
                if (showEditOfficeModal) {
                    setShowEditOfficeModal(false);
                }
                if (showDeleteOfficeConfirm) {
                    setShowDeleteOfficeConfirm(false);
                }
                if (showOfficesModal) {
                    setShowOfficesModal(false);
                }
                if (showAddOfficeModal) {
                    setShowAddOfficeModal(false);
                }
            }
        };
        window.addEventListener('keydown', handleEscapeKey);
        return () => window.removeEventListener('keydown', handleEscapeKey);
    }, [showRegisterModal, showDesignationsModal, showAddDesignationModal, showEditDesignationModal, showDeleteDesignationConfirm, showOfficesModal, showAddOfficeModal, showEditOfficeModal, showDeleteOfficeConfirm, designations.length, offices.length]);

    const handleAddDesignation = async (e) => {
        e.preventDefault();
        
        if (!newDesignationName.trim()) {
            setDesignationError('Designation name is required');
            return;
        }

        setDesignationLoading(true);
        setDesignationError('');
        setDesignationSuccess('');

        try {
            const response = await fetch('/api/designations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({
                    name: newDesignationName,
                    description: newDesignationDesc,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setDesignationSuccess('Designation added successfully');
                setNewDesignationName('');
                setNewDesignationDesc('');
                setShowAddDesignationModal(false);
                const listResponse = await fetch('/api/designations/list');
                const listData = await listResponse.json();
                setDesignations(listData);
                setTimeout(() => setDesignationSuccess(''), 3000);
            } else {
                setDesignationError(data.message || 'Failed to add designation');
            }
        } catch (error) {
            setDesignationError('Error adding designation');
            console.error('Error:', error);
        } finally {
            setDesignationLoading(false);
        }
    };

    const handleEditDesignation = (designation) => {
        setEditingDesignation(designation);
        setNewDesignationName(designation.name);
        setNewDesignationDesc(designation.description || '');
        setDesignationError('');
        setDesignationSuccess('');
        setShowEditDesignationModal(true);
    };

    const handleSaveDesignation = async (e) => {
        e.preventDefault();
        
        if (!newDesignationName.trim()) {
            setDesignationError('Designation name is required');
            return;
        }

        setDesignationLoading(true);
        setDesignationError('');
        setDesignationSuccess('');

        try {
            const response = await fetch(`/api/designations/${editingDesignation.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({
                    name: newDesignationName,
                    description: newDesignationDesc,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setDesignationSuccess('Designation updated successfully');
                setShowEditDesignationModal(false);
                setNewDesignationName('');
                setNewDesignationDesc('');
                setEditingDesignation(null);
                const listResponse = await fetch('/api/designations/list');
                const listData = await listResponse.json();
                setDesignations(listData);
                setTimeout(() => setDesignationSuccess(''), 3000);
            } else {
                setDesignationError(data.message || 'Failed to update designation');
            }
        } catch (error) {
            setDesignationError('Error updating designation');
            console.error('Error:', error);
        } finally {
            setDesignationLoading(false);
        }
    };

    const handleDeleteDesignation = (designation) => {
        setDeletingDesignation(designation);
        setShowDeleteDesignationConfirm(true);
    };

    const confirmDeleteDesignation = async () => {
        if (!deletingDesignation) return;

        setShowDeleteDesignationConfirm(false);
        setDesignationLoading(true);
        setDesignationError('');
        setDesignationSuccess('');

        try {
            const response = await fetch(`/api/designations/${deletingDesignation.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
            });

            const data = await response.json();

            if (response.ok) {
                setDesignationSuccess('Designation deleted successfully');
                const listResponse = await fetch('/api/designations/list');
                const listData = await listResponse.json();
                setDesignations(listData);
                setDeletingDesignation(null);
                setTimeout(() => setDesignationSuccess(''), 3000);
            } else {
                setDesignationError(data.message || 'Failed to delete designation');
            }
        } catch (error) {
            setDesignationError('Error deleting designation');
            console.error('Error:', error);
        } finally {
            setDesignationLoading(false);
        }
    };

    const cancelDeleteDesignation = () => {
        setShowDeleteDesignationConfirm(false);
        setDeletingDesignation(null);
    };

    const handleAddOffice = async (e) => {
        e.preventDefault();
        
        if (!newOfficeName.trim()) {
            setOfficeError('Office name is required');
            return;
        }

        setOfficeLoading(true);
        setOfficeError('');
        setOfficeSuccess('');

        try {
            const response = await fetch('/api/offices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({
                    name: newOfficeName,
                    description: newOfficeDescription,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setOfficeSuccess('Office added successfully');
                setNewOfficeName('');
                setNewOfficeDescription('');
                setShowAddOfficeModal(false);
                const listResponse = await fetch('/api/offices');
                const listData = await listResponse.json();
                setOffices(listData);
                setTimeout(() => setOfficeSuccess(''), 3000);
            } else {
                setOfficeError(data.message || 'Failed to add office');
            }
        } catch (error) {
            setOfficeError('Error adding office');
            console.error('Error:', error);
        } finally {
            setOfficeLoading(false);
        }
    };

    const handleEditOffice = (office) => {
        setEditingOffice(office);
        setNewOfficeName(office.name);
        setNewOfficeDescription(office.description || '');
        setOfficeError('');
        setOfficeSuccess('');
        setShowEditOfficeModal(true);
    };

    const handleSaveOffice = async (e) => {
        e.preventDefault();
        
        if (!newOfficeName.trim()) {
            setOfficeError('Office name is required');
            return;
        }

        setOfficeLoading(true);
        setOfficeError('');
        setOfficeSuccess('');

        try {
            const response = await fetch(`/api/offices/${editingOffice.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({
                    name: newOfficeName,
                    description: newOfficeDescription,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setOfficeSuccess('Office updated successfully');
                setShowEditOfficeModal(false);
                setNewOfficeName('');
                setNewOfficeDescription('');
                setEditingOffice(null);
                const listResponse = await fetch('/api/offices');
                const listData = await listResponse.json();
                setOffices(listData);
                setTimeout(() => setOfficeSuccess(''), 3000);
            } else {
                setOfficeError(data.message || 'Failed to update office');
            }
        } catch (error) {
            setOfficeError('Error updating office');
            console.error('Error:', error);
        } finally {
            setOfficeLoading(false);
        }
    };

    const handleDeleteOffice = (office) => {
        setDeletingOffice(office);
        setShowDeleteOfficeConfirm(true);
    };

    const confirmDeleteOffice = async () => {
        if (!deletingOffice) return;

        setShowDeleteOfficeConfirm(false);
        setOfficeLoading(true);
        setOfficeError('');
        setOfficeSuccess('');

        try {
            const response = await fetch(`/api/offices/${deletingOffice.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
            });

            const data = await response.json();

            if (response.ok) {
                setOfficeSuccess('Office deleted successfully');
                const listResponse = await fetch('/api/offices');
                const listData = await listResponse.json();
                setOffices(listData);
                setDeletingOffice(null);
                setTimeout(() => setOfficeSuccess(''), 3000);
            } else {
                setOfficeError(data.message || 'Failed to delete office');
            }
        } catch (error) {
            setOfficeError('Error deleting office');
            console.error('Error:', error);
        } finally {
            setOfficeLoading(false);
        }
    };

    const cancelDeleteOffice = () => {
        setShowDeleteOfficeConfirm(false);
        setDeletingOffice(null);
    };
    
    // Pagination state for all tables
    const [auditPage, setAuditPage] = useState(1);
    const [pendingPage, setPendingPage] = useState(1);
    const [completedPage, setCompletedPage] = useState(1);
    const [archivedPage, setArchivedPage] = useState(1);
    const itemsPerPage = 5;

    /**
     * Formats date to Philippine Standard Time (PST)
     * Backend now sends correct timezone, so just format with en-PH locale
     */
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        
        const date = new Date(dateString);
        
        // Backend sends correct Asia/Manila time, just format with en-PH locale
        return date.toLocaleString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    /**
     * Calculates time elapsed from "Now" (System Time) vs "Submitted Date"
     */
    const calculateTimeElapsed = (submittedDate) => {
        if (!submittedDate) return '-';
        
        const now = new Date(); // Current System Time
        const submitted = new Date(submittedDate);
        const diffMs = now - submitted;

        // Prevent negative time if system clock is slightly behind server
        if (diffMs < 0) return 'Just now';

        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`;
        if (diffHours > 0) return `${diffHours}h ${diffMins % 60}m`;
        return `${diffMins}m`;
    };

    // Pagination helper
    const getPaginatedData = (data, page) => {
        const start = (page - 1) * itemsPerPage;
        return data.slice(start, start + itemsPerPage);
    };

    const getTotalPages = (dataLength) => {
        return Math.ceil(dataLength / itemsPerPage);
    };

    const renderTableContent = () => {
        let data = [];
        let currentPage = 1;
        let setCurrentPage = () => {};

        switch(activeTab) {
            case 'audit':
                data = auditLogs;
                currentPage = auditPage;
                setCurrentPage = setAuditPage;
                break;
            case 'pending':
                data = pendingRequests;
                currentPage = pendingPage;
                setCurrentPage = setPendingPage;
                break;
            case 'completed':
                data = completedRequests;
                currentPage = completedPage;
                setCurrentPage = setCompletedPage;
                break;
            case 'archives':
                data = archivedRequests;
                currentPage = archivedPage;
                setCurrentPage = setArchivedPage;
                break;
            default:
                return null;
        }

        const paginatedData = getPaginatedData(data, currentPage);
        const totalPages = getTotalPages(data.length);

        return (
            <div className="flex flex-col">
                {/* Table with scrollbar */}
                <div className="overflow-y-auto max-h-96 border-b border-gray-200">
                    {activeTab === 'audit' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ROLE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">USER</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">DATE/TIME (PHT)</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((log, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 capitalize">{log.role || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{log.user_name || log.email || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(log.created_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{log.action || '-'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No audit logs found</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'pending' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST ID</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST NAME</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">FORM TYPE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">DATE SUBMITTED</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">TIME ELAPSED</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 font-bold">#{req.id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.title || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.form_type || 'General'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.submitted_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700 font-semibold text-blue-600">{calculateTimeElapsed(req.submitted_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No pending requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'completed' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST ID</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUESTER</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">FORM TYPE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">SUBMITTED</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">COMPLETED</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 font-bold">#{req.id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.first_name} {req.last_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.form_type || 'General'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.submitted_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.completed_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No completed requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'archives' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST TITLE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">EMPLOYEE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ARCHIVED DATE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.title || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.first_name} {req.last_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.created_at)}</td>
                                            <td className="px-6 py-4 text-sm"><span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold capitalize">{req.status}</span></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No archived requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination Controls */}
                <div className="px-8 py-4 flex justify-between items-center bg-gray-50 border-t border-gray-200">
                    <div className="text-sm text-gray-600 font-semibold">
                        Showing {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, data.length)} of {data.length} items
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                        >
                            Previous
                        </button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-2 rounded-lg font-bold transition-all ${
                                        currentPage === page
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Admin Dashboard" />

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="px-10 py-10">
                {/* Statistics Overview */}
                <section className="w-full grid grid-cols-1 lg:grid-cols-5 gap-10">
                    <div className="bg-white rounded-2xl shadow-2xl border border-white/70 lg:col-span-2">
                        <div className="px-8 pt-6 pb-3">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Requests Statistics</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 px-8 pb-8">
                            {[
                                { label: 'Overall Requests', value: statistics.total_requests || 0 },
                                { label: 'Pending Requests', value: statistics.pending_requests || 0 },
                                { label: 'Approved Requests', value: statistics.completed_requests || 0 },
                                { label: 'Rejected Requests', value: statistics.rejected_requests || 0 },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                        <p className="text-3xl font-black text-[#091538] mt-2">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-2xl border border-white/70 lg:col-span-3">
                        <div className="px-8 pt-6 pb-3">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Account Statistics</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 px-8 pb-6">
                            {[
                                { label: 'Total Heads', value: statistics.totalHeads || 0 },
                                { label: 'Total Employees', value: statistics.totalEmployees || 0 },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                        <p className="text-3xl font-black text-[#091538] mt-2">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-8 pb-8">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                                    <button onClick={() => setShowRegisterModal(true)} className="bg-[#091538] text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-[#060a1f] transition">
                                    Register Account
                                </button>
                                    <Link href="/admin/manage-accounts" className="bg-[#091538] text-white rounded-xl px-5 py-3 font-bold uppercase tracking-widest text-xs hover:bg-[#060a1f] transition flex items-center justify-center">
                                    Accounts
                                </Link>
                                    <button onClick={() => { setShowDesignationsModal(true); setShowOfficesModal(false); setActiveTab(null); }} className="bg-[#091538] text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-[#060a1f] transition">
                                    Manage Designations
                                </button>
                                    <button onClick={() => { setShowOfficesModal(true); setShowDesignationsModal(false); setActiveTab(null); }} className="bg-[#091538] text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-[#060a1f] transition">
                                    Manage Offices
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Action Cards */}
                <section className="w-full mt-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
                        {['audit', 'pending', 'completed', 'archives'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => {
                                    setActiveTab(tab);
                                    setShowDesignationsModal(false);
                                    setShowOfficesModal(false);
                                }}
                                className={`rounded-full shadow-xl px-6 py-3 text-center transition-all font-black uppercase text-xs tracking-widest ${
                                    activeTab === tab 
                                    ? 'bg-[#091538] text-white border-2 border-white' 
                                    : 'bg-white text-[#091538] hover:bg-gray-100'
                                }`}
                            >
                                {tab === 'audit' ? 'Audit Logs' : `${tab === 'archives' ? 'Archives' : tab} Requests`}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Table Section */}
                {!showDesignationsModal && !showOfficesModal && activeTab && (
                    <section className="bg-white rounded-2xl shadow-2xl w-full mt-12 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="px-8 pt-6 pb-3 flex justify-between items-center border-b border-gray-100">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                {activeTab} Data View
                            </h2>
                            <button onClick={() => setActiveTab(null)} className="text-gray-400 hover:text-red-500 text-sm font-bold">Close ✕</button>
                        </div>
                        {renderTableContent()}
                    </section>
                )}

                {/* Designations Table Section */}
                {showDesignationsModal && !showOfficesModal && !activeTab && (
                    <section className="bg-white rounded-2xl shadow-2xl w-full mt-12 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="px-8 pt-6 pb-3 flex justify-between items-center border-b border-gray-100">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                Designations
                            </h2>
                            <button onClick={() => setShowDesignationsModal(false)} className="text-gray-400 hover:text-red-500 text-sm font-bold">Close ✕</button>
                        </div>

                        {designationSuccess && (
                            <div className="px-8 pt-6 pb-0">
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationSuccess}
                                </div>
                            </div>
                        )}

                        {designationError && (
                            <div className="px-8 pt-6 pb-0">
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationError}
                                </div>
                            </div>
                        )}

                        <div className="px-8 py-6">
                            <button
                                onClick={() => setShowAddDesignationModal(true)}
                                disabled={designationLoading}
                                className="bg-[#091538] text-white px-6 py-2 rounded-lg font-bold uppercase text-sm hover:bg-[#060a1f] transition disabled:opacity-50"
                            >
                                + Add New Designation
                            </button>
                        </div>

                        <div className="px-8 pb-6 overflow-x-auto">
                            {designations.length > 0 ? (
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-300">
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Name</th>
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Description</th>
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {designations.map((designation) => (
                                            <tr key={designation.id} className="border-b border-gray-200 hover:bg-gray-50">
                                                <td className="px-4 py-3 text-sm text-gray-700 font-semibold">{designation.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-600">{designation.description || '-'}</td>
                                                <td className="px-4 py-3 text-sm flex gap-3">
                                                    <button
                                                        onClick={() => handleEditDesignation(designation)}
                                                        disabled={designationLoading}
                                                        className="text-blue-500 hover:text-blue-700 font-bold transition disabled:opacity-50"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDesignation(designation)}
                                                        disabled={designationLoading}
                                                        className="text-red-500 hover:text-red-700 font-bold transition disabled:opacity-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-gray-500 text-center py-6">No designations found</p>
                            )}
                        </div>
                    </section>
                )}

                {/* Offices Table Section */}
                {showOfficesModal && !showDesignationsModal && !activeTab && (
                    <section className="bg-white rounded-2xl shadow-2xl w-full mt-12 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="px-8 pt-6 pb-3 flex justify-between items-center border-b border-gray-100">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                Offices
                            </h2>
                            <button onClick={() => setShowOfficesModal(false)} className="text-gray-400 hover:text-red-500 text-sm font-bold">Close ✕</button>
                        </div>

                        {officeSuccess && (
                            <div className="px-8 pt-6 pb-0">
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeSuccess}
                                </div>
                            </div>
                        )}

                        {officeError && (
                            <div className="px-8 pt-6 pb-0">
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeError}
                                </div>
                            </div>
                        )}

                        <div className="px-8 py-6">
                            <button
                                onClick={() => setShowAddOfficeModal(true)}
                                disabled={officeLoading}
                                className="bg-[#091538] text-white px-6 py-2 rounded-lg font-bold uppercase text-sm hover:bg-[#060a1f] transition disabled:opacity-50"
                            >
                                + Add New Office
                            </button>
                        </div>

                        <div className="px-8 pb-6 overflow-x-auto">
                            {offices.length > 0 ? (
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-300">
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Name</th>
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Description</th>
                                            <th className="text-left px-4 py-3 text-xs uppercase text-gray-600 font-bold">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {offices.map((office) => (
                                            <tr key={office.id} className="border-b border-gray-200 hover:bg-gray-50">
                                                <td className="px-4 py-3 text-sm text-gray-700 font-semibold">{office.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-600">{office.description || '-'}</td>
                                                <td className="px-4 py-3 text-sm">
                                                    <button
                                                        onClick={() => handleEditOffice(office)}
                                                        disabled={officeLoading}
                                                        className="text-blue-500 hover:text-blue-700 font-bold transition disabled:opacity-50"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteOffice(office)}
                                                        disabled={officeLoading}
                                                        className="text-red-500 hover:text-red-700 font-bold transition disabled:opacity-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-gray-500 text-center py-6">No offices found</p>
                            )}
                        </div>
                    </section>
                )}

                {/* Register Head Modal */}
                {showRegisterModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-lg w-full max-h-screen overflow-y-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-3xl font-black text-[#091538] uppercase">Register Head</h2>
                                <button 
                                    onClick={() => setShowRegisterModal(false)}
                                    className="text-gray-400 hover:text-red-500 text-2xl font-bold transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {Object.keys(errors).length > 0 && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {Object.values(errors)[0]}
                                </div>
                            )}

                            <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="First Name" 
                                    value={data.first_name}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('first_name', e.target.value)} 
                                />
                                {errors.first_name && <p className="text-red-500 text-sm">{errors.first_name}</p>}

                                <input 
                                    type="text" 
                                    placeholder="Last Name" 
                                    value={data.last_name}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('last_name', e.target.value)} 
                                />
                                {errors.last_name && <p className="text-red-500 text-sm">{errors.last_name}</p>}

                                <select 
                                    value={data.department}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('department', e.target.value)}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                                {errors.department && <p className="text-red-500 text-sm">{errors.department}</p>}

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Designation</label>
                                    <DesignationDropdown 
                                        value={data.designation_id}
                                        onChange={(id) => setData('designation_id', id)}
                                        placeholder="Select designation..."
                                    />
                                    {errors.designation_id && <p className="text-red-500 text-sm">{errors.designation_id}</p>}
                                </div>

                                <input
                                    type="text"
                                    placeholder="Contact Number"
                                    value={data.contact}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]"
                                    onChange={e => setData('contact', e.target.value)}
                                />
                                {errors.contact && <p className="text-red-500 text-sm">{errors.contact}</p>}

                                <input 
                                    type="email" 
                                    placeholder="Email" 
                                    value={data.email}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('email', e.target.value)} 
                                />
                                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}

                                <input 
                                    type="password" 
                                    placeholder="Password" 
                                    value={data.password}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('password', e.target.value)} 
                                />
                                {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}

                                <input 
                                    type="password" 
                                    placeholder="Confirm Password" 
                                    value={data.password_confirmation}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setData('password_confirmation', e.target.value)} 
                                />
                                {errors.password_confirmation && <p className="text-red-500 text-sm">{errors.password_confirmation}</p>}

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="flex-1 bg-[#091538] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#060a1f] transition uppercase disabled:opacity-50"
                                    >
                                        Register Head
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowRegisterModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-400 transition uppercase"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Add New Designation Modal */}
                {showAddDesignationModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase">Add New Designation</h2>
                                <button 
                                    onClick={() => setShowAddDesignationModal(false)}
                                    className="text-gray-400 hover:text-red-500 text-2xl font-bold transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {designationSuccess && (
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationSuccess}
                                </div>
                            )}

                            {designationError && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationError}
                                </div>
                            )}

                            <form onSubmit={handleAddDesignation} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="Designation Name" 
                                    value={newDesignationName}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setNewDesignationName(e.target.value)} 
                                    autoFocus
                                />

                                <textarea 
                                    placeholder="Description (optional)" 
                                    value={newDesignationDesc}
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538] resize-none" 
                                    rows="3"
                                    onChange={e => setNewDesignationDesc(e.target.value)} 
                                />

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={designationLoading}
                                        className="flex-1 bg-[#091538] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#060a1f] transition uppercase disabled:opacity-50"
                                    >
                                        Add Designation
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowAddDesignationModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-400 transition uppercase"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Designation Confirmation Modal */}
                {showDeleteDesignationConfirm && deletingDesignation && (
                    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                            <div className="mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase tracking-widest mb-4">Delete Designation</h2>
                                <p className="text-gray-700 font-semibold text-sm leading-relaxed">
                                    Are you sure you want to delete <span className="font-black text-[#091538]">{deletingDesignation.name}</span>? This action cannot be undone.
                                </p>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={cancelDeleteDesignation}
                                    disabled={designationLoading}
                                    className="flex-1 bg-gray-400 text-white font-bold py-3 rounded-lg hover:bg-gray-500 transition-colors uppercase tracking-wide disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDeleteDesignation}
                                    disabled={designationLoading}
                                    className="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-colors uppercase tracking-wide shadow-lg disabled:opacity-60"
                                >
                                    {designationLoading ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit Designation Modal */}
                {showEditDesignationModal && editingDesignation && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase">Edit Designation</h2>
                                <button 
                                    onClick={() => setShowEditDesignationModal(false)}
                                    className="text-gray-400 hover:text-red-500 text-2xl font-bold transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {designationSuccess && (
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationSuccess}
                                </div>
                            )}

                            {designationError && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {designationError}
                                </div>
                            )}

                            <form onSubmit={handleSaveDesignation} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="Designation Name" 
                                    value={newDesignationName}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setNewDesignationName(e.target.value)} 
                                    autoFocus
                                />

                                <textarea 
                                    placeholder="Description (optional)" 
                                    value={newDesignationDesc}
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538] resize-none" 
                                    rows="3"
                                    onChange={e => setNewDesignationDesc(e.target.value)} 
                                />

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={designationLoading}
                                        className="flex-1 bg-[#091538] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#060a1f] transition uppercase disabled:opacity-50"
                                    >
                                        {designationLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowEditDesignationModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-400 transition uppercase"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Add New Office Modal */}
                {/* Delete Office Confirmation Modal */}
                {showDeleteOfficeConfirm && deletingOffice && (
                    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
                            <div className="mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase tracking-widest mb-4">Delete Office</h2>
                                <p className="text-gray-700 font-semibold text-sm leading-relaxed">
                                    Are you sure you want to delete <span className="font-black text-[#091538]">{deletingOffice.name}</span>? This action cannot be undone.
                                </p>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={cancelDeleteOffice}
                                    disabled={officeLoading}
                                    className="flex-1 bg-gray-400 text-white font-bold py-3 rounded-lg hover:bg-gray-500 transition-colors uppercase tracking-wide disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDeleteOffice}
                                    disabled={officeLoading}
                                    className="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-colors uppercase tracking-wide shadow-lg disabled:opacity-60"
                                >
                                    {officeLoading ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit Office Modal */}
                {showEditOfficeModal && editingOffice && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase">Edit Office</h2>
                                <button 
                                    onClick={() => setShowEditOfficeModal(false)}
                                    className="text-gray-400 hover:text-red-500 text-2xl font-bold transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {officeSuccess && (
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeSuccess}
                                </div>
                            )}

                            {officeError && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeError}
                                </div>
                            )}

                            <form onSubmit={handleSaveOffice} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="Office Name" 
                                    value={newOfficeName}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setNewOfficeName(e.target.value)} 
                                    autoFocus
                                />

                                <textarea 
                                    placeholder="Description (optional)" 
                                    value={newOfficeDescription}
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538] resize-none" 
                                    rows="3"
                                    onChange={e => setNewOfficeDescription(e.target.value)} 
                                />

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={officeLoading}
                                        className="flex-1 bg-[#091538] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#060a1f] transition uppercase disabled:opacity-50"
                                    >
                                        {officeLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowEditOfficeModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-400 transition uppercase"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showAddOfficeModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-black text-[#091538] uppercase">Add New Office</h2>
                                <button 
                                    onClick={() => setShowAddOfficeModal(false)}
                                    className="text-gray-400 hover:text-red-500 text-2xl font-bold transition"
                                >
                                    ✕
                                </button>
                            </div>

                            {officeSuccess && (
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeSuccess}
                                </div>
                            )}

                            {officeError && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                                    {officeError}
                                </div>
                            )}

                            <form onSubmit={handleAddOffice} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="Office Name" 
                                    value={newOfficeName}
                                    required
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538]" 
                                    onChange={e => setNewOfficeName(e.target.value)} 
                                    autoFocus
                                />

                                <textarea 
                                    placeholder="Description (optional)" 
                                    value={newOfficeDescription}
                                    className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none focus:ring-2 focus:ring-[#091538] resize-none" 
                                    rows="3"
                                    onChange={e => setNewOfficeDescription(e.target.value)} 
                                />

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={officeLoading}
                                        className="flex-1 bg-[#091538] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#060a1f] transition uppercase disabled:opacity-50"
                                    >
                                        Add Office
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowAddOfficeModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-400 transition uppercase"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}