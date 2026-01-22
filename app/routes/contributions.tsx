import { Link, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { api, storage } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Contributions() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [contributions, setContributions] = useState<any[]>([]);
  const [totalBalance, setTotalBalance] = useState<number>(0);

  useEffect(() => {
    loadContributions();
  }, []);

  async function loadContributions() {
    try {
      setLoading(true);
      setError('');

      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) {
        throw new Error('Tafadhali ingia tena');
      }

      const response: any = await api.getContributions(Number(customerId));
      if (response.status === 200) {
        setContributions(response.contributions || []);
        setTotalBalance(parseFloat(response.total_balance) || 0);
      } else {
        throw new Error(response.message || 'Kuna tatizo, jaribu tena');
      }
    } catch (err: any) {
      setError(err.message || 'Kuna tatizo, jaribu tena');
    } finally {
      setLoading(false);
    }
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

  function getStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'Inatumika';
      case 'closed':
        return 'Imefungwa';
      case 'dormant':
        return 'Haifanyi kazi';
      default:
        return status || '-';
    }
  }

  function getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'emerald';
      case 'closed':
        return 'rose';
      case 'dormant':
        return 'amber';
      default:
        return 'slate';
    }
  }

  function formatDate(value: any): string {
    if (!value) return '-';
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return String(value);
      return d.toLocaleDateString();
    } catch {
      return String(value);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <Navbar />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-slate-400">Inapakia...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold">Michango</h1>
          <button
            onClick={loadContributions}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">refresh</span>
            <span>Onyesha Upya</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {contributions.length === 0 && !error ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-6xl text-slate-500 mb-4">account_balance_wallet</span>
            <p className="text-slate-400 text-lg">Hakuna michango</p>
          </div>
        ) : (
          <>
            {/* Summary Card */}
            <div className="mb-6 p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700 shadow-lg">
              <div className="text-sm text-gray-400 mb-2">Jumla ya Michango</div>
              <div className="text-3xl font-bold mb-4">TSh {formatCurrency(totalBalance)}</div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="material-symbols-outlined text-base">account_balance_wallet</span>
                <span>{contributions.length} Akaunti</span>
              </div>
            </div>

            {/* Contributions List */}
            <div className="space-y-4">
              {contributions.map((contribution) => {
                const balance = parseAmount(contribution.balance);
                const statusColor = getStatusColor(contribution.status);
                
                return (
                  <div
                    key={contribution.id}
                    className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-[#13EC5B]/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/contribution-transactions/${contribution.id}`, {
                      state: {
                        accountName: contribution.product_name || 'Michango',
                        accountNumber: contribution.account_number,
                      }
                    })}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold mb-1">{contribution.product_name || 'Michango'}</h3>
                        <p className="text-sm text-gray-400">Akaunti: {contribution.account_number || '-'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold bg-${statusColor}-500/10 text-${statusColor}-400`}>
                        {getStatusText(contribution.status)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-sm text-gray-400 mb-1">Salio</div>
                        <div className="text-xl font-bold">TSh {formatCurrency(balance)}</div>
                      </div>
                      {parseAmount(contribution.interest_rate) > 0 && (
                        <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                          <div className="text-lg font-bold text-green-400">{contribution.interest_rate}%</div>
                          <div className="text-xs text-green-400">Riba</div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-400 pt-4 border-t border-gray-700">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base">business</span>
                        <span>{contribution.branch || '-'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base">calendar_today</span>
                        <span>{formatDate(contribution.opening_date)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
