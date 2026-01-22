import { useParams, useLocation, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function ShareTransactions() {
  const { accountId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'deposits' | 'withdrawals'>('deposits');
  
  const accountName = (location.state as any)?.accountName || 'Hisa';
  const accountNumber = (location.state as any)?.accountNumber || '';

  useEffect(() => {
    if (accountId) {
      loadTransactions();
    }
  }, [accountId]);

  async function loadTransactions() {
    try {
      setLoading(true);
      setError('');

      const response: any = await api.getShareTransactions(Number(accountId));
      if (response.status === 200) {
        setDeposits(response.deposits || []);
        setWithdrawals(response.withdrawals || []);
      } else {
        throw new Error(response.message || 'Kuna tatizo, jaribu tena');
      }
    } catch (err: any) {
      setError(err.message || 'Kuna tatizo, jaribu tena');
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(amount: any): string {
    const value = parseAmount(amount);
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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

  const transactions = activeTab === 'deposits' ? deposits : withdrawals;
  const isDeposit = activeTab === 'deposits';

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <button
            onClick={() => navigate('/shares')}
            className="text-[#13EC5B] hover:underline mb-2 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Rudi kwenye Hisa</span>
          </button>
          <h1 className="text-xl font-bold mb-1">Miamala</h1>
          <p className="text-sm text-gray-400">{accountName}</p>
          {accountNumber && (
            <p className="text-xs text-gray-500">Akaunti: {accountNumber}</p>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('deposits')}
            className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'deposits'
                ? 'border-[#13EC5B] text-[#13EC5B]'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            <span className="material-symbols-outlined text-base">arrow_downward</span>
            <span>Iliyoingia ({deposits.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'withdrawals'
                ? 'border-[#13EC5B] text-[#13EC5B]'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            <span className="material-symbols-outlined text-base">arrow_upward</span>
            <span>Iliyotoka ({withdrawals.length})</span>
          </button>
        </div>

        {/* Transactions List */}
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <span className={`material-symbols-outlined text-6xl text-slate-500 mb-4 ${
              isDeposit ? 'rotate-180' : ''
            }`}>
              {isDeposit ? 'arrow_upward' : 'arrow_downward'}
            </span>
            <p className="text-slate-400">
              {isDeposit ? 'Hakuna miamala iliyoingia' : 'Hakuna miamala iliyotoka'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="bg-gray-800 rounded-xl p-6 border border-gray-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-3 rounded-lg ${
                      isDeposit ? 'bg-green-500/10' : 'bg-red-500/10'
                    }`}>
                      <span className={`material-symbols-outlined ${
                        isDeposit ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {isDeposit ? 'arrow_downward' : 'arrow_upward'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold mb-1">
                        {isDeposit ? 'Iliyoingia' : 'Iliyotoka'}
                      </div>
                      <div className="text-sm text-gray-400 mb-3">
                        {formatDate(transaction.date)}
                      </div>
                      {transaction.shares && (
                        <div className="text-xs text-gray-500 mb-2">
                          {formatCurrency(transaction.shares)} hisa
                        </div>
                      )}
                      {transaction.reference && (
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                          <span className="material-symbols-outlined text-sm">receipt</span>
                          <span>Ref: {transaction.reference}</span>
                        </div>
                      )}
                      {transaction.notes && (
                        <div className="text-xs text-gray-400 italic">
                          {transaction.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${
                      isDeposit ? 'text-green-400' : 'text-red-400'
                    }`}>
                      TSh {formatCurrency(transaction.amount)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
