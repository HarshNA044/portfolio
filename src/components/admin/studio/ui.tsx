import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Check, AlertCircle } from 'lucide-react';

/**
 * Converts an image file into a compact base64 data URL so uploaded covers,
 * screenshots, and logos persist cleanly inside portfolio data and localStorage.
 */
export const readImageAsDataUrl = (file: File, maxDim = 1280): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) return resolve('');
      const isSvg =
        file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
      if (isSvg && result.length < 180000) {
        return resolve(result);
      }
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (!width || !height) return resolve(result);
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const mime = file.type === 'image/png' || isSvg ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(mime, mime === 'image/jpeg' ? 0.86 : 0.92));
        } else {
          resolve(result);
        }
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
};

export const SectionCard: React.FC<{
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, description, action, children, className = '' }) => (
  <section
    className={`rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219] overflow-hidden ${className}`}
  >
    {(title || description || action) && (
      <div className="px-5 sm:px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          {title && (
            <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
      </div>
    )}
    <div className="p-5 sm:p-6">{children}</div>
  </section>
);

export const Field: React.FC<{
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ label, hint, required, children, className = '' }) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="flex items-center gap-1.5 text-[12px] font-mono font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
      <span>{label}</span>
      {required && <span className="text-blue-600 dark:text-blue-400">*</span>}
    </label>
    {children}
    {hint && (
      <p className="text-[12px] text-zinc-500 dark:text-zinc-500 leading-snug">{hint}</p>
    )}
  </div>
);

const inputBase =
  'w-full rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/70 dark:bg-[#141722] px-3.5 py-2.5 text-[14px] text-[#101218] dark:text-[#F4F5F8] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-colors';

export const TextInput: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }
> = ({ className = '', mono = false, ...props }) => (
  <input
    {...props}
    className={`${inputBase} ${mono ? 'font-mono text-[13px]' : ''} ${className}`}
  />
);

export const TextArea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }
> = ({ className = '', mono = false, rows = 3, ...props }) => (
  <textarea
    rows={rows}
    {...props}
    className={`${inputBase} resize-y leading-relaxed ${mono ? 'font-mono text-[13px]' : ''} ${className}`}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <select {...props} className={`${inputBase} cursor-pointer ${className}`}>
    {children}
  </select>
);

export const Toggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}> = ({ checked, onChange, label, description }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex items-start justify-between gap-4 w-full text-left group cursor-pointer"
  >
    {(label || description) && (
      <div className="min-w-0">
        {label && (
          <div className="text-[14px] font-medium text-[#101218] dark:text-[#F4F5F8] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {label}
          </div>
        )}
        {description && (
          <div className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
            {description}
          </div>
        )}
      </div>
    )}
    <span
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors mt-0.5 ${
        checked
          ? 'bg-blue-600 border-blue-600'
          : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </span>
  </button>
);

export const ImageUploader: React.FC<{
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  maxDim?: number;
  aspect?: 'video' | 'square';
  placeholder?: string;
}> = ({
  value = '',
  onChange,
  label,
  hint,
  maxDim = 1280,
  aspect = 'video',
  placeholder = 'https://... or upload an image',
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await readImageAsDataUrl(file, maxDim);
      if (dataUrl) onChange(dataUrl);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const previewClass =
    aspect === 'square' ? 'w-16 h-16 aspect-square' : 'w-full sm:w-44 aspect-video';

  return (
    <div className="space-y-2">
      {label && (
        <span className="block text-[12px] font-mono font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
      )}
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`${previewClass} rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100/80 dark:bg-[#141722] overflow-hidden shrink-0 flex items-center justify-center relative group`}
        >
          {value ? (
            <>
              <img
                src={value}
                alt="Preview"
                className={`w-full h-full ${aspect === 'square' ? 'object-contain p-1.5' : 'object-cover'}`}
              />
              <button
                type="button"
                onClick={() => onChange('')}
                title="Remove image"
                className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-zinc-950/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-5 h-5 text-zinc-400 dark:text-zinc-600" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <TextInput
              value={value.startsWith('data:') ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                value.startsWith('data:')
                  ? 'Uploaded image (paste URL to replace)'
                  : placeholder
              }
              mono
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141722] hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 text-[13px] font-medium text-[#101218] dark:text-[#F4F5F8] transition-colors shrink-0 cursor-pointer disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>{uploading ? 'Processing' : 'Upload'}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>
          {hint && <p className="text-[12px] text-zinc-500">{hint}</p>}
          {value.startsWith('data:') && (
            <div className="flex items-center gap-2 text-[11.5px] font-mono text-emerald-600 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>Embedded image ready ({Math.round(value.length / 1024)} KB)</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SaveStatusPill: React.FC<{
  status: 'idle' | 'dirty' | 'saving' | 'saved' | 'error';
  lastSavedAt?: string;
}> = ({ status, lastSavedAt }) => {
  if (status === 'dirty') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-amber-600 dark:text-amber-400">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        <span>Unsaved changes</span>
      </span>
    );
  }
  if (status === 'saving') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-blue-600 dark:text-blue-400">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Saving...</span>
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-red-600 dark:text-red-400">
        <AlertCircle className="w-3.5 h-3.5" />
        <span>Save failed</span>
      </span>
    );
  }
  if (status === 'saved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-emerald-600 dark:text-emerald-400">
        <Check className="w-3.5 h-3.5" />
        <span>Saved</span>
      </span>
    );
  }
  if (lastSavedAt) {
    return (
      <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-mono text-zinc-500">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span>Synced</span>
      </span>
    );
  }
  return null;
};

export const TabHeader: React.FC<{
  kicker: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ kicker, title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
    <div>
      <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 mb-1.5">
        {kicker}
      </p>
      <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] leading-tight">
        {title}
      </h2>
      <p className="text-[14px] text-zinc-600 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
        {description}
      </p>
    </div>
    {action && <div className="shrink-0 flex flex-wrap items-center gap-2">{action}</div>}
  </div>
);

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    {...props}
    className={`inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    {...props}
    className={`inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141722] hover:border-zinc-300 dark:hover:border-zinc-700 text-[#101218] dark:text-[#F4F5F8] px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);
