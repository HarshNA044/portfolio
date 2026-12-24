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
        <label className="text-xs font-semibold text-[#0F172A] font-mono flex items-center gap-1.5">
          {acceptTypes === 'pdf' ? <FileText className="w-3.5 h-3.5 text-[#2563EB]" /> : <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />}
          <span>{label}</span>
        </label>
        {helperText && (
          <span className="text-[11px] text-[#64748B]">{helperText}</span>
        )}
      </div>

      {currentUrl && currentUrl.trim() ? (
        <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {currentUrl.endsWith('.pdf') || currentUrl.includes('/pdf') ? (
              <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-50 border border-slate-200 shrink-0">
                <img src={currentUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-xs font-mono text-[#0F172A] truncate block">
                {currentUrl.split('/').pop() || 'Uploaded Asset'}
              </span>
              <span className="text-[10px] text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Ready &amp; Linked
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#2563EB] text-[#0F172A] transition-colors cursor-pointer text-xs flex items-center gap-1"
              title="Replace File"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replace</span>
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 transition-colors cursor-pointer"
                title="Remove File"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-4 rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center text-center gap-1.5 ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/70'
              : 'border-slate-200 bg-slate-50/70 hover:border-[#2563EB]/60 hover:bg-white'
          }`}
        >
          {isUploading ? (
            <div className="flex items-center gap-2 text-xs text-[#2563EB] font-mono py-2">
              <div className="w-4 h-4 border-2 border-blue-200 border-t-[#2563EB] rounded-full animate-spin" />
              <span>Uploading...</span>
            </div>
          ) : (
            <>
              <UploadCloud className="w-5 h-5 text-[#2563EB]" />
              <div className="text-xs text-[#475569]">
                <span className="font-semibold text-[#0F172A]">Click to upload</span> or drag &amp; drop
              </div>
              <span className="text-[10px] font-mono text-[#64748B]">
                {acceptTypes === 'pdf' ? 'PDF document' : 'PNG, JPG, WebP'} · max {maxSizeMB}MB
              </span>
            </>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedMimeTypes}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFileProcess(f);
          e.target.value = '';
        }}
      />
    </div>
  );
};
