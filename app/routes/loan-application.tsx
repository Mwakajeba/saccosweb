import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { api, storage } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function LoanApplication() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    productId: '',
    amount: '',
    duration: 6,
    interestRate: '',
    interestCycle: 'monthly',
    loanPurpose: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (formData.productId) {
      const product = products.find(p => p.id.toString() === formData.productId);
      if (product) {
        setSelectedProduct(product);
        // Set default interest rate (1 decimal place)
        const defaultInterest = product.default_interest_rate ?? product.min_interest_rate ?? 0;
        const interestToUse = parseFloat(defaultInterest) || 0;
        setFormData(prev => ({
          ...prev,
          interestRate: interestToUse.toFixed(1),
          amount: product.min_amount?.toString() || '0',
          duration: parseInt(product.min_period) || 6,
        }));
      }
    } else {
      setSelectedProduct(null);
    }
  }, [formData.productId, products]);

  async function loadProducts() {
    try {
      setLoading(true);
      setError('');
      const response: any = await api.getLoanProducts();
      if (response.status === 200 && response.products) {
        setProducts(response.products);
      } else {
        throw new Error(response.message || 'Failed to load loan products');
      }
    } catch (err: any) {
      setError(err.message || 'Imeshindwa kupata bidhaa za mkopo');
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(amount: number): string {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function toDouble(value: any): number {
    if (value == null) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') return parseFloat(value) || 0;
    return 0;
  }

  function toInt(value: any): number {
    if (value == null) return 0;
    if (typeof value === 'number') return Math.floor(value);
    if (typeof value === 'string') return parseInt(value) || 0;
    return 0;
  }

  function handleDecrementDuration() {
    if (selectedProduct) {
      const minPeriod = toInt(selectedProduct.min_period ?? 1);
      if (formData.duration > minPeriod) {
        setFormData(prev => ({ ...prev, duration: prev.duration - 1 }));
      }
    }
  }

  function handleIncrementDuration() {
    if (selectedProduct) {
      const maxPeriod = toInt(selectedProduct.max_period ?? 36);
      if (formData.duration < maxPeriod) {
        setFormData(prev => ({ ...prev, duration: prev.duration + 1 }));
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.productId) {
      setError('Tafadhali chagua bidhaa ya mkopo');
      return;
    }

    // Check if product allows app applications
    if (selectedProduct) {
      const allowedInAppValue = selectedProduct.allowed_in_app;
      let allowedInApp = false;
      if (typeof allowedInAppValue === 'boolean') {
        allowedInApp = allowedInAppValue;
      } else if (typeof allowedInAppValue === 'number') {
        allowedInApp = allowedInAppValue === 1;
      } else if (typeof allowedInAppValue === 'string') {
        const v = allowedInAppValue.trim().toLowerCase();
        allowedInApp = v === '1' || v === 'true' || v === 'yes';
      }

      if (!allowedInApp) {
        setError('Dirisha la maombi kwenye hii bidhaa limefungwa');
        return;
      }
    }

    if (!formData.loanPurpose) {
      setError('Tafadhali chagua kusudi la mkopo');
      return;
    }

    const amount = parseFloat(formData.amount) || 0;
    if (amount <= 0) {
      setError('Tafadhali weka kiasi cha mkopo');
      return;
    }

    const interestRate = parseFloat(formData.interestRate) || 0;
    if (interestRate <= 0) {
      setError('Tafadhali weka kiwango cha riba');
      return;
    }

    // Validate against product limits
    if (selectedProduct) {
      const minAmount = toDouble(selectedProduct.min_amount);
      const maxAmount = toDouble(selectedProduct.max_amount);
      const minInterest = toDouble(selectedProduct.min_interest_rate);
      const maxInterest = toDouble(selectedProduct.max_interest_rate);
      const minPeriod = toInt(selectedProduct.min_period);
      const maxPeriod = toInt(selectedProduct.max_period);

      if (amount < minAmount || amount > maxAmount) {
        setError(`Kiasi lazima kiwe kati ya ${formatCurrency(minAmount)} na ${formatCurrency(maxAmount)}`);
        return;
      }

      if (interestRate < minInterest || interestRate > maxInterest) {
        setError(`Kiwango cha riba lazima kiwe kati ya ${minInterest.toFixed(1)}% na ${maxInterest.toFixed(1)}%`);
        return;
      }

      if (formData.duration < minPeriod || formData.duration > maxPeriod) {
        setError(`Muda lazima uwe kati ya ${minPeriod} na ${maxPeriod} miezi`);
        return;
      }
    }

    const user = storage.getUser();
    const customerId = user?.user_id;
    const groupId = user?.group_id;

    if (!customerId) {
      setError('Tafadhali ingia tena');
      return;
    }

    setSubmitting(true);

    try {
      const applicationData = {
        product_id: parseInt(formData.productId),
        period: formData.duration,
        interest: interestRate,
        amount: amount,
        date_applied: new Date().toISOString().split('T')[0],
        customer_id: parseInt(customerId),
        group_id: groupId ? parseInt(groupId) : undefined,
        sector: formData.loanPurpose,
        interest_cycle: formData.interestCycle,
      };

      const response: any = await api.submitLoanApplication(applicationData);

      if (response.status === 200) {
        // Success - navigate back or show success message
        navigate('/my-loans', { state: { success: 'Ombi la mkopo limewasilishwa kwa mafanikio' } });
      } else {
        throw new Error(response.message || 'Imeshindwa kuwasilisha ombi la mkopo');
      }
    } catch (err: any) {
      setError(err.message || 'Imeshindwa kuwasilisha ombi la mkopo');
    } finally {
      setSubmitting(false);
    }
  }

  // Calculate summary
  const amount = parseFloat(formData.amount) || 0;
  const interestRate = parseFloat(formData.interestRate) || 0;
  const interest = (amount * interestRate * formData.duration) / 100;
  const total = amount + interest;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-xl font-bold mb-6">Omba Mkopo</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Chagua Bidhaa</label>
            <p className="text-xs text-gray-400 mb-3">Chagua aina ya mkopo unaohitaji.</p>
            {loading ? (
              <div className="p-4 bg-gray-800 rounded-lg text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              </div>
            ) : (
              <select
                value={formData.productId}
                onChange={(e) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
                required
              >
                <option value="">Chagua bidhaa...</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Amount Section */}
          <div>
            <label className="block text-sm font-medium mb-2">Kiasi unachohitaji</label>
            <p className="text-xs text-gray-400 mb-3">Weka kiasi unachotaka kukopa hapa chini.</p>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">TZS</div>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full pl-20 pr-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
                placeholder="0"
                required
              />
            </div>
            {selectedProduct && (
              <div className="mt-3 flex justify-between text-xs">
                <span className="text-gray-400">
                  Kiwango cha chini: {formatCurrency(toDouble(selectedProduct.min_amount))}
                </span>
                <span className="text-[#13EC5B]">
                  Kiwango cha juu: {formatCurrency(toDouble(selectedProduct.max_amount))}
                </span>
              </div>
            )}
          </div>

          {/* Duration Section */}
          <div>
            <label className="block text-sm font-medium mb-2">Muda wa Kurejesha</label>
            <div className="flex items-center gap-4 bg-gray-800 rounded-lg p-2">
              <button
                type="button"
                onClick={handleDecrementDuration}
                disabled={selectedProduct && formData.duration <= toInt(selectedProduct.min_period ?? 1)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#13EC5B]/10 text-[#13EC5B] hover:bg-[#13EC5B]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <div className="flex-1 text-center font-bold">
                {formData.duration} {formData.duration === 1 ? 'Mwezi' : 'Miezi'}
              </div>
              <button
                type="button"
                onClick={handleIncrementDuration}
                disabled={selectedProduct && formData.duration >= toInt(selectedProduct.max_period ?? 36)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#13EC5B]/10 text-[#13EC5B] hover:bg-[#13EC5B]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>

          {/* Interest Rate Section */}
          <div>
            <label className="block text-sm font-medium mb-2">Kiwango cha Riba (%)</label>
            <p className="text-xs text-gray-400 mb-3">Weka kiwango cha riba kwa asilimia.</p>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">%</div>
              <input
                type="number"
                step="0.1"
                value={formData.interestRate}
                onChange={(e) => setFormData(prev => ({ ...prev, interestRate: e.target.value }))}
                className="w-full pl-12 pr-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
                placeholder="0"
                required
              />
            </div>
            {selectedProduct && (
              <div className="mt-3 flex justify-between text-xs">
                <span className="text-gray-400">
                  Kiwango cha chini: {toDouble(selectedProduct.min_interest_rate).toFixed(1)}%
                </span>
                <span className="text-[#13EC5B]">
                  Kiwango cha juu: {toDouble(selectedProduct.max_interest_rate).toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          {/* Interest Cycle Section */}
          <div>
            <label className="block text-sm font-medium mb-2">Mzunguko wa Riba</label>
            <select
              value={formData.interestCycle}
              onChange={(e) => setFormData(prev => ({ ...prev, interestCycle: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
              required
            >
              <option value="daily">Kila siku</option>
              <option value="weekly">Kila wiki</option>
              <option value="monthly">Kila mwezi</option>
              <option value="quarterly">Kila robo mwaka</option>
              <option value="semi_annually">Kila nusu mwaka</option>
              <option value="annually">Kila mwaka</option>
            </select>
          </div>

          {/* Loan Purpose Section */}
          <div>
            <label className="block text-sm font-medium mb-2">Kusudi la Mkopo</label>
            <select
              value={formData.loanPurpose}
              onChange={(e) => setFormData(prev => ({ ...prev, loanPurpose: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
              required
            >
              <option value="">Chagua sababu...</option>
              <option value="Business">Biashara ndogo</option>
              <option value="Education">Ada ya Shule</option>
              <option value="Health">Matibabu</option>
              <option value="Agriculture">Kilimo</option>
              <option value="Other">Dharura</option>
            </select>
          </div>

          {/* Summary Card */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-5 border border-gray-700">
            <div className="border-b border-gray-700 pb-3 mb-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">MAELEZO YA MAREJESHO</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">Riba ({interestRate.toFixed(1)}%)</span>
                <span className="text-sm font-bold">TZS {formatCurrency(interest)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">Muda wa kurejesha</span>
                <span className="text-sm font-bold">
                  {formData.duration} {formData.duration === 1 ? 'Mwezi' : 'Miezi'}
                </span>
              </div>
              <div className="border-t border-gray-700 pt-4 mt-4">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-gray-400">Jumla ya Marejesho</span>
                  <span className="text-xl font-extrabold text-[#13EC5B]">
                    TZS {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#13EC5B] text-gray-900 font-bold rounded-lg hover:bg-[#13EC5B]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                <span>Inaendelea...</span>
              </>
            ) : (
              <>
                <span>Tuma Ombi</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}
