import React, { useState } from "react";
import { Link } from "react-router-dom";

function Header() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="w-full bg-blue-950 shadow-md sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

                {/* Brand Logo Link */}
                <Link to="/" className="text-white text-xl font-bold font-sans tracking-wide">
                    UPSTART
                </Link>

                {/* Navigation Links */}
                <ul className="hidden md:flex gap-8 text-white text-sm font-medium">
                    <li className="hover:text-gray-300 transition">
                        <Link to="/">Home</Link>
                    </li>
                    <li className="hover:text-gray-300 transition">
                        <Link to="/marketplace">Marketplace</Link>
                    </li>
                    <li className="hover:text-gray-300 transition">
                        <Link to="/mentors">Find Mentors</Link>
                    </li>
                    <li className="hover:text-gray-300 transition">
                        <Link to="/about">About</Link>
                    </li>
                    <li className="hover:text-gray-300 transition">
                        <Link to="/contact">Contact Us</Link>
                    </li>
                </ul>

                {/* DESKTOP BUTTONS WITH BACKGROUNDS */}
                <div className="hidden md:flex items-center gap-3">
                    <Link 
                        to="/login" 
                        className="bg-blue-900 border border-blue-800 hover:bg-blue-800 text-white text-sm font-medium px-5 py-2 rounded-md transition"
                    >
                        Login
                    </Link>
                    <Link 
                        to="/signup" 
                        className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2 rounded-md transition shadow-sm"
                    >
                        Sign Up
                    </Link>
                </div>

                {/* Mobile Menu Icon Toggle */}
                <button 
                    className="md:hidden text-white text-2xl focus:outline-none" 
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? "✕" : "☰"}
                </button>
            </nav>

            {/* Mobile Dropdown View */}
            {isOpen && (
                <div className="md:hidden bg-blue-950 border-t border-blue-900 px-6 py-6 space-y-4 text-white text-sm font-medium transition-all">
                    <Link to="/" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Home</Link>
                    <Link to="/marketplace" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Marketplace</Link>
                    <Link to="/mentors" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Find Mentors</Link>
                    <Link to="/about" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">About</Link>
                    <Link to="/contact" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Contact Us</Link>

                    <hr className="border-blue-900 my-4" />

                    {/* MOBILE BUTTONS WITH BACKGROUNDS */}
                    <div className="flex flex-col gap-3">
                        <Link 
                            to="/login" 
                            onClick={() => setIsOpen(false)}
                            className="block w-full text-center bg-blue-600 py-2.5 rounded-md hover:bg-blue-500 transition"
                        >
                            Login
                        </Link>
                        <Link 
                            to="/signup" 
                            onClick={() => setIsOpen(false)}
                            className="block w-full text-center bg-blue-600 py-2.5 rounded-md hover:bg-blue-500 transition"
                        >
                            Sign Up
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;