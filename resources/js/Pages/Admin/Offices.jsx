import React, { useState, useEffect } from 'react';

export default function Offices({ admin, offices: initialOffices, onClose }) {
    const [offices, setOffices] = useState(initialOffices || []);
    const [newOfficeName, setNewOfficeName] = useState('');
    const [newOfficeCode, setNewOfficeCode] = useState('');
    const [newOfficeDesc, setNewOfficeDesc] = useState('');
    const [newOfficeActive, setNewOfficeActive] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editCode, setEditCode] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [editActive, setEditActive] = useState(true);
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [viewOffice, setViewOffice] = useState(null);
    // Modal open handler
    const handleViewOffice = (office) => {
        setViewOffice(office);
        setViewModalOpen(true);
    };
        // Removed duplicate state declarations

        useEffect(() => {
            fetchOffices();
        }, []);

        const fetchOffices = async () => {
            try {
                const response = await fetch('/api/offices');
                const data = await response.json();
                setOffices(data);
            } catch (error) {
                console.error('Error fetching offices:', error);
                setErrorMessage('Failed to load offices');
            }
        };

        const handleAddOffice = async (e) => {
            e.preventDefault();
            if (!newOfficeName.trim()) {
                setErrorMessage('Office name is required');
                return;
            }
            setLoading(true);
            setErrorMessage('');
            setSuccessMessage('');
            try {
                const response = await fetch('/api/offices', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                    body: JSON.stringify({
                        name: newOfficeName,
                        code: newOfficeCode || null,
                        description: newOfficeDesc || null,
                        is_active: newOfficeActive,
                    }),
                });
                const data = await response.json();
                if (response.ok) {
                    setSuccessMessage('Office added successfully');
                    setNewOfficeName('');
                    setNewOfficeCode('');
                    setNewOfficeDesc('');
                    setNewOfficeActive(true);
                    fetchOffices();
                    setTimeout(() => setSuccessMessage(''), 3000);
                } else {
                    setErrorMessage(data.message || 'Failed to add office');
                }
            } catch (error) {
                setErrorMessage('Error adding office');
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        const handleEditOffice = async (officeId) => {
            if (!editName.trim()) {
                setErrorMessage('Office name is required');
                return;
            }
            setLoading(true);
            setErrorMessage('');
            setSuccessMessage('');
            try {
                const response = await fetch(`/api/offices/${officeId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                    body: JSON.stringify({
                        name: editName,
                        code: editCode || null,
                        description: editDesc || null,
                        is_active: editActive,
                    }),
                });
                const data = await response.json();
                if (response.ok) {
                    setSuccessMessage('Office updated successfully');
                    setEditingId(null);
                    fetchOffices();
                    setTimeout(() => setSuccessMessage(''), 3000);
                } else {/* Lines 131-132 omitted */}
            } catch (error) {
                setErrorMessage('Error updating office');
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        const handleDeleteOffice = async (officeId) => {
            if (!confirm('Are you sure you want to delete this office?')) {
                return;
            }
            setLoading(true);
            setErrorMessage('');
            setSuccessMessage('');
            try {
                const response = await fetch(`/api/offices/${officeId}`, {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                });
                const data = await response.json();
                if (response.ok) {/* Lines 161-164 omitted */} else {/* Lines 165-166 omitted */}
            } catch (error) {
                setErrorMessage('Error deleting office');
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        const startEditing = (office) => {
            setEditingId(office.id);
            setEditName(office.name);
            setEditCode(office.code || '');
            setEditDesc(office.description || '');
            setEditActive(office.is_active);
        };

        // Modal card layout (like ManageDesignations)
        return (
            <section className="bg-white rounded-[1.25rem] shadow-2xl overflow-hidden border border-white animate-in fade-in slide-in-from-bottom-10 duration-700 w-full max-w-[1550px] mx-auto">
                <div className="bg-white px-10 py-6 flex justify-between items-center border-b border-gray-100">
                    <h3 className="text-[#091538] font-black uppercase text-[15px] tracking-[0.3em]">MANAGE OFFICES</h3>
                    {onClose && (
                        <button
                            className="text-gray-400 hover:text-[#091538] px-4 py-2 rounded-full text-[13px] font-black uppercase tracking-widest transition-all"
                            style={{ background: 'transparent', border: 'none' }}
                            onClick={e => { e.preventDefault(); onClose(); }}
                        >
                            Close ✕
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
                    {/* Add New Office Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-xl font-black text-[#091538] mb-4">Add New Office</h3>
                            <form onSubmit={handleAddOffice} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Office Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={newOfficeName}
                                        onChange={(e) => setNewOfficeName(e.target.value)}
                                        placeholder="e.g., Witness Protection Division"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Office Code (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={newOfficeCode}
                                        onChange={(e) => setNewOfficeCode(e.target.value)}
                                        placeholder="e.g., WPD"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        value={newOfficeDesc}
                                        onChange={(e) => setNewOfficeDesc(e.target.value)}
                                        placeholder="Brief description of the office"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] resize-none"
                                        rows="3"
                                        disabled={loading}
                                    />
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="newOfficeActive"
                                        checked={newOfficeActive}
                                        onChange={(e) => setNewOfficeActive(e.target.checked)}
                                        className="w-4 h-4 text-[#091538] border-gray-300 rounded focus:ring-[#091538]"
                                        disabled={loading}
                                    />
                                    <label htmlFor="newOfficeActive" className="ml-2 text-sm font-semibold text-gray-700">
                                        Active
                                    </label>
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#091538] text-white font-bold py-2 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
                                >
                                    {loading ? 'Adding...' : 'Add Office'}
                                </button>
                            </form>
                        </div>
                    </div>
                    {/* Offices Table */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <h3 className="text-xl font-black text-[#091538] mb-6">All Offices ({offices.length})</h3>
                            {offices.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No offices added yet</p>
                            ) : (
                                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100 sticky top-0">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-sm font-bold text-[#091538]">Office Name</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Code</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Status</th>
                                                <th className="px-4 py-3 text-center text-sm font-bold text-[#091538]">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {offices.map((office) => (
                                                <tr key={office.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3">
                                                        {editingId === office.id ? (
                                                            <div className="space-y-2">
                                                                <input
                                                                    type="text"
                                                                    value={editName}
                                                                    onChange={(e) => setEditName(e.target.value)}
                                                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                                                    placeholder="Office name"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={editCode}
                                                                    onChange={(e) => setEditCode(e.target.value)}
                                                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                                                                    placeholder="Code (optional)"
                                                                />
                                                                <textarea
                                                                    value={editDesc}
                                                                    onChange={(e) => setEditDesc(e.target.value)}
                                                                    placeholder="Description (optional)"
                                                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] resize-none"
                                                                    rows="2"
                                                                />
                                                                <div className="flex items-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        id={`editActive${office.id}`}
                                                                        checked={editActive}
                                                                        onChange={(e) => setEditActive(e.target.checked)}
                                                                        className="w-4 h-4 text-[#091538] border-gray-300 rounded focus:ring-[#091538]"
                                                                    />
                                                                    <label htmlFor={`editActive${office.id}`} className="ml-2 text-sm font-semibold text-gray-700">
                                                                        Active
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <div className="font-semibold text-[#091538]">{office.name}</div>
                                                                {office.description && (
                                                                    <div className="text-xs text-gray-500 mt-1">{office.description}</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        {editingId === office.id ? (
                                                            <span className="text-xs text-gray-500 italic">Editing...</span>
                                                        ) : (
                                                            <span className="text-sm font-semibold text-gray-700">
                                                                {office.code || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        {editingId === office.id ? (
                                                            <span className="text-xs text-gray-500 italic">Editing...</span>
                                                        ) : (
                                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                                                office.is_active 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : 'bg-gray-200 text-gray-600'
                                                            }`}>
                                                                {office.is_active ? 'Active' : 'Inactive'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        {editingId === office.id ? (
                                                            <div className="flex gap-2 justify-center">
                                                                <button
                                                                    onClick={() => handleEditOffice(office.id)}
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
                                                                    onClick={() => handleViewOffice(office)}
                                                                    className="bg-gray-700 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-gray-900 transition"
                                                                >
                                                                    View
                                                                </button>
                                                                <button
                                                                    onClick={() => startEditing(office)}
                                                                    disabled={loading}
                                                                    className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteOffice(office.id)}
                                                                    disabled={loading}
                                                                    className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-red-700 disabled:opacity-50 transition"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                    {/* View Modal */}
                                                    {viewModalOpen && viewOffice && (
                                                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                                                            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative animate-fadeIn">
                                                                <button
                                                                    onClick={() => setViewModalOpen(false)}
                                                                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-900 text-xl font-bold"
                                                                    aria-label="Close"
                                                                >
                                                                    &times;
                                                                </button>
                                                                <h2 className="text-2xl font-black text-[#091538] mb-4">Office Details</h2>
                                                                <div className="mb-2">
                                                                    <span className="font-semibold text-gray-700">Name:</span>
                                                                    <span className="ml-2 text-[#091538]">{viewOffice.name}</span>
                                                                </div>
                                                                <div className="mb-2">
                                                                    <span className="font-semibold text-gray-700">Code:</span>
                                                                    <span className="ml-2 text-gray-800">{viewOffice.code || '-'}</span>
                                                                </div>
                                                                <div className="mb-2">
                                                                    <span className="font-semibold text-gray-700">Description:</span>
                                                                    <span className="ml-2 text-gray-800">{viewOffice.description || '-'}</span>
                                                                </div>
                                                                <div className="mb-2">
                                                                    <span className="font-semibold text-gray-700">Status:</span>
                                                                    <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${viewOffice.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                                                                        {viewOffice.is_active ? 'Active' : 'Inactive'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex justify-end mt-6">
                                                                    <button
                                                                        onClick={() => setViewModalOpen(false)}
                                                                        className="bg-[#091538] text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition"
                                                                    >
                                                                        Close
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        );
}
