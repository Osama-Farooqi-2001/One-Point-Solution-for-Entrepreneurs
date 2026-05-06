import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Connect to your ASP.NET Core recovery password endpoint here
    console.log("Requesting recovery token link for:", email);
    setIsSubmitted(true);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Navigation Buttons - Top Left */}
      <div className="absolute top-6 left-6 flex items-center gap-3">
        {/* Go Back Arrow Button */}
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-400 hover:bg-blue-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50"
          title="Go back"
        >
          <span className="text-lg font-bold">←</span>
        </button>

        {/* Exit Button */}
        <button
          onClick={() => navigate('/')}
          className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
          title="Go to Home"
        >
          <span className="text-xl font-bold">✕</span>
        </button>
      </div>

      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-xl p-8 sm:p-10">
        
        {/* State Conditional View Render */}
        {!isSubmitted ? (
          <>
            {/* Form Heading Header */}
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold font-sans text-blue-950 tracking-tight">
                Reset Your Password
              </h2>
              <p className="text-gray-400 text-xs sm:text-sm mt-1.5 max-w-xs mx-auto leading-relaxed">
                Enter your registered account email address to receive a secure recovery code token.
              </p>
            </div>

            {/* Input Action Form Container */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Recovery Email Input Textbox */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-gray-400 text-sm pointer-events-none select-none">
                    ✉️
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition duration-200"
                  />
                </div>
              </div>

              {/* Modern Cloudflare Turnstile Verification Widget */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between mt-2 select-none">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    required
                    id="turnstile-forgot"
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="turnstile-forgot" className="text-xs font-medium text-slate-700 cursor-pointer">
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

              {/* Reset Submit Action Button */}
              <button
                type="submit"
                className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-3 px-4 rounded-xl transition duration-150 shadow-md hover:shadow-lg focus:outline-none"
              >
                Send Recovery Token
              </button>
            </form>
          </>
        ) : (
          /* SUCCESS SUBMISSION FEEDBACK OVERLAY VIEW */
          <div className="text-center py-6 animate-fadeIn">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 border border-emerald-200">
              ✓
            </div>
            <h3 className="text-xl font-bold text-blue-950 tracking-tight">
              Recovery Link Dispatched
            </h3>
            <p className="text-gray-500 text-xs sm:text-sm mt-2 leading-relaxed max-w-xs mx-auto">
              If an account matches <strong className="text-gray-800 break-all">{email}</strong>, a secure password modification email will arrive shortly.
            </p>
            <button 
              onClick={() => setIsSubmitted(false)}
              className="text-xs text-slate-400 hover:text-blue-600 font-medium transition mt-4 underline focus:outline-none"
            >
              Change email address
            </button>
          </div>
        )}

        {/* Footer Trailing Return Option Link Element */}
        <div className="mt-8 text-center border-t border-gray-100 pt-6">
          <Link
            to="/login"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-500 transition inline-flex items-center gap-1 group"
          >
            <span className="transform group-hover:-translate-x-0.5 transition duration-150">←</span> 
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}