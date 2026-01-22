import { Link, useNavigate, useLocation } from 'react-router';
import { useState, useEffect } from 'react';
import { storage, api } from '../services/api';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, setIsDark] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
    
    // Load user profile data
    const user = storage.getUser();
    if (user) {
      setUserName(user.name || "Member");
      setPhotoUrl(user.picture || null);
      
      // Try to fetch latest profile photo
      if (user.user_id) {
        api.getProfile(Number(user.user_id))
          .then((res: any) => {
            const customer = res?.customer ?? res?.profile ?? res?.data?.customer ?? null;
            if (customer?.photo) {
              setPhotoUrl(customer.photo);
            }
            if (customer?.name) {
              setUserName(customer.name);
            }
          })
          .catch(() => {
            // Silently fail, use cached data
          });
      }
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  };

  const handleSignOut = () => {
    storage.clearUser();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#e7ecf4] dark:border-slate-800 bg-white dark:bg-[#101722] px-10 py-3 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <img src="/logo2.png" alt="Logo" className="h-10" />
        <h2 className="text-[#0d131c] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">SMARTFINANCE</h2>
      </div>
      <div className="flex flex-1 justify-end gap-8">
        <nav className="flex items-center gap-9">
          <Link 
            to="/dashboard" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/dashboard')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Dashboard
          </Link>
          <Link 
            to="/my-loans" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/my-loans')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            My Loans
          </Link>
          <Link 
            to="/loan-application" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/loan-application')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Loan Application
          </Link>
          <Link 
            to="/profile" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/profile')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Profile
          </Link>
          <Link 
            to="/contributions" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/contributions') || location.pathname.startsWith('/contribution-transactions')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Contributions
          </Link>
          <Link 
            to="/shares" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/shares') || location.pathname.startsWith('/share-transactions')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Shares
          </Link>
          <Link 
            to="/complain" 
            className={`text-sm font-medium leading-normal transition-colors ${
              isActive('/complain')
                ? 'text-[#13EC5B] font-bold border-b-2 border-[#13EC5B] pb-1'
                : 'text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B]'
            }`}
          >
            Complains
          </Link>
          <button
            onClick={handleSignOut}
            className="text-sm font-medium leading-normal text-[#0d131c] dark:text-slate-300 hover:text-[#13EC5B] transition-colors"
          >
            Logout
          </button>
        </nav>
        <div className="flex gap-2">
          <button 
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-lg h-10 w-10 bg-[#e7ecf4] dark:bg-slate-800 text-[#0d131c] dark:text-white hover:bg-[#d0d9e8] transition-colors"
          >
            <span className="material-symbols-outlined">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-[#e7ecf4] dark:bg-slate-800 text-[#0d131c] dark:text-white hover:bg-[#d0d9e8] dark:hover:bg-slate-700 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <Link to="/profile">
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border border-slate-200 dark:border-slate-700 cursor-pointer hover:ring-2 hover:ring-[#13EC5B] transition-all"
              style={{
                backgroundImage: photoUrl
                  ? `url("${photoUrl}")`
                  : 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCQB7KajPw36HEI7wjdKibFEbk-TMjjthWxueyK0pkcGJnomqA0w8sBXiaj6IbAMCT_wKgTDmUlcvLR_EpWeBQmJ1L8KdRz3bZa0Tk3j7dk4LrRpC6MsSXVTB8-0KB3UuofF-9R4pFYxnLVWB1wDJEQOR81wrPRi38wJwynPlpfpQifKo7Mt4VMSsqdBV8icZpaSVstQd9ZhED_17MnzMqRzQOmkTYMYriVBaLvWuxbJq033dUQn9WtcG1qFT7Q9MQk5M0IMIzDJGI")',
              }}
              title={userName}
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
