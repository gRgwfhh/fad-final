import React from 'react';
import { Link, Head, useForm } from '@inertiajs/react';
import DesignationDropdown from '../Components/DesignationDropdown';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '', 
        last_name: '', 
        dob: '',
        place_of_birth: '',
        contact: '',
        designation_id: '',
        email: '', 
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <div className="bg-[#091538] h-screen w-screen flex items-center justify-center relative overflow-hidden" 
             style={{ fontFamily: "'Kanit', 'Montserrat', sans-serif" }}>
            <Head title="Account Registration" />

            {/* Main Account Card */}
            <div className="bg-white w-full max-w-[500px] p-12 rounded-[25px] shadow-2xl text-center relative z-10">
                <h1 className="text-[40px] font-[900] text-[#091538] mb-10 uppercase tracking-tight">
                    ACCOUNT
                </h1>

                <form onSubmit={submit} className="space-y-4">
                    <input 
                        type="text" 
                        placeholder="First Name" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 placeholder-gray-500 font-medium shadow-inner" 
                        onChange={e => setData('first_name', e.target.value)} 
                    />
                    {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>}

                    <input 
                        type="text" 
                        placeholder="Last Name" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 placeholder-gray-500 font-medium shadow-inner" 
                        onChange={e => setData('last_name', e.target.value)} 
                    />
                    {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>}
                    
                    <input 
                        type="date" 
                        placeholder="Date of Birth" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('dob', e.target.value)} 
                    />
                    {errors.dob && <p className="text-red-500 text-sm mt-1">{errors.dob}</p>}

                    <input 
                        type="text" 
                        placeholder="Place of Birth" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('place_of_birth', e.target.value)} 
                    />
                    {errors.place_of_birth && <p className="text-red-500 text-sm mt-1">{errors.place_of_birth}</p>}

                    <input 
                        type="text" 
                        placeholder="Contact No." 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('contact', e.target.value)} 
                    />
                    {errors.contact && <p className="text-red-500 text-sm mt-1">{errors.contact}</p>}

                    <div className="w-full">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Designation</label>
                        <DesignationDropdown 
                            value={data.designation_id}
                            onChange={(id) => setData('designation_id', id)}
                            placeholder="Select designation..."
                        />
                        {errors.designation_id && <p className="text-red-500 text-sm mt-1">{errors.designation_id}</p>}
                    </div>

                    <input 
                        type="email" 
                        placeholder="Email" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('email', e.target.value)} 
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}

                    <input 
                        type="password" 
                        placeholder="Password" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('password', e.target.value)} 
                    />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}

                    <input 
                        type="password" 
                        placeholder="Confirm Password" 
                        className="w-full bg-[#f1f3f6] border-none p-4 rounded-xl outline-none text-gray-700 shadow-inner" 
                        onChange={e => setData('password_confirmation', e.target.value)} 
                    />
                    {errors.password_confirmation && <p className="text-red-500 text-sm mt-1">{errors.password_confirmation}</p>}

                    {/* Blue Register Button */}
                    <button 
                        type="submit" 
                        disabled={processing} 
                        className="bg-[#091538] text-white font-[900] py-4 w-[200px] rounded-xl text-xl uppercase mt-6 shadow-xl hover:scale-105 transition-all active:scale-95"
                    >
                        Register
                    </button>

                    <div className="mt-8">
                        <p className="text-sm font-bold text-gray-500 uppercase">
                            Already have an account? 
                            <Link href="/login" className="ml-2 text-[#091538] hover:underline decoration-2">
                                Login
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}