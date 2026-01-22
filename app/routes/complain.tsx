import { Link } from 'react-router';
import { useState, useEffect, useCallback } from 'react';
import { api, storage } from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Complain() {
  const [complainsLoading, setComplainsLoading] = useState(false);
  const [complainsError, setComplainsError] = useState<string>("");
  const [complains, setComplains] = useState<any[]>([]);

  const [complainModalOpen, setComplainModalOpen] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [newComplainCategoryId, setNewComplainCategoryId] = useState<string>("");
  const [newComplainDescription, setNewComplainDescription] = useState<string>("");
  const [complainSubmitting, setComplainSubmitting] = useState(false);
  const [success, setSuccess] = useState<string>("");

  const getStatusText = (statusRaw: any) => {
    const status = String(statusRaw || "").toLowerCase();
    if (status === "pending") return "Inasubiri";
    if (status === "in_progress") return "Inaendelea";
    if (status === "resolved") return "Imetatuliwa";
    if (status === "closed") return "Imefungwa";
    return status || "-";
  };

  const getStatusBadgeClass = (statusRaw: any) => {
    const status = String(statusRaw || "").toLowerCase();
    if (status === "pending") return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    if (status === "in_progress") return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    if (status === "resolved") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
    if (status === "closed") return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  };

  const formatDateTime = (value: any) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString();
  };

  const loadComplains = useCallback(async () => {
    try {
      setComplainsLoading(true);
      setComplainsError("");
      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) throw new Error("Please login first.");
      const res: any = await api.getCustomerComplains(Number(customerId));
      const items = Array.isArray(res?.complains) ? res.complains : [];
      setComplains(items);
    } catch (e: any) {
      setComplainsError(e?.message || "Failed to load complains");
      setComplains([]);
    } finally {
      setComplainsLoading(false);
    }
  }, []);

  const loadComplainCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      const res: any = await api.getComplainCategories();
      const items = Array.isArray(res?.categories) ? res.categories : [];
      setCategories(items);
    } catch {
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplains();
  }, [loadComplains]);

  const openComplainModal = async () => {
    setComplainModalOpen(true);
    setNewComplainCategoryId("");
    setNewComplainDescription("");
    setComplainsError("");
    setSuccess("");
    if (categories.length === 0) {
      await loadComplainCategories();
    }
  };

  const submitComplain = async () => {
    try {
      setComplainsError("");
      setSuccess("");
      if (!newComplainCategoryId) {
        throw new Error("Tafadhali chagua aina ya malalamiko");
      }
      if (!newComplainDescription.trim()) {
        throw new Error("Tafadhali andika maelezo ya malalamiko");
      }
      const user = storage.getUser();
      const customerId = user?.user_id;
      if (!customerId) throw new Error("Please login first.");

      setComplainSubmitting(true);
      const res: any = await api.submitComplain(
        Number(customerId),
        Number(newComplainCategoryId),
        newComplainDescription.trim()
      );
      if (res?.status !== 200) {
        throw new Error(res?.message || "Failed to submit complain");
      }
      setSuccess(res?.message || "Complain submitted successfully");
      setComplainModalOpen(false);
      await loadComplains();
    } catch (e: any) {
      setComplainsError(e?.message || "Failed to submit complain");
    } finally {
      setComplainSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7f8] dark:bg-[#101722] text-[#0d131c] dark:text-slate-200">
      <div className="flex flex-col min-h-screen">
        <Navbar />

        {/* Main Content */}
        <main className="flex-1 flex justify-center py-8 px-4 sm:px-10 lg:px-40">
          <div className="max-w-[1200px] w-full">
            {/* Page Heading */}
            <div className="flex flex-col gap-1 mb-6">
              <p className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight">Complains</p>
              <p className="text-[#496c9c] text-base font-normal">View your complains, status and responses.</p>
            </div>

            {success && (
              <div className="mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">check_circle</span>
                <span>{success}</span>
              </div>
            )}

            {/* Complains Section */}
            <div className="bg-white dark:bg-[#101722] rounded-xl border border-[#e7ecf4] dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-[#e7ecf4] dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[#0d131c] dark:text-white text-xl font-bold leading-tight flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#13EC5B]">feedback</span>
                    My Complains
                  </h2>
                  <p className="text-sm text-[#496c9c] mt-1">Track your complains, status and responses.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={loadComplains}
                    className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={openComplainModal}
                    className="px-5 py-2 rounded-lg bg-[#13EC5B] text-white text-sm font-bold shadow-lg shadow-[#13EC5B]/20 hover:bg-[#11d052] transition-colors"
                  >
                    + New Complain
                  </button>
                </div>
              </div>

              <div className="p-6">
                {complainsError && (
                  <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">error</span>
                    <span>{complainsError}</span>
                  </div>
                )}

                {complainsLoading ? (
                  <div className="text-sm text-slate-500 dark:text-slate-400">Loading complains...</div>
                ) : complains.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">Hakuna malalamiko</div>
                    <div className="text-slate-400 dark:text-slate-500 text-xs mt-2">
                      Bofya "New Complain" kuwasilisha malalamiko yako
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {complains.map((c: any) => (
                      <details
                        key={String(c?.id)}
                        className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101722] overflow-hidden"
                      >
                        <summary className="cursor-pointer list-none px-4 py-4 flex items-start justify-between gap-4">
                          <div className="flex flex-col gap-1">
                            <div className="text-sm font-bold text-[#0d131c] dark:text-white">
                              {c?.category_name ?? "N/A"}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${getStatusBadgeClass(c?.status)}`}>
                                {getStatusText(c?.status)}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(c?.created_at)}</span>
                            </div>
                          </div>
                          <span className="material-symbols-outlined text-slate-400 group-open:rotate-180 transition-transform">expand_more</span>
                        </summary>
                        <div className="px-4 pb-4 space-y-3">
                          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3">
                            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Maelezo:</div>
                            <div className="text-sm text-[#0d131c] dark:text-slate-200 mt-1">{c?.description ?? "-"}</div>
                          </div>

                          {c?.response ? (
                            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-3">
                              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                <span className="material-symbols-outlined text-[16px] text-emerald-600 dark:text-emerald-400">check_circle</span>
                                Jibu:
                              </div>
                              <div className="text-sm text-emerald-900 dark:text-emerald-200 mt-1">{c?.response}</div>
                              {(c?.responded_by || c?.responded_at) && (
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                  {c?.responded_by ? `Na: ${c.responded_by}` : ""}
                                  {c?.responded_by && c?.responded_at ? " • " : ""}
                                  {c?.responded_at ? formatDateTime(c.responded_at) : ""}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3">
                              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                                <span className="material-symbols-outlined text-[16px] text-amber-600 dark:text-amber-400">schedule</span>
                                Bado haijajibiwa
                              </div>
                            </div>
                          )}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* New Complain Modal */}
        {complainModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => !complainSubmitting && setComplainModalOpen(false)}
            />
            <div className="relative w-full max-w-lg rounded-xl bg-white dark:bg-[#101722] border border-slate-200 dark:border-slate-800 shadow-xl">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="text-[#0d131c] dark:text-white text-lg font-bold">New Complain</div>
                <button
                  type="button"
                  onClick={() => !complainSubmitting && setComplainModalOpen(false)}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="p-6 space-y-4">
                {complainsError && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">error</span>
                    <span>{complainsError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#0d131c] dark:text-slate-300">Category</label>
                  {categoriesLoading ? (
                    <div className="text-sm text-slate-500 dark:text-slate-400">Loading categories...</div>
                  ) : (
                    <select
                      className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] dark:text-white"
                      value={newComplainCategoryId}
                      onChange={(e) => setNewComplainCategoryId(e.target.value)}
                    >
                      <option value="">Chagua aina ya malalamiko...</option>
                      {categories.map((cat: any) => (
                        <option key={String(cat?.id)} value={String(cat?.id)}>
                          {cat?.name ?? ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#0d131c] dark:text-slate-300">Description</label>
                  <textarea
                    className="w-full rounded-lg border border-[#ced9e8] dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#13EC5B] focus:border-[#13EC5B] dark:text-white min-h-[120px]"
                    placeholder="Andika maelezo ya malalamiko yako hapa..."
                    value={newComplainDescription}
                    onChange={(e) => setNewComplainDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={complainSubmitting}
                  onClick={() => setComplainModalOpen(false)}
                  className="px-5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={complainSubmitting}
                  onClick={submitComplain}
                  className="px-6 py-2 rounded-lg bg-[#13EC5B] text-white text-sm font-bold shadow-lg shadow-[#13EC5B]/20 hover:bg-[#11d052] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {complainSubmitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
}
