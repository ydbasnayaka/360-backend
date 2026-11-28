import React, { useState } from 'react';
import { Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import type { ClientEntity } from '../../data/clients';
import type { FeedbackEntity } from '../../types/cms';
import {
  createClient,
  createFeedback,
  deleteClient,
  deleteFeedback,
  updateClient,
  updateFeedback,
} from '../../services/adminApi';
import { MediaUploadField } from './MediaUploadField';

interface AdminClientsFeedbacksTabProps {
  token: string;
  clients: ClientEntity[];
  feedbacks: FeedbackEntity[];
  onUpdated: (patch: { clients?: ClientEntity[]; feedbacks?: FeedbackEntity[] }) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export const AdminClientsFeedbacksTab: React.FC<AdminClientsFeedbacksTabProps> = ({
  token,
  clients,
  feedbacks,
  onUpdated,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'clients' | 'feedbacks'>('clients');

  // Client editor state
  const [editingClient, setEditingClient] = useState<ClientEntity | null>(null);
  const [creatingClient, setCreatingClient] = useState(false);
  const [savingClient, setSavingClient] = useState(false);

  // Feedback editor state
  const [editingFeedback, setEditingFeedback] = useState<FeedbackEntity | null>(null);
  const [creatingFeedback, setCreatingFeedback] = useState(false);
  const [savingFeedback, setSavingFeedback] = useState(false);

  const sortedClients = [...clients].sort((a, b) => a.displayOrder - b.displayOrder);
  const sortedFeedbacks = [...feedbacks].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient || !editingClient.name.trim()) {
      onNotify('Client name is required.', 'error');
      return;
    }
    setSavingClient(true);
    try {
      if (creatingClient) {
        const res = await createClient(token, editingClient);
        onUpdated({ clients: res.clients });
        onNotify(`Client "${res.client.name}" added.`);
      } else {
        const res = await updateClient(token, editingClient.id, editingClient);
        onUpdated({ clients: res.clients });
        onNotify(`Client "${res.client.name}" updated.`);
      }
      setEditingClient(null);
      setCreatingClient(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save client', 'error');
    } finally {
      setSavingClient(false);
    }
  };

  const handleDeleteClient = async (client: ClientEntity) => {
    try {
      const res = await deleteClient(token, client.id);
      onUpdated({ clients: res.clients });
      onNotify(`Removed client "${client.name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete client', 'error');
    }
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeedback || !editingFeedback.quote.trim() || !editingFeedback.author.trim()) {
      onNotify('Author and feedback quote are required.', 'error');
      return;
    }
    setSavingFeedback(true);
    try {
      if (creatingFeedback) {
        const res = await createFeedback(token, editingFeedback);
        onUpdated({ feedbacks: res.feedbacks });
        onNotify(`Feedback from "${res.feedback.author}" added.`);
      } else {
        const res = await updateFeedback(token, editingFeedback.id, editingFeedback);
        onUpdated({ feedbacks: res.feedbacks });
        onNotify(`Feedback from "${res.feedback.author}" updated.`);
      }
      setEditingFeedback(null);
      setCreatingFeedback(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save feedback', 'error');
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleDeleteFeedback = async (item: FeedbackEntity) => {
    try {
      const res = await deleteFeedback(token, item.id);
      onUpdated({ feedbacks: res.feedbacks });
      onNotify(`Deleted feedback from "${item.author}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete feedback', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-1.5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'clients'}
            onClick={() => setSubTab('clients')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              subTab === 'clients'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            Clients ({sortedClients.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'feedbacks'}
            onClick={() => setSubTab('feedbacks')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              subTab === 'feedbacks'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            Client Feedbacks ({sortedFeedbacks.length})
          </button>
        </div>

        {subTab === 'clients' ? (
          <button
            type="button"
            onClick={() => {
              setEditingClient({
                id: '',
                slug: '',
                name: '',
                subtitle: '',
                accentColor: '#111111',
                logoUrl: '',
                websiteUrl: '',
                displayOrder: clients.length + 1,
                isActive: true,
              });
              setCreatingClient(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Client
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingFeedback({
                id: '',
                company: '',
                quote: '',
                author: '',
                role: '',
                initials: '',
                avatarUrl: '',
                displayOrder: feedbacks.length + 1,
                isActive: true,
              });
              setCreatingFeedback(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Feedback
          </button>
        )}
      </div>

      {/* CLIENTS MANAGER */}
      {subTab === 'clients' && (
        <div className="space-y-5">
          {editingClient && (
            <form
              onSubmit={handleSaveClient}
              className="bg-white rounded-xl border border-[#E51B2A]/40 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {creatingClient ? 'Add New Client' : `Edit Client: ${editingClient.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingClient(null);
                    setCreatingClient(false);
                  }}
                  aria-label="Cancel client edit"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingClient.name}
                    onChange={(e) =>
                      setEditingClient((p) => (p ? { ...p, name: e.target.value } : null))
                    }
                    placeholder="e.g. LANKA VENTURES"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Subtitle (Wordmark fallback)
                  </label>
                  <input
                    type="text"
                    value={editingClient.subtitle || ''}
                    onChange={(e) =>
                      setEditingClient((p) => (p ? { ...p, subtitle: e.target.value } : null))
                    }
                    placeholder="HOLDINGS"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Website URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={editingClient.websiteUrl || ''}
                    onChange={(e) =>
                      setEditingClient((p) => (p ? { ...p, websiteUrl: e.target.value } : null))
                    }
                    placeholder="https://example.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Wordmark Accent Color
                  </label>
                  <input
                    type="color"
                    value={editingClient.accentColor || '#111111'}
                    onChange={(e) =>
                      setEditingClient((p) => (p ? { ...p, accentColor: e.target.value } : null))
                    }
                    className="w-16 h-9 rounded border border-slate-200 p-0.5 cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingClient.displayOrder}
                    onChange={(e) =>
                      setEditingClient((p) =>
                        p ? { ...p, displayOrder: Number(e.target.value) || 1 } : null
                      )
                    }
                    className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingClient.isActive !== false}
                      onChange={(e) =>
                        setEditingClient((p) => (p ? { ...p, isActive: e.target.checked } : null))
                      }
                      className="w-4 h-4 accent-[#E51B2A]"
                    />
                    Active on Site
                  </label>
                </div>
              </div>

              <MediaUploadField
                label="Client Logo Image (PNG / SVG / WebP)"
                value={editingClient.logoUrl || ''}
                onChange={(url) =>
                  setEditingClient((p) => (p ? { ...p, logoUrl: url } : null))
                }
                token={token}
                folder="clients"
                previewBg="light"
                helperText="Upload the partner's logo, or leave blank to display the styled wordmark."
              />

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={savingClient}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
                >
                  {savingClient ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save Client
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedClients.map((client) => (
              <div
                key={client.id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center p-1.5 shrink-0">
                    {client.logoUrl ? (
                      <img
                        src={client.logoUrl}
                        alt={client.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span
                        className="text-[10px] font-extrabold tracking-wide text-center leading-tight"
                        style={{ color: client.accentColor || '#111111' }}
                      >
                        {client.name.slice(0, 8)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{client.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      Order #{client.displayOrder} ·{' '}
                      {client.isActive !== false ? 'Active' : 'Hidden'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit client ${client.name}`}
                    onClick={() => {
                      setEditingClient({ ...client });
                      setCreatingClient(false);
                    }}
                    className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete client ${client.name}`}
                    onClick={() => handleDeleteClient(client)}
                    className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEEDBACKS MANAGER */}
      {subTab === 'feedbacks' && (
        <div className="space-y-5">
          {editingFeedback && (
            <form
              onSubmit={handleSaveFeedback}
              className="bg-white rounded-xl border border-[#E51B2A]/40 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {creatingFeedback
                    ? 'Add Client Feedback'
                    : `Edit Feedback: ${editingFeedback.author}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFeedback(null);
                    setCreatingFeedback(false);
                  }}
                  aria-label="Cancel feedback edit"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Company / Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingFeedback.company}
                    onChange={(e) =>
                      setEditingFeedback((p) => (p ? { ...p, company: e.target.value } : null))
                    }
                    placeholder="e.g. Ceylon Logistics Group"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingFeedback.author}
                    onChange={(e) =>
                      setEditingFeedback((p) => (p ? { ...p, author: e.target.value } : null))
                    }
                    placeholder="e.g. Nimal Perera"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Role / Designation
                  </label>
                  <input
                    type="text"
                    value={editingFeedback.role}
                    onChange={(e) =>
                      setEditingFeedback((p) => (p ? { ...p, role: e.target.value } : null))
                    }
                    placeholder="Managing Director"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Initials</label>
                    <input
                      type="text"
                      maxLength={3}
                      value={editingFeedback.initials}
                      onChange={(e) =>
                        setEditingFeedback((p) =>
                          p ? { ...p, initials: e.target.value.toUpperCase() } : null
                        )
                      }
                      placeholder="NP"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Order</label>
                    <input
                      type="number"
                      min={1}
                      value={editingFeedback.displayOrder}
                      onChange={(e) =>
                        setEditingFeedback((p) =>
                          p ? { ...p, displayOrder: Number(e.target.value) || 1 } : null
                        )
                      }
                      className="w-full px-3 py-2 text-xs tabular-nums rounded-lg border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Testimonial Quote *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingFeedback.quote}
                  onChange={(e) =>
                    setEditingFeedback((p) => (p ? { ...p, quote: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>

              <MediaUploadField
                label="Author Avatar Photo (Optional)"
                value={editingFeedback.avatarUrl || ''}
                onChange={(url) =>
                  setEditingFeedback((p) => (p ? { ...p, avatarUrl: url } : null))
                }
                token={token}
                folder="feedbacks"
                compact
              />

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingFeedback.isActive !== false}
                    onChange={(e) =>
                      setEditingFeedback((p) => (p ? { ...p, isActive: e.target.checked } : null))
                    }
                    className="w-4 h-4 accent-[#E51B2A]"
                  />
                  Active on Site
                </label>

                <button
                  type="submit"
                  disabled={savingFeedback}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
                >
                  {savingFeedback ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save Feedback
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {sortedFeedbacks.map((fb) => (
              <div
                key={fb.id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#E51B2A]">
                    {fb.company}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{fb.quote}&rdquo;</p>
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-800">{fb.author}</strong> — {fb.role} (Order #
                    {fb.displayOrder})
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFeedback({ ...fb });
                      setCreatingFeedback(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete feedback from ${fb.author}`}
                    onClick={() => handleDeleteFeedback(fb)}
                    className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
