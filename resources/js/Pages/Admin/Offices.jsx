import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function ManageOffices({ admin, offices: initialOffices }) {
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
            } else {
                setErrorMessage(data.message || 'Failed to update office');
            }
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

            if (response.ok) {
                setSuccessMessage('Office deleted successfully');
                fetchOffices();
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setErrorMessage(data.message || 'Failed to delete office');
            }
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

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Manage Offices" />

            <a
                href="/admin/dashboard"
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
                    <h2 className="text-3xl font-black text-white">Manage Offices</h2>
                    <p className="text-gray-300 mt-2">Add, edit, and manage organizational offices/divisions</p>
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
        </div>
    );
}
