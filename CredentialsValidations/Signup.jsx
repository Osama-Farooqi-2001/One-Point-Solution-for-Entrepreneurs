import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    role: "trainee", // Default signup role parameters
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    // Handle database API endpoint connection here
    console.log("Registering New Account Context Structure:", formData);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Exit Button - Top Left */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
        title="Go to Home"
      >
        <span className="text-xl font-bold">✕</span>
      </button>

      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-xl p-8 sm:p-10">
        
        {/* Form Heading Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold font-sans text-blue-950 tracking-tight">
            Create Your Account
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            Join the Upstart centralized ecosystem hub.
          </p>
        </div>

        {/* Signup Core Form Elements */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Full Name Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Full Name
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">📝</span>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
            </div>
          </div>

          {/* Username Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Username
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">👤</span>
              <input
                type="text"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe123"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
            </div>
          </div>

          {/* Email Address Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">✉️</span>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
            </div>
          </div>

          {/* Dynamic Platform Account Role Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Join Platform As
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">💼</span>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-gray-900 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200 appearance-none cursor-pointer"
              >
                <option value="trainee">Entrepreneur / Trainee</option>
                <option value="supplier">Industrial Sourcing Vendor</option>
                <option value="mentor">Expert Strategy Mentor</option>
              </select>
              <span className="absolute right-4 text-gray-400 text-xs pointer-events-none">▼</span>
            </div>
          </div>

          {/* Password Input Fields */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Password
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-11 pr-12 py-2.5 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-gray-400 hover:text-blue-600 transition text-xs font-bold focus:outline-none select-none"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {/* Confirm Password Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 pl-1">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">🛡️</span>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
            </div>
          </div>

          {/* Modern Cloudflare Turnstile Anti-Bot Security Widget */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between mt-3 select-none">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                required
                id="turnstile-signup"
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="turnstile-signup" className="text-xs font-medium text-slate-700 cursor-pointer">
                Verify you are human
              </label>
            </div>
            <div className="flex flex-col items-end text-right">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span className="text-[10px] font-bold tracking-tight text-slate-600 uppercase">Cloudflare</span>
              </div>
              <p className="text-[8px] text-gray-400 mt-0.5">Turnstile Managed</p>
            </div>
          </div>

          {/* Submit Action Button */}
          <button
            type="submit"
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-3 px-4 rounded-xl transition duration-150 shadow-md hover:shadow-lg focus:outline-none"
          >
            Create Account
          </button>
        </form>

        {/* Footer Link Elements Redirecting to login.jsx */}
        <div className="mt-6 text-center border-t border-gray-100 pt-5">
          <p className="text-xs sm:text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-blue-600 hover:text-blue-500 hover:underline transition ml-0.5"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}