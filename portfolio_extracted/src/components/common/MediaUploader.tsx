import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { MediaItem } from '../../types/portfolio';

interface MediaUploaderProps {
  label: string;
  acceptTypes?: 'image' | 'pdf' | 'all';
  currentUrl?: string;
  category?: 'avatar' | 'project' | 'certificate' | 'logo' | 'document' | 'other' | 'resume';
  onUploaded: (url: string, mediaItem?: MediaItem) => void;
  onRemove?: () => void;
  helperText?: string;
  maxSizeMB?: number;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  label,
  acceptTypes = 'image',
  currentUrl,
  category = 'other',
  onUploaded,
  onRemove,
  helperText,
  maxSizeMB = 15
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedMimeTypes = acceptTypes === 'pdf' 
    ? 'application/pdf'
    : acceptTypes === 'image'
      ? 'image/png, image/jpeg, image/webp, image/jpg'
      : 'image/png, image/jpeg, image/webp, image/jpg, application/pdf';

  const handleFileProcess = async (file: File) => {
    setError(null);

    // Validation
    const isPdf = file.type.includes('pdf');
    const isImage = file.type.startsWith('image/');

    if (acceptTypes === 'pdf' && !isPdf) {
      setError('Please select a valid PDF file (.pdf)');
      return;
    }
    if (acceptTypes === 'image' && !isImage) {
      setError('Please select a valid image file (JPG, PNG, WebP)');
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB limit`);
      return;
    }

    setIsUploading(true);
    try {
      const result = await api.uploadMedia(file, category, label);
      if (result.success && result.media) {
        onUploaded(result.media.url, result.media);
      } else {
        setError(result.error || 'Failed to upload media file');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred during upload');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-300 font-mono flex items-center gap-1.5">
          {acceptTypes === 'pdf' ? <FileText className="w-3.5 h-3.5 text-indigo-400" /> : <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />}
          <span>{label}</span>
        </label>
        {helperText && (
          <span className="text-[11px] text-zinc-500">{helperText}</span>
        )}
      </div>

      {currentUrl && currentUrl.trim() ? (
        <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {currentUrl.endsWith('.pdf') || currentUrl.includes('/pdf') ? (
              <div className="w-12 h-12 rounded-xl bg-indigo-950/60 border border-indigo-800/60 text-indigo-400 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0">
                <img src={currentUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-xs font-mono text-zinc-200 truncate block">
                {currentUrl.split('/').pop() || 'Uploaded Asset'}
              </span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Ready & Linked
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer text-xs flex items-center gap-1"
              title="Replace file"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replace</span>
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200 transition-colors cursor-pointer"
                title="Remove file"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-6 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-2 ${
            isDragging
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-zinc-800/80 border border-zinc-700/80 flex items-center justify-center text-zinc-400">
            {isUploading ? (
              <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
            ) : (
              <UploadCloud className="w-5 h-5 text-indigo-400" />
            )}
          </div>
          <div>
            <span className="text-xs font-semibold text-zinc-200 block">
              {isUploading ? 'Uploading & processing...' : 'Click to upload or drag & drop'}
            </span>
            <span className="text-[11px] text-zinc-500 font-mono mt-0.5 block">
              {acceptTypes === 'pdf' ? 'PDF up to 15MB' : 'PNG, JPG, WebP up to 15MB'}
            </span>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedMimeTypes}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileProcess(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-400 mt-1 font-mono">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
