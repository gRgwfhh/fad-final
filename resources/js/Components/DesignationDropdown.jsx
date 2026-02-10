import React, { useState, useEffect, useRef } from 'react';

export default function DesignationDropdown({ value, onChange, placeholder = "Select a designation...", required = false }) {
    const [designations, setDesignations] = useState([]);
    const [filteredDesignations, setFilteredDesignations] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const searchInputRef = useRef(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchDesignations();

        // Close dropdown when clicking outside
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        // Filter designations based on search text
        if (searchText.trim() === '') {
            setFilteredDesignations(designations);
        } else {
            const filtered = designations.filter(d =>
                d.name.toLowerCase().includes(searchText.toLowerCase())
            );
            setFilteredDesignations(filtered);
        }
    }, [searchText, designations]);

    const fetchDesignations = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/designations');
            const data = await response.json();
            setDesignations(data);
            setFilteredDesignations(data);
        } catch (error) {
            console.error('Error fetching designations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (designation) => {
        onChange(designation.id);
        setSearchText('');
        setIsOpen(false);
    };

    const selectedDesignation = designations.find(d => d.id === value);

    return (
        <div className="relative" ref={dropdownRef}>
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538] cursor-pointer flex items-center justify-between bg-white hover:border-[#091538] transition"
            >
                <span className={selectedDesignation ? 'text-gray-900' : 'text-gray-500'}>
                    {selectedDesignation ? selectedDesignation.name : placeholder}
                </span>
                <svg
                    className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
                    <div className="p-2 border-b border-gray-200">
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search designations..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#091538]"
                            autoFocus
                        />
                    </div>

                    <div className="max-h-60 overflow-y-auto">
                        {loading ? (
                            <div className="p-4 text-center text-gray-500 text-sm">Loading...</div>
                        ) : filteredDesignations.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">No designations found</div>
                        ) : (
                            filteredDesignations.map((designation) => (
                                <button
                                    key={designation.id}
                                    onClick={() => handleSelect(designation)}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition ${
                                        value === designation.id
                                            ? 'bg-blue-100 text-blue-900 font-semibold'
                                            : 'text-gray-900'
                                    }`}
                                >
                                    <div className="font-medium">{designation.name}</div>
                                    {designation.description && (
                                        <div className="text-xs text-gray-500">{designation.description}</div>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
