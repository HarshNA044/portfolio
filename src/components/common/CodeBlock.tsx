import React, { useState, useMemo } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'text',
  filename,
}) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#0D0F16] shadow-lg shadow-black/20">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#131620] border-b border-zinc-800/90">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-700/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-700/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-700/90" />
          </div>
          <div className="flex items-center gap-2 font-mono text-xs min-w-0 truncate">
            {filename && <span className="text-zinc-300 truncate">{filename}</span>}
            {filename && language && (
              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>
            )}
            <span className="text-violet-400 shrink-0">{language}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied to clipboard' : 'Copy code snippet'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium text-zinc-300 hover:text-white bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/60 transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              <span className="text-blue-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body with Line Numbers Gutter */}
      <pre className="py-4 px-4 sm:px-5 overflow-x-auto text-[13px] leading-[1.7] font-mono text-zinc-100">
        <code>
          {lines.map((line, idx) => (
            <span key={idx} className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="w-6 text-right select-none text-zinc-600 tabular-nums shrink-0"
              >
                {idx + 1}
              </span>
              <span className="whitespace-pre flex-1">{line || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};
