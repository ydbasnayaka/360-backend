import React, { useRef, useState } from 'react';
import { FolderOpen, Image as ImageIcon, Loader2, Trash2, Upload, X } from 'lucide-react';
import type { MediaAssetItem } from '../../types/cms';
import { fetchMediaLibrary, uploadMediaImage } from '../../services/adminApi';
import { sanitizeSafeUrl } from '../../utils/cmsHelpers';
import { AutoFitLogo } from '../AutoFitLogo';

interface MediaUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
  folder: 'site' | 'brands' | 'news' | 'clients' | 'feedbacks' | 'team' | 'seo';
  helperText?: string;
  placeholder?: string;
  previewBg?: 'light' | 'dark' | 'checker';
  compact?: boolean;
}

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  label,
  value,
  onChange,
  token,
  folder,
  helperText,
  placeholder = '/assets/images/... or upload a file',
  previewBg = 'checker',
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaAssetItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');

  const safePreviewUrl = sanitizeSafeUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await uploadMediaImage(token, file, folder);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    setError(null);
    try {
      const items = await fetchMediaLibrary(token);
      setLibraryItems(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load media library');
    } finally {
      setLoadingLibrary(false);
    }
  };

  const filteredLibrary = libraryItems.filter(
    (item) =>
      !librarySearch.trim() ||
      item.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      item.folder.toLowerCase().includes(librarySearch.toLowerCase()) ||
      item.url.toLowerCase().includes(librarySearch.toLowerCase())
  );

  const previewBgClass =
    previewBg === 'dark'
      ? 'bg-slate-900 border-slate-700'
      : previewBg === 'light'
      ? 'bg-white border-slate-200'
      : 'bg-slate-100 border-slate-200';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-700">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div className={`flex ${compact ? 'flex-row items-center' : 'flex-col sm:flex-row'} gap-3`}>
        <div
          className={`shrink-0 rounded-lg border overflow-hidden flex items-center justify-center ${previewBgClass} ${
            compact ? 'w-14 h-14 p-1.5' : 'w-full sm:w-28 h-20 p-2'
          }`}
        >
          {safePreviewUrl ? (
            previewBg === 'light' || previewBg === 'dark' ? (
              <AutoFitLogo
                src={safePreviewUrl}
                alt={label}
                className="w-full h-full"
              />
            ) : (
              <img
                src={safePreviewUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            )
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-400" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={label}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#E51B2A]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-[#E51B2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>

            <button
              type="button"
              onClick={openLibrary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Media Library</span>
            </button>
          </div>
        </div>
      </div>

      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      {libraryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Select media for ${label}`}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setLibraryOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[82vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Media Library</h3>
                <p className="text-xs text-slate-500">
                  Choose an existing site logo, banner, or uploaded image
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                aria-label="Close media library"
                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
              <input
                type="search"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Filter by file name or folder..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {loadingLibrary ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading media files...
                </div>
              ) : filteredLibrary.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">No matching media files.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {filteredLibrary.map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => {
                        onChange(item.url);
                        setLibraryOpen(false);
                      }}
                      className={`group text-left rounded-lg border p-2 hover:border-[#E51B2A] transition-colors cursor-pointer ${
                        value === item.url
                          ? 'border-[#E51B2A] bg-red-50/40'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="h-20 rounded bg-slate-100 flex items-center justify-center overflow-hidden p-1.5 mb-2">
                        <img
                          src={item.url}
                          alt={item.name}
                          loading="lazy"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-slate-800 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{item.folder}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
