import type { Route } from "./+types/signup";
import { Link } from "react-router";
import { useState } from "react";
import Footer from "../components/Footer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "User Registration | Tanzania Loan Management" },
    { name: "description", content: "Join thousands of Tanzanians accessing affordable credit services." },
  ];
}

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle signup logic here
    console.log("Signup submitted", formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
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
                    backgroundImage: 'radial-gradient(#13EC5B 1px, transparent 1px)', 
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
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Join Our Community</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Join thousands of Tanzanians accessing affordable credit services and empowering their financial future.
                </p>
                <div className="mt-12 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-green-500">verified_user</span>
                    <span>Secure registration process</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-green-500">speed</span>
                    <span>Quick account setup</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Side: Signup Form */}
            <div className="w-full md:w-1/2 p-8 lg:p-12">
              <div className="flex flex-col gap-2 mb-8">
                <h1 className="text-[#0d131c] dark:text-white text-3xl font-black leading-tight tracking-tight">Create Account</h1>
                <p className="text-[#496c9c] dark:text-slate-400 text-base font-normal">Start your journey to financial freedom.</p>
              </div>
              
              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Full Name Field */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#0d131c] dark:text-slate-200 text-base font-medium leading-normal">
                    Full Name
                  </label>
                  <input 
                    name="fullName"
                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] text-base font-normal leading-normal" 
                    placeholder="Enter your full name" 
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
                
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
                      name="phoneNumber"
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] text-base font-normal leading-normal" 
                      placeholder="7XX XXX XXX" 
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                
                {/* Gender Field */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#0d131c] dark:text-slate-200 text-base font-medium leading-normal">
                    Gender
                  </label>
                  <div className="flex gap-6 h-14 items-center">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="gender" 
                        value="male"
                        checked={formData.gender === "male"}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#13EC5B] border-slate-300 focus:ring-[#13EC5B]"
                        required
                      />
                      <span className="text-[#0d131c] dark:text-white text-base">Male</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="gender" 
                        value="female"
                        checked={formData.gender === "female"}
                        onChange={handleChange}
                        className="w-4 h-4 text-[#13EC5B] border-slate-300 focus:ring-[#13EC5B]"
                        required
                      />
                      <span className="text-[#0d131c] dark:text-white text-base">Female</span>
                    </label>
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
                      name="password"
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] pr-12 text-base font-normal leading-normal" 
                      placeholder="Enter your password" 
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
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
                </div>
                
                {/* Confirm Password Field */}
                <div className="flex flex-col gap-2">
                  <label className="text-[#0d131c] dark:text-slate-200 text-base font-medium leading-normal">
                    Confirm Password
                  </label>
                  <div className="flex w-full items-stretch rounded-lg relative">
                    <input 
                      name="confirmPassword"
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d131c] dark:text-white focus:outline-0 focus:ring-2 focus:ring-[#13EC5B]/20 border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[#13EC5B] h-14 placeholder:text-[#496c9c] p-[15px] pr-12 text-base font-normal leading-normal" 
                      placeholder="Re-enter your password" 
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                    <button 
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#496c9c] hover:text-[#13EC5B] transition-colors" 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      <span className="material-symbols-outlined">
                        {showConfirmPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                
                {/* Signup Button */}
                <button 
                  className="w-full bg-[#13EC5B] hover:bg-[#13EC5B]/90 text-white font-bold py-4 rounded-lg shadow-lg shadow-[#13EC5B]/20 transition-all active:scale-[0.98]" 
                  type="submit"
                >
                  Create Account
                </button>
              </form>
              
              {/* Footer Link */}
              <div className="mt-10 text-center">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Already have an account? 
                  <Link className="text-[#13EC5B] font-bold hover:underline ml-1" to="/login">
                    Login here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
