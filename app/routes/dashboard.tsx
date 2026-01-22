import type { Route } from "./+types/dashboard";
import { Link, useNavigate } from "react-router";
import { useState, useEffect, useRef } from "react";
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - SMARTFINANCE" },
    { name: "description", content: "Your financial dashboard with loans, contributions, and shares overview." },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  
  // Loans data
  const [loans, setLoans] = useState<any[]>([]);
  const [totalLoanOutstanding, setTotalLoanOutstanding] = useState<number>(0);
  const [totalPaid, setTotalPaid] = useState<number>(0);
  const [totalLoans, setTotalLoans] = useState<number>(0);
  
  // Assets data
  const [contributions, setContributions] = useState<any[]>([]);
  const [shares, setShares] = useState<any[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(true);
  
  // Announcements
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [currentAnnouncementPage, setCurrentAnnouncementPage] = useState(0);
  const announcementTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const user = storage.getUser();
    if (!user) {
      navigate('/login');
      return;
    }
    setUserData(user);
    loadDashboardData();
    
    return () => {
      if (announcementTimerRef.current) {
        clearInterval(announcementTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (announcements.length > 0) {
      startAutoSlide();
    }
    return () => {
      if (announcementTimerRef.current) {
        clearInterval(announcementTimerRef.current);
      }
    };
  }, [announcements.length]);

  async function loadDashboardData() {
    try {
      setLoading(true);
      setIsLoadingAssets(true);
      
      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) return;

      // Load all data in parallel
      const [loansRes, contributionsRes, sharesRes, announcementsRes] = await Promise.all([
        api.getLoans(Number(customerId)).catch(() => ({ status: 200, loans: [] })),
        api.getContributions(Number(customerId)).catch(() => ({ status: 200, contributions: [] })),
        api.getShares(Number(customerId)).catch(() => ({ status: 200, shares: [] })),
        api.getAnnouncements(Number(customerId)).catch(() => ({ status: 200, announcements: [] })),
      ]);

      // Process loans
      const loansData = loansRes as any;
      if (loansData.status === 200) {
        const loansList = loansData.loans || [];
        setLoans(loansList);
        
        let outstanding = 0;
        let paid = 0;
        let total = 0;
        
        loansList.forEach((loan: any) => {
          const status = (loan.status || '').toLowerCase();
          if (status === 'active' || status === 'disbursed') {
            outstanding += parseFloat(loan.total_due || 0);
            paid += parseFloat(loan.total_repaid || 0);
            total += parseFloat(loan.total_due || 0) + parseFloat(loan.total_repaid || 0);
          }
        });
        
        setTotalLoanOutstanding(outstanding);
        setTotalPaid(paid);
        setTotalLoans(total);
      }

      // Process contributions
      const contributionsData = contributionsRes as any;
      if (contributionsData.status === 200) {
        setContributions(contributionsData.contributions || []);
      }

      // Process shares
      const sharesData = sharesRes as any;
      if (sharesData.status === 200) {
        setShares(sharesData.shares || []);
      }

      // Process announcements
      const announcementsData = announcementsRes as any;
      if (announcementsData.status === 200) {
        const fetchedAnnouncements = announcementsData.announcements || [];
        if (fetchedAnnouncements.length > 0) {
          setAnnouncements(fetchedAnnouncements);
        } else {
          setAnnouncements(getDefaultAnnouncements());
        }
      } else {
        setAnnouncements(getDefaultAnnouncements());
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setAnnouncements(getDefaultAnnouncements());
    } finally {
      setLoading(false);
      setIsLoadingAssets(false);
    }
  }

  function getDefaultAnnouncements() {
    return [
      {
        title: 'SACCOS News',
        message: 'We would like to remind our members that loan payments should be made on time.',
        icon: 'info_outline',
        color: 0xFF0D6EFD,
        image_url: null,
      },
      {
        title: 'New Loan',
        message: 'You can now apply for a new loan through this application. Click "Apply for Loan" to start.',
        icon: 'credit_card',
        color: 0xFF198754,
        image_url: null,
      },
      {
        title: 'Complaints',
        message: 'If you have any complaints, please submit them through the "Complaints" section in the menu.',
        icon: 'feedback',
        color: 0xFFFD7E14,
        image_url: null,
      },
    ];
  }

  function startAutoSlide() {
    if (announcementTimerRef.current) {
      clearInterval(announcementTimerRef.current);
    }
    
    announcementTimerRef.current = setInterval(() => {
      setCurrentAnnouncementPage((prev) => {
        const next = (prev + 1) % announcements.length;
        return next;
      });
    }, 4000);
  }

  function formatCurrency(amount: number): string {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function parseAmount(value: any): number {
    if (value == null) return 0;
    try {
      if (typeof value === 'string') {
        return parseFloat(value);
      } else if (typeof value === 'number') {
        return value;
      }
    } catch (e) {
      return 0;
    }
    return 0;
  }

  function formatDate(value: any): string {
    if (!value) return '-';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return String(value);
      return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return String(value);
    }
  }

  function getLoanStatusText(loan: any): string {
    const status = (loan.status || '').toLowerCase();
    if (status === 'active' || status === 'disbursed') {
      return 'Active';
    } else if (status === 'pending' || status === 'applied') {
      return 'Applied';
    } else if (status === 'rejected') {
      return 'Rejected';
    } else if (status === 'closed' || status === 'completed') {
      return 'Closed';
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  function getLoanStatusColor(loan: any): string {
    const status = (loan.status || '').toLowerCase();
    if (status === 'active' || status === 'disbursed') {
      return 'bg-green-500/10 text-green-400 border-green-500/20';
    } else if (status === 'pending' || status === 'applied') {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    } else if (status === 'rejected') {
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    } else if (status === 'closed' || status === 'completed') {
      return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
    return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  }

  function getIconData(iconName: string): string {
    const iconMap: { [key: string]: string } = {
      'info_outline': 'info',
      'credit_card': 'credit_card',
      'feedback': 'feedback',
      'notifications': 'notifications',
      'campaign': 'campaign',
      'announcement': 'campaign',
    };
    return iconMap[iconName] || 'info';
  }

  const percentage = totalLoans > 0 ? (totalPaid / totalLoans * 100) : 0;

  // Filter loans for active and applied status
  const activeAndAppliedLoans = loans.filter((loan: any) => {
    const status = (loan.status || '').toLowerCase();
    return status === 'active' || status === 'disbursed' || status === 'pending' || status === 'applied';
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <Navbar />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-slate-400">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profile Header */}
        <div className="mb-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-2 border-[#13EC5B] overflow-hidden bg-gray-800">
            {userData?.picture ? (
              <img src={userData.picture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-700">
                <span className="material-symbols-outlined text-2xl">person</span>
              </div>
            )}
          </div>
          <div>
            <div className="text-sm text-gray-400">Welcome back,</div>
            <div className="text-xl font-bold">{userData?.name || 'Member'}</div>
          </div>
        </div>

        {/* Total Balance Card */}
        <div className="mb-6 p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#13EC5B]/20 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-gray-400">Total Balance</span>
              <button
                onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                className="text-gray-400 hover:text-gray-300"
              >
                <span className="material-symbols-outlined text-base">
                  {isBalanceVisible ? 'visibility' : 'visibility_off'}
                </span>
              </button>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-lg text-gray-400">TZS</span>
              <span className="text-4xl font-extrabold">
                {isBalanceVisible ? formatCurrency(totalLoanOutstanding) : '••••••'}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#13EC5B]/20 rounded-full">
              <span className="material-symbols-outlined text-sm text-[#13EC5B]">trending_up</span>
              <span className="text-xs font-bold text-[#13EC5B]">+12.5% this month</span>
            </div>
          </div>
        </div>

        {/* Asset Summary - Contributions and Shares */}
        <div className="mb-6">
          <h2 className="text-lg font-bold mb-3">Contributions & Shares</h2>
          {isLoadingAssets ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-2 border-[#13EC5B] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-hide">
              <div className="flex gap-4 pb-2" style={{ width: 'max-content' }}>
                {/* Contributions */}
                {contributions.map((contribution) => {
                  const balance = parseAmount(contribution.balance);
                  const interestRate = parseAmount(contribution.interest_rate);
                  const interestText = interestRate > 0 ? `${interestRate.toFixed(1)}% p.a.` : 'Settled';
                  
                  return (
                    <div
                      key={contribution.id}
                      onClick={() => navigate(`/contribution-transactions/${contribution.id}`, {
                        state: {
                          accountName: contribution.product_name || 'Contributions',
                          accountNumber: contribution.account_number,
                        }
                      })}
                      className="w-64 p-4 bg-gray-800 rounded-xl border border-gray-700 hover:border-[#13EC5B]/50 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-purple-500/10 rounded-lg">
                          <span className="material-symbols-outlined text-purple-400 text-lg">account_balance_wallet</span>
                        </div>
                        <span className="text-sm font-bold text-gray-300">{contribution.product_name || 'Contributions'}</span>
                      </div>
                      <div className="mb-2">
                        <div className="text-xl font-bold">TZS {formatCurrency(balance)}</div>
                        <div className="flex items-center gap-1 mt-1">
                          {interestRate > 0 && (
                            <span className="material-symbols-outlined text-xs text-green-400">arrow_upward</span>
                          )}
                          <span className={`text-xs font-bold ${
                            interestRate > 0 ? 'text-green-400' : 'text-gray-500'
                          }`}>
                            {interestText}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Shares */}
                {shares.map((share) => {
                  const totalValue = parseAmount(share.total_value);
                  const shareBalance = parseAmount(share.share_balance);
                  const dividendRate = parseAmount(share.dividend_rate);
                  
                  return (
                    <div
                      key={share.id}
                      onClick={() => navigate(`/share-transactions/${share.id}`, {
                        state: {
                          accountName: share.product_name || 'Shares',
                          accountNumber: share.account_number,
                        }
                      })}
                      className="w-64 p-4 bg-gray-800 rounded-xl border border-gray-700 hover:border-[#13EC5B]/50 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-blue-500/10 rounded-lg">
                          <span className="material-symbols-outlined text-blue-400 text-lg">show_chart</span>
                        </div>
                        <span className="text-sm font-bold text-gray-300">{share.product_name || 'Shares'}</span>
                      </div>
                      <div className="mb-2">
                        <div className="text-xl font-bold">TZS {formatCurrency(totalValue)}</div>
                        <div className="flex items-center gap-1 mt-1">
                          {dividendRate > 0 && (
                            <span className="material-symbols-outlined text-xs text-green-400">arrow_upward</span>
                          )}
                          <span className={`text-xs font-bold ${
                            dividendRate > 0 ? 'text-green-400' : 'text-gray-500'
                          }`}>
                            {shareBalance.toFixed(0)} shares
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Empty state */}
                {contributions.length === 0 && shares.length === 0 && (
                  <div className="w-64 p-4 bg-gray-800 rounded-xl border border-gray-700 flex-shrink-0">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-1.5 bg-gray-500/10 rounded-lg">
                        <span className="material-symbols-outlined text-gray-400 text-lg">account_balance_wallet</span>
                      </div>
                      <span className="text-sm font-bold text-gray-400">No Assets</span>
                    </div>
                    <div className="text-lg font-bold">0</div>
                    <div className="text-xs text-gray-500">Get started</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Loan Status */}
        <div className="mb-6 p-5 bg-gray-800 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Loan Status</h2>
            <span className="px-3 py-1 bg-green-500/10 rounded-full text-xs font-bold text-green-400 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
              Active
            </span>
          </div>
          <div className="flex items-center gap-5">
            {/* Progress Circle */}
            <div className="relative w-20 h-20 flex-shrink-0">
              <svg className="transform -rotate-90 w-20 h-20">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className="text-gray-700"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 36}`}
                  strokeDashoffset={`${2 * Math.PI * 36 * (1 - percentage / 100)}`}
                  className="text-[#13EC5B] transition-all"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-xs font-bold text-gray-400">PAID</div>
                <div className="text-sm font-extrabold">{percentage.toFixed(0)}%</div>
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Total Loans</span>
                <span className="text-sm font-bold">TZS {formatCurrency(totalLoans)}</span>
              </div>
              <div className="h-1 bg-gray-700 rounded-full mb-3 overflow-hidden">
                <div
                  className="h-full bg-[#13EC5B] transition-all"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Total Paid</span>
                <span className="px-2 py-1 bg-green-500/10 rounded text-xs font-bold text-[#13EC5B]">
                  TZS {formatCurrency(totalPaid)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* My Loans Table */}
        {activeAndAppliedLoans.length > 0 && (
          <div className="mb-6 p-5 bg-gray-800 rounded-xl border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">My Loans</h2>
              <Link
                to="/my-loans"
                className="text-sm font-semibold text-[#13EC5B] hover:underline flex items-center gap-1"
              >
                View All
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Loan ID</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Product</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase">Applied Date</th>
                    <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase">Amount</th>
                    <th className="text-center py-3 px-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                    <th className="text-center py-3 px-4 text-xs font-bold text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeAndAppliedLoans.slice(0, 5).map((loan) => (
                    <tr
                      key={loan.loanid || loan.id}
                      className="border-b border-gray-700/50 hover:bg-gray-700/30 transition-colors cursor-pointer"
                      onClick={() => {
                        const status = (loan.status || '').toLowerCase();
                        if (status === 'active' || status === 'disbursed' || status === 'closed') {
                          navigate(`/active-loan/${loan.loanid || loan.id || loan.loan_no}`);
                        } else {
                          navigate(`/loan-detail/${loan.loanid || loan.id || loan.loan_no}`);
                        }
                      }}
                    >
                      <td className="py-3 px-4 text-sm font-medium text-gray-300">
                        #{loan.loan_no || loan.loanid || loan.id}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-300">{loan.product_name || 'Loan'}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{formatDate(loan.applied_date || loan.created_at)}</td>
                      <td className="py-3 px-4 text-sm font-bold text-gray-300 text-right">
                        TZS {formatCurrency(parseAmount(loan.amount || loan.loan_amount || 0))}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold border ${getLoanStatusColor(loan)}`}>
                          {getLoanStatusText(loan)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="material-symbols-outlined text-gray-400 text-sm">chevron_right</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Announcements Slider */}
        {announcements.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold mb-3">Announcements</h2>
            <div className="relative">
              <div className="overflow-hidden rounded-xl">
                <div
                  className="flex transition-transform duration-300"
                  style={{ transform: `translateX(-${currentAnnouncementPage * 100}%)` }}
                >
                  {announcements.map((announcement, index) => {
                    const colorValue = announcement.color || 0xFF0D6EFD;
                    // Convert integer color (0xFF0D6EFD) to hex string (#0D6EFD)
                    const colorHex = typeof colorValue === 'number' 
                      ? `#${(colorValue >>> 0).toString(16).padStart(6, '0').substring(2)}`
                      : `#${String(colorValue).replace('0x', '').padStart(6, '0')}`;
                    const iconName = getIconData(announcement.icon || 'info_outline');
                    
                    return (
                      <div
                        key={index}
                        className="w-full flex-shrink-0 h-48 rounded-xl border border-gray-700 overflow-hidden relative"
                        style={{
                          background: `linear-gradient(135deg, ${colorHex}20, ${colorHex}10)`,
                        }}
                      >
                        <div className="absolute inset-0 p-4 flex flex-col">
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className="p-1.5 rounded"
                              style={{ backgroundColor: `${colorHex}30` }}
                            >
                              <span className="material-symbols-outlined text-base" style={{ color: colorHex }}>
                                {iconName}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold">{announcement.title || ''}</h3>
                          </div>
                          <p className="text-xs text-gray-400 line-clamp-3 flex-1">
                            {announcement.message || ''}
                          </p>
                        </div>
                        {announcement.image_url && (
                          <div
                            className="absolute inset-0 bg-cover bg-center opacity-20"
                            style={{ backgroundImage: `url(${announcement.image_url})` }}
                          ></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Page Indicators */}
              <div className="flex justify-center gap-2 mt-3">
                {announcements.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentAnnouncementPage(index);
                      if (announcementTimerRef.current) {
                        clearInterval(announcementTimerRef.current);
                        startAutoSlide();
                      }
                    }}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentAnnouncementPage ? 'bg-[#13EC5B]' : 'bg-gray-600'
                    }`}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/loan-application')}
            className="flex-1 p-4 bg-[#13EC5B] text-gray-900 rounded-xl font-bold hover:bg-[#13EC5B]/90 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            <span>Apply for Loan</span>
          </button>
          <button
            onClick={() => navigate('/my-loans')}
            className="flex-1 p-4 bg-gray-800 border border-gray-700 rounded-xl font-bold hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">credit_score</span>
            <span>My Loans</span>
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
