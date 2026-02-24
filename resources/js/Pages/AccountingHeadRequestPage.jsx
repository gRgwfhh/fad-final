import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AccountingHeadRequestPage() {
    const [requests, setRequests] = useState([]);
    const [filter, setFilter] = useState('pending');

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const response = await axios.get(`/api/accounting/coaf-requests?status=${filter}`);
                setRequests(response.data);
            } catch (error) {
                console.error('Error fetching COAF requests:', error);
            }
        };

        fetchRequests();
    }, [filter]);

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="container mx-auto py-8">
                <h1 className="text-3xl font-bold mb-6">COAF Requests</h1>
                <div className="flex space-x-4 mb-4">
                    <button
                        className={`px-4 py-2 ${filter === 'pending' ? 'bg-blue-500 text-white' : 'bg-gray-200'} rounded`}
                        onClick={() => setFilter('pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={`px-4 py-2 ${filter === 'approved' ? 'bg-green-500 text-white' : 'bg-gray-200'} rounded`}
                        onClick={() => setFilter('approved')}
                    >
                        Approved
                    </button>
                    <button
                        className={`px-4 py-2 ${filter === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-200'} rounded`}
                        onClick={() => setFilter('rejected')}
                    >
                        Rejected
                    </button>
                </div>
                <table className="min-w-full bg-white border border-gray-200">
                    <thead>
                        <tr>
                            <th className="border px-4 py-2">Employee</th>
                            <th className="border px-4 py-2">Type</th>
                            <th className="border px-4 py-2">Department</th>
                            <th className="border px-4 py-2">Date Submitted</th>
                            <th className="border px-4 py-2">Control Number</th>
                            <th className="border px-4 py-2">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.length > 0 ? (
                            requests.map((request) => (
                                <tr key={request.id}>
                                    <td className="border px-4 py-2">{request.employee_name}</td>
                                    <td className="border px-4 py-2">{request.type}</td>
                                    <td className="border px-4 py-2">{request.department}</td>
                                    <td className="border px-4 py-2">{request.date_submitted}</td>
                                    <td className="border px-4 py-2">{request.control_number}</td>
                                    <td className="border px-4 py-2">
                                        <button className="px-4 py-2 bg-blue-500 text-white rounded">View</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td className="border px-4 py-2 text-center" colSpan="6">No requests found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}