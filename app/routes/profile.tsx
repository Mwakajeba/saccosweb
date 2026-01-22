import { Link, useNavigate } from 'react-router';
import { useState, useEffect, useCallback } from 'react';
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [passwordSuccess, setPasswordSuccess] = useState<string>("");
  const [profile, setProfile] = useState<any>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    gender: '',
    region: '',
    district: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");
        setSuccess("");

        const user = storage.getUser();
        const customerId = user?.user_id;
        if (!customerId) {
          throw new Error("Please login first.");
        }

        const res: any = await api.getProfile(Number(customerId));
        const customer = res?.customer ?? res?.profile ?? res?.data?.customer ?? null;
        if (!customer) {
          throw new Error(res?.message || "Failed to load profile");
        }

        if (cancelled) return;

        setProfile(customer);
        setFormData({
          fullName: customer?.name ?? "",
          phone: (customer?.phone1 ?? customer?.phone ?? "").replace(/^255/, ""),
          gender: (customer?.sex ?? customer?.gender ?? "").toString().toLowerCase(),
          region: customer?.region ?? "",
          district: customer?.district ?? "",
        });

        // keep localStorage in sync with latest profile basics (so other pages can show correct name/photo if needed)
        storage.setUser({
          ...user,
          name: customer?.name ?? user?.name,
          phone: customer?.phone1 ?? user?.phone,
          gender: customer?.sex ?? user?.gender,
          picture: customer?.photo ?? user?.picture,
        });
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message || "Failed to load profile");
        setProfile(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // Backend currently exposes profile read + photo upload only (like mobile app).
    // Keep this as a no-op for now to avoid giving a false impression that edits are saved.
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPasswordError("");
      setPasswordSuccess("");
      setPasswordUpdating(true);

      if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
        throw new Error("Please fill all password fields.");
      }
      if (passwordData.newPassword.length < 8) {
        throw new Error("New password must be at least 8 characters.");
      }
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error("New password and confirmation do not match.");
      }

      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) throw new Error("Please login first.");

      const res: any = await api.updatePassword(
        Number(customerId),
        passwordData.currentPassword,
        passwordData.newPassword,
        passwordData.confirmPassword
      );

      if (res?.status !== 200) {
        throw new Error(res?.message || "Failed to update password");
      }

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordSuccess(res?.message || "Password updated successfully");
    } catch (e: any) {
      setPasswordError(e?.message || "Failed to update password");
    } finally {
      setPasswordUpdating(false);
    }
  };

  const handleSignOut = useCallback(() => {
    storage.clearUser();
    navigate('/login');
  }, [navigate]);

  const handlePhotoChange = async (file?: File | null) => {
    if (!file) return;
    try {
      setPhotoUploading(true);
      setError("");
      setSuccess("");

      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) throw new Error("Please login first.");

      const res: any = await api.updatePhoto(Number(customerId), file);
      if (res?.status !== 200) {
        throw new Error(res?.message || "Failed to upload photo");
      }
      setSuccess(res?.message || "Photo updated successfully");

      // Refresh profile to get latest photo URL
      const refreshed: any = await api.getProfile(Number(customerId));
      const customer = refreshed?.customer ?? refreshed?.profile ?? refreshed?.data?.customer ?? null;
      if (customer) {
        setProfile(customer);
        setFormData((prev) => ({
          ...prev,
          fullName: customer?.name ?? prev.fullName,
          phone: (customer?.phone1 ?? prev.phone ?? "").replace(/^255/, ""),
          gender: (customer?.sex ?? prev.gender ?? "").toString().toLowerCase(),
          region: customer?.region ?? prev.region,
          district: customer?.district ?? prev.district,
        }));
      }
    } catch (e: any) {
      setError(e?.message || "Failed to upload photo");
    } finally {
      setPhotoUploading(false);
    }
  };

  const displayName = profile?.name ?? formData.fullName ?? "Member";
  const photoUrl = profile?.photo ?? profile?.picture ?? null;

  return (
    <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] text-[#0d131c] dark:text-slate-200">
      <div className="flex flex-col min-h-screen">
        <Navbar />

        {/* Main Content */}
        <main className="flex-1 flex justify-center py-8 px-4 sm:px-10 lg:px-40">
          <div className="max-w-[1200px] w-full flex flex-col md:flex-row gap-8">
            {/* Side Navigation Bar */}
            <aside className="w-full md:w-64 flex flex-col gap-6">
              <div className="bg-white dark:bg-[#101722] rounded-xl border border-[#e7ecf4] dark:border-slate-800 p-6">
                <div className="flex items-center gap-3 mb-8">
                  <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-12 shadow-sm border border-slate-200 dark:border-slate-700"
                    style={{
                      backgroundImage: photoUrl
                        ? `url("${photoUrl}")`
                        : 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCCrqNgfg4G_Gw4JkSGwfMQWlaSjZm3zI5ibxu_GvI1wVPmzhTuH4vNSA9Azo03OiLhIXkU8Z2jwsQPm8-nmysOjKdLNpjh_CWxhzwvGGbdZHJJBfg9Kju1BgCfOAUSGqStCvTbzC4dG9Bgc8eKAcAPMMU7AWO_MciiC0ddKxGLRMxyByEDu44bqdsELqdI4d1yLvzgaAwhd1mwW5t9VqfOVWaM67F6HsDtFLrghM6_v8m1ETPDlnSvm7BzWlMyXPw4-PzyNguu91c")',
                    }}
                  />
                  <div className="flex flex-col">
                    <h1 className="text-[#0d131c] dark:text-white text-base font-bold leading-tight">{displayName}</h1>
                    <p className="text-[#13EC5B] text-xs font-normal">Standard Member</p>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-xs font-semibold text-[#496c9c] dark:text-slate-400 mb-2">Profile Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={photoUploading}
                    onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#13EC5B]/10 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#13EC5B] hover:file:bg-[#13EC5B]/20"
                  />
                  {photoUploading && (
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Uploading...</div>
                  )}
                </div>
                <nav className="flex flex-col gap-2">
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#13EC5B]/10 text-[#13EC5B] border-l-4 border-[#13EC5B]" href="#">
                    <span className="material-symbols-outlined text-[20px]">person</span>
                    <p className="text-sm font-semibold">Personal Details</p>
                  </a>
                  <Link to="/complain" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#496c9c] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <span className="material-symbols-outlined text-[20px]">feedback</span>
                    <p className="text-sm font-medium">Complains</p>
                  </Link>
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#496c9c] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                    <p className="text-sm font-medium">Security</p>
                  </a>
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#496c9c] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#">
                    <span className="material-symbols-outlined text-[20px]">credit_card</span>
                    <p className="text-sm font-medium">Bank Accounts</p>
                  </a>
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#496c9c] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#">
                    <span className="material-symbols-outlined text-[20px]">description</span>
                    <p className="text-sm font-medium">Documents</p>
                  </a>
                </nav>
                <div className="mt-8 pt-8 border-t border-[#e7ecf4] dark:border-slate-800">
                  <button 
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-3 py-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg w-full transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    <p className="text-sm font-medium">Sign Out</p>
                  </button>
                </div>
              </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col gap-6">
              {/* Page Heading */}
              <div className="flex flex-col gap-1">
                <p className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight">Account Settings</p>
                <p className="text-[#496c9c] text-base font-normal">Update your personal identification and secure your account.</p>
              </div>

              {success && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">check_circle</span>
                  <span>{success}</span>
                </div>
              )}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">error</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Personal Information Section */}
              <div className="bg-white dark:bg-[#101722] rounded-xl border border-[#e7ecf4] dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 pt-6 pb-2">
                  <h2 className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#13EC5B]">badge</span>
                    Personal Information
                  </h2>
                  <p className="text-sm text-[#496c9c] mt-1">This information is used for loan verification purposes.</p>
                </div>
                <form onSubmit={handleSaveProfile}>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    {/* Full Name */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Full Name</label>
                      <input 
                        className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none transition-all dark:text-white" 
                        placeholder="Enter your full name" 
                        type="text" 
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      />
                    </div>

                    {/* Phone Number */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Phone Number</label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-[#ced9e8] dark:border-slate-700 bg-slate-100 dark:bg-slate-700 text-[#496c9c] text-sm">+255</span>
                        <input 
                          className="w-full rounded-r-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none transition-all dark:text-white" 
                          placeholder="e.g. 712345678" 
                          type="text" 
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        />
                      </div>
                    </div>

                    {/* Gender */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Gender</label>
                      <select 
                        className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none transition-all dark:text-white"
                        value={formData.gender}
                        onChange={(e) => setFormData({...formData, gender: e.target.value})}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Region */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Region</label>
                      <input
                        className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none transition-all dark:text-white"
                        value={formData.region}
                        readOnly
                      />
                    </div>

                    {/* District */}
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">District</label>
                      <input
                        className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none transition-all dark:text-white"
                        value={formData.district}
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3">
                    <button type="button" className="px-6 py-2.5 rounded-lg text-sm font-bold text-[#496c9c] dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Discard</button>
                    <button type="submit" disabled className="px-8 py-2.5 rounded-lg bg-[#13EC5B] text-white text-sm font-bold shadow-md opacity-50 cursor-not-allowed">Save Profile</button>
                  </div>
                </form>
              </div>

              {/* Security Section */}
              <div className="bg-white dark:bg-[#101722] rounded-xl border border-[#e7ecf4] dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 pt-6 pb-2 border-b border-[#e7ecf4] dark:border-slate-800">
                  <h2 className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#13EC5B]">security</span>
                    Security &amp; Password
                  </h2>
                  <p className="text-sm text-[#496c9c] mt-1">Manage your account access and security preferences.</p>
                </div>
                <form onSubmit={handleUpdatePassword}>
                  <div className="p-6 flex flex-col gap-6">
                    {passwordSuccess && (
                      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg">check_circle</span>
                        <span>{passwordSuccess}</span>
                      </div>
                    )}
                    {passwordError && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg">error</span>
                        <span>{passwordError}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                          <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Current Password</label>
                          <input 
                            className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none dark:text-white" 
                            type="password" 
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">New Password</label>
                          <input 
                            className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none dark:text-white" 
                            placeholder="Minimum 8 characters" 
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[#0d131c] dark:text-slate-300 text-sm font-semibold">Confirm New Password</label>
                          <input 
                            className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] outline-none dark:text-white" 
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="bg-[#13EC5B]/5 dark:bg-[#13EC5B]/10 rounded-xl p-5 border border-[#13EC5B]/20">
                        <h4 className="text-[#13EC5B] text-sm font-bold mb-3 flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px]">info</span>
                          Password Requirements
                        </h4>
                        <ul className="text-xs text-[#496c9c] dark:text-slate-400 space-y-2">
                          <li className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-green-500 text-[14px]">check_circle</span>
                            At least 8 characters long
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-green-500 text-[14px]">check_circle</span>
                            At least one uppercase letter (A-Z)
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#ced9e8] text-[14px]">circle</span>
                            At least one number (0-9)
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#ced9e8] text-[14px]">circle</span>
                            At least one special character (!@#)
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-[#e7ecf4] dark:border-slate-800">
                      <button
                        type="submit"
                        disabled={passwordUpdating}
                        className="px-8 py-2.5 rounded-lg bg-[#13EC5B] text-white text-sm font-bold shadow-md hover:bg-[#11d052] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {passwordUpdating ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>


        <Footer />
      </div>
    </div>
  );
}
