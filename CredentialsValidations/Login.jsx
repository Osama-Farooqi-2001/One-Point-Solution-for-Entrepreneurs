import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle database auth connection logic here
    console.log("Submitting Auth Framework Data:", formData);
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
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold font-sans text-blue-950 tracking-tight">
            Sign Into Your Account
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            Welcome back to the Upstart platform hub.
          </p>
        </div>

        {/* Input Interactive Fields Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Username Textbox Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Username / Email
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-base pointer-events-none select-none">
                👤
              </span>
              <input
                type="text"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username or email"
                className="w-full pl-11 pr-4 py-3 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
            </div>
          </div>

          {/* Password Textbox Input (Hidden by Default) */}
          <div>
            <div className="flex justify-between items-center mb-1.5 pl-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 text-base pointer-events-none select-none">
                🔒
              </span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-11 pr-12 py-3 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
              />
              {/* Functional Hide/Show Toggle Action Switch */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-gray-400 hover:text-blue-600 transition text-xs font-semibold focus:outline-none select-none"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {/* Forgot Password Link Integration - Aligned to Reference Layout */}
          <div className="flex justify-end pt-1">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline transition"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Modern Cloudflare Turnstile Anti-Bot Security Widget */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between mt-2 select-none">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                required
                id="turnstile"
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="turnstile" className="text-xs font-medium text-slate-700 cursor-pointer">
                Verify you are human
              </label>
            </div>
            {/* Minimalist Cloudflare Branded Grid Indicator */}
            <div className="flex flex-col items-end text-right">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span className="text-[10px] font-bold tracking-tight text-slate-600 uppercase">Cloudflare</span>
              </div>
              <p className="text-[8px] text-gray-400 mt-0.5">Turnstile Managed</p>
            </div>
          </div>

          {/* Submit Action Execution Button Form */}
          <button
            type="submit"
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-3 px-4 rounded-xl transition duration-150 shadow-md hover:shadow-lg focus:outline-none"
          >
            Login
          </button>
        </form>

        {/* Footer Alternative Link Element Routing Block */}
        <div className="mt-8 text-center border-t border-gray-100 pt-6">
          <p className="text-xs sm:text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-blue-600 hover:text-blue-500 hover:underline transition ml-0.5"
            >
              Sign up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}