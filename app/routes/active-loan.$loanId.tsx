import { Link, useParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ActiveLoan() {
  const { loanId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [loan, setLoan] = useState<any>(null);

  const formatMoney = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "-";
    return `TZS ${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  };

  const formatDate = (value: any) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString();
  };

  const statusLower = String(loan?.status ?? "").toLowerCase();
  const isClosed = statusLower === "closed" || statusLower === "complete" || statusLower === "completed";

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

        if (!found) throw new Error("Loan not found");

        const s = String(found?.status ?? "").toLowerCase();
        const allowed = s === "active" || s === "disbursed" || s === "closed" || s === "complete" || s === "completed";
        if (!allowed) throw new Error("This page is only for active/closed loans.");

        if (cancelled) return;
        setLoan(found);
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

  const repayments = useMemo(() => {
    const arr = Array.isArray(loan?.repayments) ? loan.repayments : [];
    // newest first
    return [...arr].sort((a: any, b: any) => String(b?.date ?? "").localeCompare(String(a?.date ?? "")));
  }, [loan]);

  const totalAmount = Number(loan?.total_amount ?? loan?.amount_total ?? 0);
  const totalRepaid = Number(loan?.total_repaid ?? 0);
  const totalDue = Number(loan?.total_due ?? Math.max(0, totalAmount - totalRepaid));
  const paidPct = totalAmount > 0 ? Math.min(100, Math.max(0, (totalRepaid / totalAmount) * 100)) : 0;

  const nextDueDate = loan?.next_schedule?.due_date ?? null;
  const nextDueAmount = loan?.next_schedule?.amount ?? null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] flex items-center justify-center">
        <div className="text-slate-500 dark:text-slate-400 text-sm">Loading active loan...</div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-lg w-full text-center">
          <div className="text-red-600 dark:text-red-400 font-bold">{error || "Loan not found"}</div>
          <div className="mt-4 flex justify-center gap-4">
            <Link to="/my-loans" className="text-[#13EC5B] font-bold hover:underline">
              ← Back to My Loans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f7f8] dark:bg-[#101722] min-h-screen text-[#0d131c] dark:text-slate-200">
      <div className="layout-container flex h-full grow flex-col">
        <Navbar />

        <main className="flex-1 px-4 md:px-10 lg:px-40 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <aside className="lg:col-span-1">
              <div className="flex flex-col gap-6 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm h-fit">
                <div className="flex flex-col">
                  <h1 className="text-[#0d131c] dark:text-white text-lg font-bold leading-normal">{loan?.loan_no ? `Loan ${loan.loan_no}` : `Loan #${loan?.loanid ?? loan?.id}`}</h1>
                  <p className="text-[#13EC5B] text-sm font-semibold leading-normal uppercase tracking-wider">
                    {isClosed ? "Closed" : "Active"} - {String(loan?.status ?? "").toUpperCase()}
                  </p>
                  <p className="text-[#496c9c] dark:text-slate-400 text-xs mt-1">{loan?.product_name ?? "-"}</p>
                </div>

                <div className="flex flex-col gap-1">
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#">
                    <span className="material-symbols-outlined text-[#0d131c] dark:text-slate-300">dashboard</span>
                    <p className="text-[#0d131c] dark:text-slate-300 text-sm font-medium">Overview</p>
                  </a>
                  <Link 
                    to={`/loan-detail/${encodeURIComponent(String(loan?.loanid ?? loan?.id ?? loan?.loan_no))}`}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-[#13EC5B] hover:text-[#13EC5B]/80 transition-colors"
                  >
                    <span>View application details</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </Link>
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#13EC5B]/10 text-[#13EC5B]" href="#">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
                    <p className="text-sm font-bold">Repayments</p>
                  </a>
                  <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#">
                    <span className="material-symbols-outlined text-[#0d131c] dark:text-slate-300">receipt_long</span>
                    <p className="text-[#0d131c] dark:text-slate-300 text-sm font-medium">Statements</p>
                  </a>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button className="flex w-full items-center justify-center gap-2 rounded-lg h-11 px-4 bg-[#13EC5B] text-white text-sm font-bold shadow-lg shadow-[#13EC5B]/20 hover:bg-[#13EC5B]/90 transition-all">
                    <span className="material-symbols-outlined text-lg">download</span>
                    <span className="truncate">Download Statement</span>
                  </button>
                </div>
              </div>
            </aside>

            <div className="lg:col-span-3 flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4 p-4 bg-white dark:bg-[#101722] rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex flex-col gap-1">
                  <p className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight">
                    {isClosed ? "Closed Loan Summary" : "Active Loan & Repayments"}
                  </p>
                  <p className="text-[#496c9c] dark:text-slate-400 text-xs md:text-sm font-normal">
                    Track your repayments and balances in TZS.
                  </p>
                </div>
                {!isClosed && (
                  <button className="flex items-center gap-2 min-w-[160px] cursor-pointer justify-center rounded-lg h-12 px-6 bg-[#13EC5B] text-white text-sm font-bold transition-transform active:scale-95 shadow-lg shadow-[#13EC5B]/20">
                    <span className="material-symbols-outlined text-lg">add_card</span>
                    <span className="truncate">Make Repayment</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 shadow-sm">
                  <p className="text-[#496c9c] dark:text-slate-400 text-sm font-medium">Total Loan Amount</p>
                  <p className="text-[#0d131c] dark:text-white tracking-tight text-2xl font-extrabold">{formatMoney(totalAmount)}</p>
                  <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-sm text-green-500">check_circle</span>
                    {loan?.date_applied ? `Applied ${formatDate(loan.date_applied)}` : "Approved"}
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 shadow-sm border-l-4 border-l-[#13EC5B]">
                  <p className="text-[#496c9c] dark:text-slate-400 text-sm font-medium">Remaining Balance</p>
                  <p className="text-[#13EC5B] tracking-tight text-2xl font-extrabold">{formatMoney(totalDue)}</p>
                  <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-sm">payments</span>
                    {repayments.length} repayment{repayments.length === 1 ? "" : "s"}
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 shadow-sm">
                  <p className="text-[#496c9c] dark:text-slate-400 text-sm font-medium">Next Payment Due</p>
                  <p className="text-[#0d131c] dark:text-white tracking-tight text-2xl font-extrabold">{formatDate(nextDueDate)}</p>
                  <div className="text-xs text-orange-500 dark:text-orange-400 font-semibold flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-sm">event</span>
                    {nextDueAmount != null ? `${formatMoney(nextDueAmount)}` : "No upcoming payment"}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 p-6 bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#13EC5B]">donut_large</span>
                    <p className="text-[#0d131c] dark:text-white text-base font-bold">Repayment Progress</p>
                  </div>
                  <p className="text-[#13EC5B] text-lg font-black">{paidPct.toFixed(0)}%</p>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3">
                  <div className="bg-[#13EC5B] h-3 rounded-full transition-all duration-700" style={{ width: `${paidPct}%` }} />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-[#496c9c] dark:text-slate-400 text-xs font-medium">
                    {formatMoney(totalRepaid)} paid of {formatMoney(totalAmount)}
                  </p>
                  <p className="text-[#496c9c] dark:text-slate-400 text-xs font-medium">Principal &amp; Interest included</p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-bold text-lg text-[#0d131c] dark:text-white">Repayments</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="px-6 py-4 text-xs font-bold text-[#496c9c] dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Payment Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#496c9c] dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Principal (TZS)</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#496c9c] dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Interest (TZS)</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#496c9c] dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Total Amount</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#496c9c] dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {repayments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                            No repayments yet.
                          </td>
                        </tr>
                      ) : (
                        repayments.map((r: any) => {
                          const principal = Number(r?.principal ?? 0);
                          const interest = Number(r?.interest ?? 0);
                          const total = Number(r?.amount ?? principal + interest);
                          return (
                            <tr key={String(r?.id ?? `${r?.date}-${total}`)} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                              <td className="px-6 py-4 text-sm font-medium text-[#0d131c] dark:text-slate-200">{formatDate(r?.date)}</td>
                              <td className="px-6 py-4 text-sm text-[#0d131c] dark:text-slate-400">{formatMoney(principal).replace("TZS ", "")}</td>
                              <td className="px-6 py-4 text-sm text-[#0d131c] dark:text-slate-400">{formatMoney(interest).replace("TZS ", "")}</td>
                              <td className="px-6 py-4 text-sm font-bold text-[#0d131c] dark:text-slate-200">{formatMoney(total).replace("TZS ", "")}</td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                  <span className="material-symbols-outlined text-xs">check_circle</span> Paid
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex justify-center">
                  <button className="text-xs font-bold text-[#496c9c] dark:text-slate-400 hover:text-[#13EC5B] transition-colors">
                    View All
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link to={`/loan-detail/${encodeURIComponent(String(loan?.loanid ?? loan?.id ?? loan?.loan_no))}`} className="text-[#13EC5B] font-bold hover:underline">
                  View application details →
                </Link>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

