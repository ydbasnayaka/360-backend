import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  Loader2,
  Mail,
  Phone,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { EnquiryRecord, EnquiryStatus } from '../../types/cms';
import {
  deleteEnquiry,
  downloadEnquiriesExcel,
  updateEnquiry,
} from '../../services/adminApi';

interface AdminEnquiriesTabProps {
  token: string;
  enquiries: EnquiryRecord[];
  onUpdated: (enquiries: EnquiryRecord[]) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  archived: 'Archived',
};

const STATUS_COLORS: Record<EnquiryStatus, string> = {
  new: 'text-[#E51B2A]',
  in_progress: 'text-amber-600',
  resolved: 'text-emerald-700',
  archived: 'text-slate-400',
};

export const AdminEnquiriesTab: React.FC<AdminEnquiriesTabProps> = ({
  token,
  enquiries,
  onUpdated,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('new');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const uniqueServices = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.interestedService).filter(Boolean))),
    [enquiries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && item.interestedService !== serviceFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.corporateEmail.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, statusFilter, serviceFilter]);

  const openDetail = (item: EnquiryRecord) => {
    setSelected(item);
    setStatusDraft(item.status);
    setNoteDraft(item.notes || '');
  };

  const handleSaveDetail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await updateEnquiry(token, selected.id, {
        status: statusDraft,
        notes: noteDraft,
      });
      const nextList = enquiries.map((e) => (e.id === selected.id ? res.enquiry : e));
      onUpdated(nextList);
      setSelected(res.enquiry);
      onNotify(`Enquiry ${res.enquiry.referenceId} updated.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update enquiry', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (item: EnquiryRecord, nextStatus: EnquiryStatus) => {
    try {
      const res = await updateEnquiry(token, item.id, { status: nextStatus });
      const nextList = enquiries.map((e) => (e.id === item.id ? res.enquiry : e));
      onUpdated(nextList);
      if (selected?.id === item.id) {
        setSelected(res.enquiry);
        setStatusDraft(res.enquiry.status);
      }
      onNotify(`Status set to ${STATUS_LABELS[nextStatus]}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  const handleDelete = async (item: EnquiryRecord) => {
    try {
      await deleteEnquiry(token, item.id);
      const nextList = enquiries.filter((e) => e.id !== item.id);
      onUpdated(nextList);
      if (selected?.id === item.id) setSelected(null);
      onNotify(`Deleted enquiry ${item.referenceId}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const blob = await downloadEnquiriesExcel(token, {
        status: statusFilter,
        service: serviceFilter,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `360-management-enquiries-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      onNotify('Excel workbook (.xlsx) downloaded.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Excel export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar + Excel Download */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, company, email, ref..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter enquiries by status"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter enquiries by requirement"
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
          >
            <option value="all">All Requirements</option>
            {uniqueServices.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={handleExportExcel}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {exporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="w-4 h-4" />
          )}
          <span>{exporting ? 'Generating Excel...' : 'Download Excel (.xlsx)'}</span>
        </button>
      </div>

      {/* Main Split View: Enquiries Table + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div
          className={`${
            selected ? 'xl:col-span-7' : 'xl:col-span-12'
          } bg-white rounded-xl border border-slate-200 overflow-hidden`}
        >
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider tabular-nums">
              Showing {filtered.length} of {enquiries.length} Enquiries
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="p-12 text-center space-y-1">
              <p className="text-sm font-semibold text-slate-800">No enquiries match your filter</p>
              <p className="text-xs text-slate-500">
                Submissions from the website&apos;s Enquiry form will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Ref / Date</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Requirement</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/90 ${
                        selected?.id === item.id ? 'bg-red-50/40' : ''
                      }`}
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-mono font-semibold text-slate-800">{item.referenceId}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {new Date(item.submittedAtIso).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{item.fullName}</p>
                        <p className="text-slate-500">{item.companyName}</p>
                        <p className="text-[11px] text-slate-400">{item.corporateEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-[180px] truncate">
                        {item.interestedService}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={item.status}
                          aria-label={`Status for ${item.referenceId}`}
                          onChange={(e) =>
                            handleQuickStatus(item, e.target.value as EnquiryStatus)
                          }
                          className={`px-2 py-1 text-xs font-semibold rounded border border-slate-200 bg-white ${
                            STATUS_COLORS[item.status]
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(item)}
                            className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 font-medium hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete enquiry ${item.referenceId}`}
                            onClick={() => handleDelete(item)}
                            className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Drawer Panel */}
        {selected && (
          <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <p className="font-mono text-xs font-bold text-[#E51B2A]">
                  {selected.referenceId}
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{selected.fullName}</h3>
                <p className="text-xs text-slate-500">{selected.companyName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close enquiry detail"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                <p className="text-slate-400 font-medium">Email</p>
                <a
                  href={`mailto:${selected.corporateEmail}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-800 hover:text-[#E51B2A] break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  {selected.corporateEmail}
                </a>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                <p className="text-slate-400 font-medium">Phone</p>
                <p className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  {selected.phoneNumber || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-600">Requirement</p>
              <p className="text-sm font-medium text-slate-900">{selected.interestedService}</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-600">Client Message</p>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Internal Admin Notes (included in Excel export)
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Add follow-up notes, assigned division, or call outcome..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveDetail}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-[#E51B2A] disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Save Status &amp; Notes</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
