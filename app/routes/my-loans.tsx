import type { Route } from "./+types/my-loans";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Loan Application Status - Tanzania Loan Manager" },
    { name: "description", content: "Manage and track your active and past loan applications in Tanzania." },
  ];
}

export default function MyLoans() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [loans, setLoans] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadLoans() {
      try {
        setLoading(true);
        setError("");

        const user = storage.getUser();
        const customerId = user?.user_id;
        if (!customerId) {
          throw new Error("Please login first.");
        }

        const res: any = await api.getLoans(Number(customerId));
        if (cancelled) return;

        const items = Array.isArray(res?.loans) ? res.loans : [];
        setLoans(items);
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message || "Failed to load loans");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLoans();
    return () => {
      cancelled = true;
    };
  }, []);

  const formatDate = (value: any) => {
    if (!value) return "-";
    // backend might send 'YYYY-MM-DD' or full datetime
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString();
  };

  const formatMoney = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "-";
    return `TZS ${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  };

  const statusBadge = (statusRaw: any) => {
    const status = String(statusRaw || "").toLowerCase();
    if (status === "applied" || status === "pending") {
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    }
    if (status === "approved") {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
    }
    if (status === "disbursed") {
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    }
    if (status === "rejected" || status === "declined") {
      return "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400";
    }
    return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  };

  const statusDot = (statusRaw: any) => {
    const status = String(statusRaw || "").toLowerCase();
    if (status === "applied" || status === "pending") return "bg-amber-500";
    if (status === "approved") return "bg-emerald-500";
    if (status === "disbursed") return "bg-blue-500";
    if (status === "rejected" || status === "declined") return "bg-rose-500";
    return "bg-slate-400";
  };

  return (
    <div className="bg-[#f5f7f8] dark:bg-[#101722] text-[#0d131c] dark:text-slate-200 min-h-screen">
      <div className="layout-container flex h-full grow flex-col">
        <Navbar />

        <main className="flex-1 flex flex-col items-center">
          <div className="w-full max-w-[1200px] px-6 py-8 flex flex-col gap-6">
            {/* Page Heading */}
            <div className="flex flex-wrap justify-between items-end gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight">My Loans</h1>
                <p className="text-slate-500 dark:text-slate-400 text-base font-normal">Manage and track your active and past loan applications in Tanzania.</p>
              </div>
              <button className="flex items-center gap-2 bg-[#13EC5B] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-lg shadow-[#13EC5B]/20 hover:bg-[#13EC5B]/90 transition-colors">
                <span className="material-symbols-outlined text-xl">add</span>
                <span>New Loan Application</span>
              </button>
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap gap-4 items-center shadow-sm">
              <div className="flex-1 min-w-[300px]">
                <label className="relative block">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                  <input className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B]" placeholder="Search by Loan ID or Product type..." />
                </label>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                <button className="flex h-10 items-center gap-2 rounded-lg bg-[#13EC5B]/10 text-[#13EC5B] px-4 text-sm font-semibold">
                  All Loans
                </button>
                <button className="flex h-10 items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700">
                  Pending
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                </button>
                <button className="flex h-10 items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700">
                  Approved
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                </button>
                <button className="flex h-10 items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700">
                  Disbursed
                  <span className="material-symbols-outlined text-lg">expand_more</span>
                </button>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Loan ID</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Product Type</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Applied Date</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Disbursed Date</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Amount</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                          Loading loans...
                        </td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-10 text-center text-sm text-red-600">
                          {error}
                        </td>
                      </tr>
                    ) : loans.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                          No loans found.
                        </td>
                      </tr>
                    ) : (
                      loans.map((loan) => {
                        const loanId = loan?.loanid ?? loan?.id ?? loan?.loan_no;
                        const loanNo = loan?.loan_no ?? loanId ?? "-";
                        const productName = loan?.product_name ?? "-";
                        const appliedDate = loan?.date_applied ?? loan?.applied_on ?? loan?.created_at;
                        const disbursedDate = loan?.disbursed_on ?? loan?.disbursed_date ?? loan?.disbursedAt ?? null;
                        const amount = loan?.amount ?? loan?.total_amount ?? 0;
                        const status = loan?.status ?? "-";
                        const statusLower = String(status).toLowerCase();
                        const isActiveOrClosed =
                          statusLower === "active" ||
                          statusLower === "disbursed" ||
                          statusLower === "closed" ||
                          statusLower === "complete" ||
                          statusLower === "completed";

                        return (
                          <tr
                            key={String(loanId ?? loanNo)}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                          >
                            <td className="px-6 py-5 text-sm font-bold text-slate-900 dark:text-white">
                              {loanNo}
                            </td>
                            <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">
                              {productName}
                            </td>
                            <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">
                              {formatDate(appliedDate)}
                            </td>
                            <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">
                              {formatDate(disbursedDate)}
                            </td>
                            <td className="px-6 py-5 text-sm font-bold text-slate-900 dark:text-white">
                              {formatMoney(amount)}
                            </td>
                            <td className="px-6 py-5">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(status)}`}>
                                <span className={`size-1.5 rounded-full mr-2 ${statusDot(status)}`}></span>
                                {String(status).toUpperCase()}
                              </span>
                            </td>
                            <td className="px-6 py-5 text-right">
                              <Link
                                to={
                                  isActiveOrClosed
                                    ? `/active-loan/${encodeURIComponent(String(loanId ?? loanNo))}`
                                    : `/loan-detail/${encodeURIComponent(String(loanId ?? loanNo))}`
                                }
                                className="text-[#13EC5B] font-bold text-sm hover:underline flex items-center gap-1 justify-end ml-auto"
                              >
                                <span className="material-symbols-outlined text-lg">visibility</span>
                                {isActiveOrClosed ? "View Repayments" : "View Details"}
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing {loans.length} result{loans.length === 1 ? "" : "s"}
                </p>
                <div className="flex gap-2">
                  <button className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800">Previous</button>
                  <button className="px-3 py-1 rounded bg-[#13EC5B] text-white text-xs font-bold">1</button>
                  <button className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800">2</button>
                  <button className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800">Next</button>
                </div>
              </div>
            </div>

            {/* Footer Info */}
            <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex items-start gap-4">
                <div className="bg-[#13EC5B]/10 p-3 rounded-lg text-[#13EC5B]">
                  <span className="material-symbols-outlined">support_agent</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm">Need help?</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Contact our Tanzanian support team 24/7 for any loan-related queries.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-600">
                  <span className="material-symbols-outlined">security</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm">Secure Management</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Your data is encrypted and managed according to local financial regulations.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-amber-500/10 p-3 rounded-lg text-amber-600">
                  <span className="material-symbols-outlined">history</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm">Credit Score</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Timely payments on your active loans will improve your borrowing limit.</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
