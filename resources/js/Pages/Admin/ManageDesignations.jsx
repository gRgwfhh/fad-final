import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
// import Header from '../../Components/Header'; // Uncomment if you need your Header component

// ============================================================================
// 1. MODULAR CARD COMPONENT (Handles all CRUD logic)
// Define this OUTSIDE the main page component so it doesn't lose focus/re-render
// ============================================================================
function ManageDesignationsCard({ onClose }) {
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
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteDesignation = async (designationId) => {
        if (!window.confirm('Are you sure you want to delete this designation?')) {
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
        <div className="bg-white rounded-2xl p-8 shadow-xl w-full mx-auto animate-fade-in-up" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            
            {/* CARD HEADER WITH CLOSE BUTTON */}
            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                <h2 className="text-sm font-black tracking-[0.2em] text-[#091538] uppercase">
                    Manage Designations
                </h2>
                <button 
                    onClick={onClose}
                    className="text-xs font-bold text-gray-400 hover:text-gray-700 tracking-wider transition-colors flex items-center gap-1"
                >
                    CLOSE <span className="text-lg leading-none">×</span>
                </button>
            </div>

            {successMessage && (
                <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg text-sm font-semibold">
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg text-sm font-semibold">
                    {errorMessage}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add New Designation Form */}
                <div className="lg:col-span-1 border-r border-gray-100 pr-6">
                    <h3 className="text-xs font-bold tracking-wider text-gray-500 mb-4 uppercase">Add New</h3>
                    <form onSubmit={handleAddDesignation} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">
                                Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={newDesignationName}
                                onChange={(e) => setNewDesignationName(e.target.value)}
                                placeholder="e.g., Senior Developer"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#091538]"
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">
                                Description
                            </label>
                            <textarea
                                value={newDesignationDesc}
                                onChange={(e) => setNewDesignationDesc(e.target.value)}
                                placeholder="Brief description..."
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#091538] resize-none"
                                rows="3"
                                disabled={loading}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#091538] text-white text-xs tracking-wider font-bold py-3 rounded-full hover:opacity-90 disabled:opacity-50 transition"
                        >
                            {loading ? 'ADDING...' : 'ADD DESIGNATION'}
                        </button>
                    </form>
                </div>

                {/* Designations Table */}
                <div className="lg:col-span-2 pl-2">
                    <h3 className="text-xs font-bold tracking-wider text-gray-500 mb-4 uppercase">
                        Active Designations ({designations.length})
                    </h3>
                    
                    {designations.length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-8">No designations added yet</p>
                    ) : (
                        <div className="overflow-x-auto max-h-[400px] overflow-y-auto pr-2">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-white">
                                    <tr className="border-b border-gray-100">
                                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Name</th>
                                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Emp.</th>
                                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Heads</th>
                                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {designations.map((designation) => (
                                        <tr key={designation.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 pr-4">
                                                {editingId === designation.id ? (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            value={editName}
                                                            onChange={(e) => setEditName(e.target.value)}
                                                            className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:border-[#091538]"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div className="text-sm font-semibold text-[#091538]">{designation.name}</div>
                                                        {designation.description && (
                                                            <div className="text-xs text-gray-500 mt-0.5">{designation.description}</div>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-4 text-center">
                                                <span className="text-sm text-gray-600">{designation.employee_count}</span>
                                            </td>
                                            <td className="py-4 text-center">
                                                <span className="text-sm text-gray-600">{designation.head_count}</span>
                                            </td>
                                            <td className="py-4 text-right">
                                                {editingId === designation.id ? (
                                                    <div className="flex gap-2 justify-end">
                                                        <button onClick={() => handleEditDesignation(designation.id)} className="text-xs font-bold text-green-600 hover:text-green-800">SAVE</button>
                                                        <button onClick={() => setEditingId(null)} className="text-xs font-bold text-gray-400 hover:text-gray-600">CANCEL</button>
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-3 justify-end">
                                                        <button onClick={() => handleViewUsers(designation)} className="text-xs font-bold text-blue-600 hover:text-blue-800">VIEW</button>
                                                        <button onClick={() => startEditing(designation)} className="text-xs font-bold text-gray-500 hover:text-gray-800">EDIT</button>
                                                        <button 
                                                            onClick={() => handleDeleteDesignation(designation.id)}
                                                            disabled={designation.total_usage > 0}
                                                            className={`text-xs font-bold ${designation.total_usage > 0 ? 'text-gray-300 cursor-not-allowed' : 'text-red-500 hover:text-red-700'}`}
                                                        >
                                                            DELETE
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

            {/* View Users Modal */}
            {viewingUsers && (
                <div className="fixed inset-0 bg-[#091538]/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={closeUsersModal}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-gray-50 border-b px-6 py-4 flex justify-between items-center">
                            <div>
                                <h3 className="text-sm font-black text-[#091538] uppercase tracking-wider">Users: {viewingUsers.name}</h3>
                                <p className="text-xs text-gray-500 mt-1 font-semibold">Total: {usersData.length} user(s)</p>
                            </div>
                            <button onClick={closeUsersModal} className="text-gray-400 hover:text-gray-800 font-bold text-lg">✕</button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1">
                            {loadingUsers ? (
                                <div className="text-center py-8 text-xs font-bold text-gray-400 tracking-wider uppercase">Loading users...</div>
                            ) : usersData.length === 0 ? (
                                <div className="text-center py-8 text-xs font-bold text-gray-400 tracking-wider uppercase">No users found</div>
                            ) : (
                                <div className="space-y-2">
                                    {usersData.map((user) => (
                                        <div key={user.id} className="border border-gray-100 rounded-lg p-3 hover:border-gray-300 transition flex justify-between items-center">
                                            <div>
                                                <div className="text-sm font-semibold text-[#091538]">
                                                    {user.first_name} {user.last_name}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-0.5">{user.email}</div>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                                user.type === 'employee' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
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

// ============================================================================
// 2. MAIN DASHBOARD COMPONENT (Handles Layout & State)
// ============================================================================
export default function ManageDesignations({ admin }) {
    // State to track which view is currently open below the navigation buttons
    const [activeView, setActiveView] = useState(null);

    return (
        <div className="min-h-screen bg-[#091538] font-sans pb-10">
            <Head title="Dashboard" />
            {/* Uncomment Header if needed:
              <Header user={admin} role="admin" accountLabel="Admin Account" /> 
            */}

            <main className="w-full px-10 py-10">
                {/* TOP CARDS SECTION (Matching your screenshot) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    {/* Placeholder for REQUESTS STATISTICS */}
                    <div className="bg-white rounded-[20px] p-8 shadow-lg">
                        <h2 className="text-sm font-black tracking-widest text-[#091538] mb-6">REQUESTS STATISTICS</h2>
                        {/* Add your stats components here */}
                        <div className="text-gray-400 text-sm">Stats go here...</div>
                    </div>

                    {/* ACCOUNT STATISTICS WITH ACTION BUTTONS */}
                    <div className="bg-white rounded-[20px] p-8 shadow-lg">
                        <h2 className="text-sm font-black tracking-widest text-[#091538] mb-6">ACCOUNT STATISTICS</h2>
                        {/* Placeholder for Account Stats... */}
                        <div className="text-gray-400 text-sm mb-6">Stats go here...</div>
                        {/* Action Buttons inside the Account Card */}
                        <div className="grid grid-cols-2 gap-4">
                            <button className="bg-[#091538] text-white text-xs font-bold py-3 rounded-full hover:bg-[#15244d] transition-colors tracking-wider">
                                REGISTER ACCOUNT
                            </button>
                            <button className="bg-[#091538] text-white text-xs font-bold py-3 rounded-full hover:bg-[#15244d] transition-colors tracking-wider">
                                ACCOUNTS
                            </button>
                            <button
                                onClick={() => setActiveView('designations')}
                                className="bg-[#091538] text-white text-xs font-bold py-3 rounded-full hover:bg-[#15244d] transition-colors tracking-wider"
                            >
                                MANAGE DESIGNATIONS
                            </button>
                            <button className="bg-[#091538] text-white text-xs font-bold py-3 rounded-full hover:bg-[#15244d] transition-colors tracking-wider">
                                MANAGE OFFICES
                            </button>
                        </div>
                    </div>
                </div>

                {/* MIDDLE NAVIGATION BUTTONS */}
                <div className="flex justify-center flex-wrap gap-4 mb-8">
                    {['AUDIT LOGS', 'PENDING REQUESTS', 'COMPLETED REQUESTS', 'ARCHIVES REQUESTS'].map((tab) => (
                        <button 
                            key={tab}
                            onClick={() => setActiveView(tab)}
                            className={`px-8 py-2.5 rounded-full border text-xs font-bold tracking-widest transition-all ${
                                activeView === tab 
                                    ? 'bg-white text-[#091538] border-white' 
                                    : 'border-white text-white hover:bg-white/10'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* CONDITIONAL RENDERING AREA (Modals only, not in grid) */}
                {activeView === 'designations' && (
                    <ManageDesignationsCard onClose={() => setActiveView(null)} />
                )}
                {/* Placeholder for Audit Logs Card */}
                {activeView === 'AUDIT LOGS' && (
                    <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
                        <h2 className="text-xl font-black text-[#091538] mb-4">Audit Logs View</h2>
                        <p className="text-gray-500">Your audit logs table will go here.</p>
                        <button onClick={() => setActiveView(null)} className="mt-4 text-gray-400 hover:text-gray-800 font-bold text-sm">CLOSE ✕</button>
                    </div>
                )}
                {/* Note: You can add other conditional renders here for PENDING REQUESTS, etc. */}
            </main>
        </div>
    );
}