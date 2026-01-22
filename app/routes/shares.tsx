import { Link, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { api, storage } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Shares() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [shares, setShares] = useState<any[]>([]);
  const [totalShares, setTotalShares] = useState<number>(0);
  const [totalValue, setTotalValue] = useState<number>(0);

  useEffect(() => {
    loadShares();
  }, []);

  async function loadShares() {
    try {
      setLoading(true);
      setError('');

      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) {
        throw new Error('Tafadhali ingia tena');
      }

      const response: any = await api.getShares(Number(customerId));
      if (response.status === 200) {
        setShares(response.shares || []);
        setTotalShares(parseFloat(response.total_shares) || 0);
        setTotalValue(parseFloat(response.total_value) || 0);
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

  function formatShares(shares: number): string {
    return shares.toFixed(2);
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
          <h1 className="text-xl font-bold">Hisa</h1>
          <button
            onClick={loadShares}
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

        {shares.length === 0 && !error ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-6xl text-slate-500 mb-4">pie_chart</span>
            <p className="text-slate-400 text-lg">Hakuna hisa</p>
          </div>
        ) : (
          <>
            {/* Summary Card */}
            <div className="mb-6 p-6 bg-gradient-to-br from-blue-900 to-teal-900 rounded-xl border border-blue-700 shadow-lg">
              <div className="text-sm text-blue-200 mb-4">Jumla ya Hisa</div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-2xl font-bold">{formatShares(totalShares)}</div>
                  <div className="text-xs text-blue-200">Hisa</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">TSh {formatCurrency(totalValue)}</div>
                  <div className="text-xs text-blue-200">Thamani</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-200">
                <span className="material-symbols-outlined text-base">pie_chart</span>
                <span>{shares.length} Akaunti</span>
              </div>
            </div>

            {/* Shares List */}
            <div className="space-y-4">
              {shares.map((share) => {
                const shareBalance = parseAmount(share.share_balance);
                const totalValue = parseAmount(share.total_value);
                const nominalValue = parseAmount(share.nominal_value);
                const statusColor = getStatusColor(share.status);
                
                return (
                  <div
                    key={share.id}
                    className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-[#13EC5B]/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/share-transactions/${share.id}`, {
                      state: {
                        accountName: share.product_name || 'Hisa',
                        accountNumber: share.account_number,
                      }
                    })}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold mb-1">{share.product_name || 'Hisa'}</h3>
                        <p className="text-sm text-gray-400">Akaunti: {share.account_number || '-'}</p>
                        {share.certificate_number && (
                          <p className="text-xs text-gray-500 mt-1">Cheti: {share.certificate_number}</p>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold bg-${statusColor}-500/10 text-${statusColor}-400`}>
                        {getStatusText(share.status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-gray-700/50 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Idadi ya Hisa</div>
                        <div className="text-lg font-bold">{formatShares(shareBalance)}</div>
                      </div>
                      <div className="p-3 bg-gray-700/50 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Thamani</div>
                        <div className="text-lg font-bold">TSh {formatCurrency(totalValue)}</div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-400 mb-4">
                      Bei ya hisa: TSh {formatCurrency(nominalValue)}
                    </div>
                    {parseAmount(share.dividend_rate) > 0 && (
                      <div className="text-sm text-green-400 font-medium mb-4">
                        Gawio: {share.dividend_rate}%
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-400 pt-4 border-t border-gray-700">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base">business</span>
                        <span>{share.branch || '-'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base">calendar_today</span>
                        <span>{formatDate(share.opening_date)}</span>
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
