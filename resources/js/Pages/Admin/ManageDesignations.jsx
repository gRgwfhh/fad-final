import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import Header from '../../Components/Header';

export default function ManageDesignations({ admin, onClose }) {
    const [designations, setDesignations] = useState([]);
    const [newDesignationName, setNewDesignationName] = useState('');
    const [newDesignationDesc, setNewDesignationDesc] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [viewingUsers, setViewingUsers] = useState(null);
    const [usersData, setUsersData] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);

    useEffect(() => {
        fetchDesignations();
    }, []);

    const fetchDesignations = async () => {
        try {
            const response = await fetch('/api/designations/list');
            const data = await response.json();
            setDesignations(data);
        } catch (error) {
            console.error('Error fetching designations:', error);
            setErrorMessage('Failed to load designations');
        }
    };

    const handleAddDesignation = async (e) => {
        e.preventDefault();
        
        if (!newDesignationName.trim()) {
            setErrorMessage('Designation name is required');
            return;
        }

        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await fetch('/api/designations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({
                    name: newDesignationName,
                    description: newDesignationDesc,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMessage('Designation added successfully');
                setNewDesignationName('');
                setNewDesignationDesc('');
                fetchDesignations();
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setErrorMessage(data.message || 'Failed to add designation');
            }
        } catch (error) {
            setErrorMessage('Error adding designation');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditDesignation = async (designationId) => {
        if (!editName.trim()) {
            setErrorMessage('Designation name is required');
            return;
        }

        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await fetch(`/api/designations/${designationId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify({
                    name: editName,
                    description: editDesc,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMessage('Designation updated successfully');
                setEditingId(null);
                fetchDesignations();
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setErrorMessage(data.message || 'Failed to update designation');
            }
        } catch (error) {
            setErrorMessage('Error updating designation');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteDesignation = async (designationId) => {
        if (!confirm('Are you sure you want to delete this designation?')) {
            return;
        }

        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await fetch(`/api/designations/${designationId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMessage('Designation deleted successfully');
                fetchDesignations();
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setErrorMessage(data.message || 'Failed to delete designation');
            }
        } catch (error) {
            setErrorMessage('Error deleting designation');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const startEditing = (designation) => {
        setEditingId(designation.id);
        setEditName(designation.name);
        setEditDesc(designation.description || '');
    };

    const handleViewUsers = async (designation) => {
        setViewingUsers(designation);
        setLoadingUsers(true);
        
        try {
            const response = await fetch(`/api/designations/${designation.id}/users`);
            const data = await response.json();
            
            if (response.ok) {
                setUsersData(data.users || []);
            } else {
                setErrorMessage('Failed to load users');
                setUsersData([]);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            setErrorMessage('Error loading users');
            setUsersData([]);
        } finally {
            setLoadingUsers(false);
        }
    };

    const closeUsersModal = () => {
        setViewingUsers(null);
        setUsersData([]);
    };

    // Handle ESC key to close modal
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && viewingUsers) {
                closeUsersModal();
            }
        };

        document.addEventListener('keydown', handleEscKey);
        return () => document.removeEventListener('keydown', handleEscKey);
    }, [viewingUsers]);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const totalPages = Math.ceil(designations.length / itemsPerPage);
    const paginatedDesignations = designations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <section className="bg-white rounded-[1.25rem] shadow-2xl overflow-hidden border border-white animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="bg-white px-10 py-6 flex justify-between items-center border-b border-gray-100">
                <h3 className="text-[#091538] font-black uppercase text-[15px] tracking-[0.3em]">MANAGE DESIGNATIONS</h3>
                <button
                    className="text-gray-400 hover:text-[#091538] px-4 py-2 rounded-full text-[13px] font-black uppercase tracking-widest transition-all"
                    style={{ background: 'transparent', border: 'medium' }}
                    onClick={(e) => {
                        e.preventDefault();
                        if (typeof onClose === 'function') {
                            onClose();
                        }
                    }}
                >
                    Close ✕
                </button>
            </div>
            <div className="flex flex-col">
                <div className="overflow-x-auto">
                    <form className="flex gap-4 items-end px-8 py-6 bg-white">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Designation Name *</label>
                            <input type="text" value={newDesignationName} onChange={e => setNewDesignationName(e.target.value)} className="rounded-lg border border-gray-300 px-4 py-2 w-64 focus:ring-2 focus:ring-blue-200" placeholder="e.g., Senior Developer" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Description (Optional)</label>
                            <input type="text" value={newDesignationDesc} onChange={e => setNewDesignationDesc(e.target.value)} className="rounded-lg border border-gray-300 px-4 py-2 w-64 focus:ring-2 focus:ring-blue-200" placeholder="Brief description of the role" />
                        </div>
                        <button onClick={handleAddDesignation} disabled={loading} className="rounded-full bg-blue-900 text-white px-6 py-2 font-bold shadow hover:bg-blue-800 disabled:opacity-50">Add Designation</button>
                    </form>
                    <table className="w-full text-left">
                        <thead className="bg-white border-b border-gray-200">
                            <tr>
                                <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Name</th>
                                <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Employees</th>
                                <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Heads</th>
                                <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Total</th>
                                <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedDesignations.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-gray-500 text-center py-8">No designations added yet</td>
                                </tr>
                            ) : (
                                paginatedDesignations.map((designation) => (
                                    <tr key={designation.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="px-8 py-4 text-sm text-[#091538]">{designation.name}</td>
                                        <td className="px-8 py-4 text-sm text-[#091538]">{designation.employee_count}</td>
                                        <td className="px-8 py-4 text-sm text-[#091538]">{designation.head_count}</td>
                                        <td className="px-8 py-4 text-sm text-[#091538]">{designation.total_usage}</td>
                                        <td className="px-8 py-4 flex gap-2">
                                            {editingId === designation.id ? (
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => handleEditDesignation(designation.id)}
                                                        disabled={loading}
                                                        className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-green-700 disabled:opacity-50 transition"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingId(null)}
                                                        className="bg-gray-400 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-gray-500 transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => handleViewUsers(designation)}
                                                        disabled={loading}
                                                        className="bg-purple-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-purple-700 disabled:opacity-50 transition"
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={() => startEditing(designation)}
                                                        disabled={loading}
                                                        className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDesignation(designation.id)}
                                                        disabled={loading || designation.total_usage > 0}
                                                        className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-50 transition disabled:cursor-not-allowed"
                                                        title={designation.total_usage > 0 ? 'Cannot delete designation in use' : ''}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="bg-white px-8 py-4 flex justify-between items-center border-t border-gray-100 rounded-b-[2rem]">
                    <span className="text-xs font-bold text-gray-500">
                        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, designations.length)} of {designations.length} items
                    </span>
                    <div className="flex gap-1">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="px-5 py-2 bg-gray-100 border border-gray-300 rounded-full text-xs font-black disabled:opacity-50"
                        >Previous</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                            <button
                                key={num}
                                onClick={() => setCurrentPage(num)}
                                className={`px-4 py-2 rounded-full font-black text-xs transition-all ${currentPage === num ? 'bg-[#091538] text-white' : 'bg-gray-100 text-[#091538] hover:bg-gray-200'}`}
                            >
                                {num}
                            </button>
                        ))}
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="px-5 py-2 bg-gray-100 border border-gray-300 rounded-full text-xs font-black disabled:opacity-50"
                        >Next</button>
                    </div>
                </div>
            </div>
        </section>
    );
}