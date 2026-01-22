import type { Route } from "./+types/login";
import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { api, storage } from "../services/api";
import Footer from "../components/Footer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Secure Login | Loan Management Tanzania" },
    { name: "description", content: "Access your loan dashboard, apply for new funds, and track your financial growth with our secure platform." },
  ];
}

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response: any = await api.login(mobileNumber, password);
      
      if (response.status === 200) {
        // Store user data in localStorage
        storage.setUser({
          user_id: response.user_id,
          name: response.name,
          phone: response.phone,
          branch: response.branch,
          group_id: response.group_id,
          group_name: response.group_name,
          memberno: response.memberno,
          gender: response.gender,
          role: response.role,
          loans: response.loans,
          total_loan_balance: response.total_loan_balance,
          total_loan_amount: response.total_loan_amount,
          total_repaid: response.total_repaid,
          loans_count: response.loans_count,
          members: response.members,
        });
        
        navigate("/dashboard");
      }
    } catch (error: any) {
      setError(error.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f5f7f8] dark:bg-[#101722] min-h-screen flex flex-col font-display">
      <div className="layout-container flex h-full grow flex-col">
        {/* Main Content Area */}
        <main className="flex flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1000px] w-full flex flex-col md:flex-row bg-white dark:bg-slate-900 shadow-xl rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            {/* Left Side: Visual/Branding */}
            <div className="hidden md:flex md:w-1/2 bg-slate-50 dark:bg-slate-800 items-center justify-center p-12 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                {/* Abstract Financial Pattern via CSS */}
                <div 
                  className="w-full h-full" 
                  style={{ 
                    backgroundImage: 'radial-gradient(#0d6cf2 1px, transparent 1px)', 
                    backgroundSize: '24px 24px' 
                  }}
                ></div>
              </div>
              <div className="relative z-10 text-center">
                <div className="mb-8 flex justify-center">
                  <div className="w-32 h-32 flex items-center justify-center">
                    <img src="/logo.png" alt="TanzaniaLoans Logo" className="w-full h-full object-contain" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Empowering Tanzanian Dreams</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Access your loan dashboard, apply for new funds, and track your financial growth with our secure platform.
                </p>
                <div className="mt-12 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-green-500">verified_user</span>
                    <span>End-to-end encrypted security</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-green-500">speed</span>
                    <span>Quick approval processes</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side: Login Form */}
            <div className="w-full md:w-1/2 p-8 lg:p-12">
              <div className="flex flex-col gap-2 mb-8">
                <h1 className="text-[#0d131c] dark:text-white text-3xl font-black leading-tight tracking-tight">Secure Access</h1>
                <p className="text-[#496c9c] dark:text-slate-400 text-base font-normal">Manage your loans and applications in one place.</p>
              </div>
              
              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">error</span>
                    <span>{error}</span>
                  </div>
                )}
                
                {/* Mobile Number Field */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#0d131c] dark:text-slate-200 text-base font-medium leading-normal">
                    Mobile Number
                  </label>
                  <div className="flex w-full items-stretch rounded-lg group">
                    <div className="flex items-center px-4 bg-slate-100 dark:bg-slate-800 border border-[#ced9e8] dark:border-slate-700 rounded-l-lg border-r-0 text-[#0d131c] dark:text-white font-semibold">
                      <span className="mr-2">🇹🇿</span> +255
                    </div>
                    <input 
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] text-base font-normal leading-normal" 
                      placeholder="7XX XXX XXX" 
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                {/* Password Field */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[#0d131c] dark:text-slate-200 text-base font-medium leading-normal">
                      Password
                    </label>
                  </div>
                  <div className="flex w-full items-stretch rounded-lg relative">
                    <input 
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] pr-12 text-base font-normal leading-normal" 
                      placeholder="Enter your password" 
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button 
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#496c9c] hover:text-[#13EC5B] transition-colors" 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <span className="material-symbols-outlined">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  <a className="text-[#13EC5B] text-sm font-medium hover:underline text-right mt-1" href="#">
                    Forgot Password?
                  </a>
                </div>
                
                {/* Login Button */}
                <button 
                  className="w-full bg-[#13EC5B] hover:bg-[#13EC5B]/90 text-white font-bold py-4 rounded-lg shadow-lg shadow-[#13EC5B]/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="material-symbols-outlined animate-spin">progress_activity</span>
                      Logging in...
                    </>
                  ) : (
                    'Login to Dashboard'
                  )}
                </button>
              </form>
              
              {/* Footer Link */}
              <div className="mt-10 text-center">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Don't have an account? 
                  <Link className="text-[#13EC5B] font-bold hover:underline ml-1" to="/signup">
                    Sign up now
                  </Link>
                </p>
              </div>
              
              {/* Back to Home Link */}
              <div className="mt-4 text-center">
                <Link 
                  to="/" 
                  className="text-slate-500 dark:text-slate-400 text-sm hover:text-[#13EC5B] transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>
              
              {/* Security Badge */}
              <div className="mt-8 flex items-center justify-center gap-2 pt-6 border-t border-slate-100 dark:border-slate-800">
                <span className="material-symbols-outlined text-slate-400 text-lg">lock</span>
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                  Secure &amp; Encrypted Connection
                </span>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
