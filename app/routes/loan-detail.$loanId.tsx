import { Link, useParams } from 'react-router';
import { useState, useEffect } from 'react';
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function LoanDetail() {
  const { loanId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [loan, setLoan] = useState<any>(null);
  
  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [filetypes, setFiletypes] = useState<any[]>([]);
  const [selectedFiletypeId, setSelectedFiletypeId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const [documents, setDocuments] = useState<any[]>([]);

  const formatDate = (value: any) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString();
  };

  const formatMoney = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "-";
    return `TZS ${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  };

  const formatRate2 = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "-";
    return `${n.toFixed(2)}%`;
  };

  const normalizeStatusColor = (statusRaw: any) => {
    const status = String(statusRaw || "").toLowerCase();
    if (status === "applied" || status === "pending") return "amber";
    if (status === "approved") return "emerald";
    if (status === "disbursed") return "blue";
    if (status === "rejected" || status === "declined") return "rose";
    return "slate";
  };

  const getLoanId = () => {
    if (!loan) return null;
    return loan.loanid ?? loan.id ?? loan.loan_no ?? null;
  };

  const loadDocuments = async () => {
    try {
      const user = storage.getUser();
      const customerId = user?.user_id;
      const loanIdNum = getLoanId();
      
      if (!customerId || !loanIdNum) return;

      const res: any = await api.getLoanDocuments(Number(customerId), Number(loanIdNum));
      if (res.status === 200 && res.documents) {
        setDocuments(Array.isArray(res.documents) ? res.documents : []);
      }
    } catch (e) {
      console.error('Failed to load documents:', e);
      setDocuments([]);
    }
  };

  const loadFiletypes = async () => {
    try {
      const res: any = await api.getFiletypes();
      if (res.status === 200 && res.filetypes) {
        const filetypesList = Array.isArray(res.filetypes) ? res.filetypes : [];
        setFiletypes(filetypesList);
        if (filetypesList.length > 0 && !selectedFiletypeId) {
          setSelectedFiletypeId(filetypesList[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load filetypes:', e);
      setFiletypes([]);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const user = storage.getUser();
        const customerId = user?.user_id;
        if (!customerId) throw new Error("Please login first.");

        const res: any = await api.getLoans(Number(customerId));
        const list = Array.isArray(res?.loans) ? res.loans : [];

        const rawParam = decodeURIComponent(String(loanId ?? "")).trim();
        const found =
          list.find((l: any) => String(l?.loanid) === rawParam) ||
          list.find((l: any) => String(l?.id) === rawParam) ||
          list.find((l: any) => String(l?.loan_no) === rawParam);

        if (!found) {
          throw new Error("Loan not found");
        }

        if (cancelled) return;
        setLoan(found);
        
        // Load documents after loan is loaded
        await loadDocuments();
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message || "Failed to load loan");
        setLoan(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [loanId]);

  const openUploadModal = async () => {
    setUploadModalOpen(true);
    setUploadError("");
    setSelectedFile(null);
    await loadFiletypes();
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setUploadError("");
    setSelectedFile(null);
    setSelectedFiletypeId(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Only allow PDF files
      if (file.type !== 'application/pdf') {
        setUploadError('Tafadhali chagua faili la PDF peke yake');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setUploadError("");
    }
  };

  const handleUpload = async () => {
    if (!selectedFiletypeId) {
      setUploadError('Tafadhali chagua aina ya nyaraka');
      return;
    }
    if (!selectedFile) {
      setUploadError('Tafadhali chagua faili kwanza');
      return;
    }

    const user = storage.getUser();
    const customerId = user?.user_id;
    const loanIdNum = getLoanId();

    if (!customerId || !loanIdNum) {
      setUploadError('Tafadhali ingia tena');
      return;
    }

    setUploading(true);
    setUploadError("");

    try {
      const response: any = await api.uploadLoanDocument(
        Number(customerId),
        Number(loanIdNum),
        selectedFiletypeId,
        selectedFile
      );

      if (response.status === 200 || response.status === '200') {
        // Success - reload documents and close modal
        await loadDocuments();
        closeUploadModal();
      } else {
        throw new Error(response.message || 'Imeshindwa kupakia nyaraka');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Imeshindwa kupakia nyaraka');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] flex items-center justify-center">
        <div className="text-slate-500 dark:text-slate-400 text-sm">Loading loan...</div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-lg w-full text-center">
          <div className="text-red-600 font-bold">{error || "Loan not found"}</div>
          <div className="mt-4">
            <Link to="/my-loans" className="text-[#13EC5B] font-bold hover:underline">
              ← Back to My Loans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const view = {
    id: loan?.loan_no ?? loan?.loanid ?? loan?.id ?? "-",
    productType: loan?.product_name ?? "-",
    appliedDate: formatDate(loan?.date_applied ?? loan?.applied_on ?? loan?.created_at),
    disbursedDate: formatDate(loan?.disbursed_on ?? null),
    firstRepaymentDate: formatDate(loan?.first_repayment_date ?? null),
    lastRepaymentDate: formatDate(loan?.last_repayment_date ?? null),
    amount: formatMoney(loan?.amount ?? 0),
    totalAmount: formatMoney(loan?.total_amount ?? loan?.amount_total ?? null),
    status: String(loan?.status ?? "-").toUpperCase(),
    statusColor: normalizeStatusColor(loan?.status),
    interestRate: formatRate2(loan?.interest),
    tenure: loan?.period ? `${loan.period} months` : "-",
    purpose: loan?.sector ?? "-",
    documents: documents,
  };
  const statusLower = String(loan?.status ?? "").toLowerCase();
  const isActiveLoan = statusLower === "disbursed" || statusLower === "active";
  const isClosedLoan = statusLower === "closed" || statusLower === "complete" || statusLower === "completed";

  return (
    <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722]">
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center">
        <div className="w-full max-w-[1200px] px-6 py-8 flex flex-col gap-6">
          {/* Breadcrumb & Actions */}
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Link to="/my-loans" className="text-slate-500 dark:text-slate-400 hover:text-[#13EC5B]">My Loans</Link>
              <span className="text-slate-400">/</span>
              <span className="text-[#0d131c] dark:text-white font-bold">{view.id}</span>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg px-4 py-2 font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <span className="material-symbols-outlined text-xl">print</span>
                <span>Print</span>
              </button>
              <button 
                onClick={openUploadModal}
                className="flex items-center gap-2 bg-[#13EC5B] text-white rounded-lg px-5 py-2 font-bold text-sm shadow-lg shadow-[#13EC5B]/20 hover:bg-[#11d052] transition-colors"
              >
                <span className="material-symbols-outlined text-xl">upload</span>
                <span>Upload Document</span>
              </button>
              {(isActiveLoan || isClosedLoan) && (
                <Link
                  to={`/active-loan/${encodeURIComponent(String(loan?.loanid ?? loan?.id ?? loan?.loan_no ?? ""))}`}
                  className="flex items-center gap-2 bg-[#13EC5B]/10 text-[#13EC5B] rounded-lg px-4 py-2 font-bold text-sm hover:bg-[#13EC5B] hover:text-white transition-all"
                >
                  <span className="material-symbols-outlined text-xl">payments</span>
                  <span>{isClosedLoan ? "View Summary" : "View Repayments"}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Status Banner */}
          <div className={`bg-${view.statusColor}-50 dark:bg-${view.statusColor}-900/20 border border-${view.statusColor}-200 dark:border-${view.statusColor}-800 rounded-xl p-6 flex items-center justify-between`}>
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-full bg-${view.statusColor}-100 dark:bg-${view.statusColor}-900/40`}>
                <span className={`material-symbols-outlined text-3xl text-${view.statusColor}-600 dark:text-${view.statusColor}-400`}>
                  {view.status === 'APPLIED' || view.status === 'PENDING' ? 'hourglass_empty' : view.status === 'APPROVED' ? 'check_circle' : view.status === 'DISBURSED' ? 'payments' : 'cancel'}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-[#0d131c] dark:text-white">{view.status}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {(view.status === 'APPLIED' || view.status === 'PENDING') && 'Your loan application is under review. We will notify you within 2-3 business days.'}
                  {view.status === 'APPROVED' && 'Congratulations! Your loan has been approved. Please upload the required documents to proceed.'}
                  {view.status === 'DISBURSED' && 'Your loan has been successfully disbursed to your account.'}
                  {(view.status === 'REJECTED' || view.status === 'DECLINED') && 'Unfortunately, your loan application was not approved. You can reapply after 30 days.'}
                </p>
              </div>
            </div>
            {view.status === 'APPROVED' && (
              <button 
                onClick={openUploadModal}
                className="flex items-center gap-2 bg-[#13EC5B] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-lg shadow-[#13EC5B]/20 hover:bg-[#11d052] transition-colors"
              >
                <span className="material-symbols-outlined text-xl">upload</span>
                <span>Upload Documents</span>
              </button>
            )}
          </div>

          {/* Loan Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-[#13EC5B]">payments</span>
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Loan Amount</span>
              </div>
              <p className="text-2xl font-black text-[#0d131c] dark:text-white">{view.amount}</p>
            </div>
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-[#13EC5B]">percent</span>
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Interest Rate</span>
              </div>
              <p className="text-2xl font-black text-[#0d131c] dark:text-white">{view.interestRate}</p>
            </div>
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-[#13EC5B]">event</span>
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Tenure</span>
              </div>
              <p className="text-2xl font-black text-[#0d131c] dark:text-white">{view.tenure}</p>
            </div>
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <span className="material-symbols-outlined text-[#13EC5B]">account_balance_wallet</span>
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Total (With Interest)</span>
              </div>
              <p className="text-2xl font-black text-[#0d131c] dark:text-white">{view.totalAmount}</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Application Details */}
            <div className="lg:col-span-2 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-black text-[#0d131c] dark:text-white mb-4">Application Details</h3>
              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Loan ID</span>
                  <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.id}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Product Type</span>
                  <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.productType}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Applied Date</span>
                  <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.appliedDate}</span>
                </div>
                {isActiveLoan && (
                  <>
                    <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Disbursed Date</span>
                      <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.disbursedDate}</span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">First Repayment Date</span>
                      <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.firstRepaymentDate}</span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Last Repayment Date</span>
                      <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.lastRepaymentDate}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Loan Purpose</span>
                  <span className="text-sm font-bold text-[#0d131c] dark:text-white">{view.purpose}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Status</span>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-${view.statusColor}-100 text-${view.statusColor}-700 dark:bg-${view.statusColor}-900/30 dark:text-${view.statusColor}-400`}>
                    <span className={`size-1.5 rounded-full bg-${view.statusColor}-500 mr-2`}></span>
                    {view.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Documents Sidebar */}
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-black text-[#0d131c] dark:text-white mb-4">Documents</h3>
              <div className="space-y-3">
                {view.documents.length === 0 ? (
                  <div className="text-sm text-slate-500 dark:text-slate-400">Hakuna nyaraka.</div>
                ) : view.documents.map((doc: any) => (
                  <div key={doc.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <div className="p-2 rounded-lg bg-[#13EC5B]/10 text-[#13EC5B]">
                      <span className="material-symbols-outlined text-xl">description</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-[#0d131c] dark:text-white">{doc.file_type || 'Nyaraka'}</p>
                      <p className="text-xs mt-1 text-slate-500 dark:text-slate-400">
                        {doc.created_at ? formatDate(doc.created_at) : '-'}
                      </p>
                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#13EC5B] hover:underline mt-1 inline-block"
                        >
                          Fungua →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {view.status === 'APPROVED' && (
                <button 
                  onClick={openUploadModal}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-[#13EC5B]/10 text-[#13EC5B] rounded-lg px-4 py-3 font-bold text-sm hover:bg-[#13EC5B] hover:text-white transition-all"
                >
                  <span className="material-symbols-outlined text-xl">add</span>
                  <span>Upload More Documents</span>
                </button>
              )}

              <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
                  <div>
                    <h4 className="text-sm font-bold text-[#0d131c] dark:text-white mb-1">Need Help?</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Contact our support team for assistance with your loan application.</p>
                    <button className="text-xs font-bold text-[#13EC5B] mt-2 hover:underline">Contact Support</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {view.status === 'REJECTED' && (
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-[#0d131c] dark:text-white">Application Rejected</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">You can reapply for a loan after 30 days. Improve your credit score for better approval chances.</p>
              </div>
              <button className="flex items-center gap-2 bg-[#13EC5B] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-lg shadow-[#13EC5B]/20 hover:bg-[#11d052] transition-colors">
                <span className="material-symbols-outlined text-xl">refresh</span>
                <span>Reapply</span>
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Upload Document Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#101722] rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#0d131c] dark:text-white">Upload Document</h3>
              <button
                onClick={closeUploadModal}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                disabled={uploading}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {uploadError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{uploadError}</p>
              </div>
            )}

            <div className="space-y-4">
              {/* File Type Selection */}
              <div>
                <label className="block text-sm font-medium mb-2 text-[#0d131c] dark:text-white">
                  Aina ya Nyaraka
                </label>
                <select
                  value={selectedFiletypeId || ''}
                  onChange={(e) => setSelectedFiletypeId(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-gray-800 dark:bg-slate-800 border border-gray-700 dark:border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-transparent"
                  disabled={uploading}
                >
                  <option value="">Chagua aina ya nyaraka...</option>
                  {filetypes.map((ft) => (
                    <option key={ft.id} value={ft.id}>
                      {ft.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* File Input */}
              <div>
                <label className="block text-sm font-medium mb-2 text-[#0d131c] dark:text-white">
                  Chagua Faili (PDF peke yake)
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <span className="material-symbols-outlined text-4xl text-slate-400 mb-2">upload_file</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      {selectedFile ? selectedFile.name : 'Bofya hapa au buruta faili'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-500">
                      PDF peke yake
                    </span>
                  </label>
                </div>
                {selectedFile && (
                  <div className="mt-2 p-2 bg-green-500/10 border border-green-500/20 rounded text-sm text-green-400">
                    ✓ {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={closeUploadModal}
                  disabled={uploading}
                  className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ghairi
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading || !selectedFiletypeId || !selectedFile}
                  className="flex-1 px-4 py-3 bg-[#13EC5B] text-white rounded-lg font-bold text-sm hover:bg-[#11d052] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Inaendelea...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-xl">upload</span>
                      <span>Pakia</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
