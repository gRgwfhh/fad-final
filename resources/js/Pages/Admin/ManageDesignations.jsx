import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ManageDesignations({ admin }) {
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

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Manage Designations" />

            <a
                href="/admin_dashboard"
                className="fixed left-6 top-6 z-30 bg-white rounded-full p-4 hover:bg-gray-100 transition-all shadow-lg"
                aria-label="Back to Admin Dashboard"
            >
            
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </a>

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="w-full px-10 py-10">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-black text-white">Manage Designations</h2>
                    <p className="text-gray-300 mt-2">Add, edit, and manage job designations/positions</p>
                </div>

                {successMessage && (
                    <div className="mb-6 p-4 bg-green-200 text-black rounded-lg font-semibold">
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="mb-6 p-4 bg-red-500 text-white rounded-lg font-semibold">
                        {errorMessage}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Add New Designation Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-xl font-black text-[#091538] mb-4">Add New Designation</h3>
                            <form onSubmit={handleAddDesignation} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Designation Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={newDesignationName}
                                        onChange={(e) => setNewDesignationName(e.target.value)}
                                        placeholder="e.g., Senior Developer"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        value={newDesignationDesc}
                                        onChange={(e) => setNewDesignationDesc(e.target.value)}
                                        placeholder="Brief description of the role"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] resize-none"
                                        rows="3"
                                        disabled={loading}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#091538] text-white font-bold py-2 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
                                >
                                    {loading ? 'Adding...' : 'Add Designation'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Designations Table */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-xl font-black text-[#091538] mb-6">All Designations ({designations.length})</h3>
                            
                            {designations.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No designations added yet</p>
                            ) : (
                                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100 sticky top-0">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-sm font-bold text-[#091538]">Name</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Employees</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Heads</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Total</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {designations.map((designation) => (
                                                <tr key={designation.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3">
                                                        {editingId === designation.id ? (
                                                            <div className="space-y-2">
                                                                <input
                                                                    type="text"
                                                                    value={editName}
                                                                    onChange={(e) => setEditName(e.target.value)}
                                                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                                                />
                                                                <textarea
                                                                    value={editDesc}
                                                                    onChange={(e) => setEditDesc(e.target.value)}
                                                                    placeholder="Description (optional)"
                                                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] resize-none"
                                                                    rows="2"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <div className="font-semibold text-[#091538]">{designation.name}</div>
                                                                {designation.description && (
                                                                    <div className="text-xs text-gray-500 mt-1">{designation.description}</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className="text-sm font-semibold text-gray-700">{designation.employee_count}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className="text-sm font-semibold text-gray-700">{designation.head_count}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                                                            {designation.total_usage}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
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
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* View Users Modal */}
            {viewingUsers && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={closeUsersModal}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-[#091538] text-white px-6 py-4 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black">Users with "{viewingUsers.name}" Designation</h3>
                                <p className="text-sm text-gray-300 mt-1">Total: {usersData.length} user(s)</p>
                            </div>
                            <button onClick={closeUsersModal} className="text-white hover:text-gray-300 text-2xl font-bold">×</button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
                            {loadingUsers ? (
                                <div className="text-center py-8 text-gray-500">Loading users...</div>
                            ) : usersData.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">No users found with this designation</div>
                            ) : (
                                <div className="space-y-3">
                                    {usersData.map((user) => (
                                        <div key={user.id} className="border border-gray-200 rounded-lg p-4 hover:border-[#091538] transition flex justify-between items-center">
                                            <div>
                                                <div className="font-semibold text-[#091538]">
                                                    {user.first_name} {user.last_name}
                                                </div>
                                                <div className="text-sm text-gray-600 mt-1">{user.email}</div>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                user.type === 'employee' 
                                                    ? 'bg-blue-100 text-blue-800' 
                                                    : 'bg-green-100 text-green-800'
                                            }`}>
                                                {user.type === 'employee' ? 'Employee' : 'Head'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
