import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthNavLink from "../../src/components/AuthNavLink";

function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="w-full bg-blue-950 shadow-md sticky top-0 z-50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="text-lg font-bold tracking-wide text-white sm:text-xl">
          UPSTART
        </Link>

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

        <div className="hidden md:flex items-center gap-3">
          <AuthNavLink
            to="/login"
            className="bg-blue-900 border border-blue-800 hover:bg-blue-800 text-white text-sm font-medium px-5 py-2 rounded-md transition"
          >
            Login
          </AuthNavLink>
          <AuthNavLink
            to="/signup"
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2 rounded-md transition shadow-sm"
          >
            Sign Up
          </AuthNavLink>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-2xl text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:hidden"
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </nav>

      {isOpen && (
        <div className="space-y-4 border-t border-blue-900 bg-blue-950 px-4 py-5 text-sm font-medium text-white sm:px-6 sm:py-6 md:hidden">
          <Link to="/" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Home</Link>
          <Link to="/marketplace" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Marketplace</Link>
          <Link to="/mentors" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Find Mentors</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">About</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="block text-center hover:text-gray-300">Contact Us</Link>
          <hr className="border-blue-900 my-4" />
          <div className="flex flex-col gap-3">
            <AuthNavLink
              to="/login"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-blue-600 py-2.5 rounded-md hover:bg-blue-500 transition"
            >
              Login
            </AuthNavLink>
            <AuthNavLink
              to="/signup"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-blue-600 py-2.5 rounded-md hover:bg-blue-500 transition"
            >
              Sign Up
            </AuthNavLink>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
