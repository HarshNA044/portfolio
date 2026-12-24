import React from 'react';

export const PythonIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#3776AB" d="M11.92 2c-4.44 0-4.16 1.93-4.16 1.93l.01 2.01h4.23v.6H6.12S2 6.07 2 10.51s3.6 4.31 3.6 4.31h2.15v-3.05s-.12-3.64 3.56-3.64h6.14s3.47.05 3.47-3.41-3.02-4.72-9-4.72zm-2.4 1.34c.66 0 1.2.54 1.2 1.2s-.54 1.2-1.2 1.2-1.2-.54-1.2-1.2.54-1.2 1.2-1.2z" />
    <path fill="#FFD43B" d="M12.08 22c4.44 0 4.16-1.93 4.16-1.93l-.01-2.01H12v-.6h5.88s4.12.47 4.12-3.97-3.6-4.31-3.6-4.31h-2.15v3.05s.12 3.64-3.56 3.64H6.55s-3.47-.05-3.47 3.41 3.02 4.72 9 4.72zm2.4-1.34c-.66 0-1.2-.54-1.2-1.2s.54-1.2 1.2-1.2 1.2.54 1.2 1.2-.54 1.2-1.2 1.2z" />
  </svg>
);

export const TypeScriptIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={`${className} rounded-[3px] overflow-hidden`} aria-hidden="true">
    <rect width="24" height="24" rx="3" fill="#3178C6" />
    <path fill="#ffffff" d="M11.5 8H5.5v2.2h1.8v8h2.4v-8h1.8V8zm3.2 4.1c0-1.8 1.4-2.3 3-2.3 1.8 0 3 .8 3 2.3 0 1.2-.8 1.8-2.2 2.2-1.2.3-1.6.6-1.6 1.1 0 .5.5.8 1.2.8.9 0 1.7-.4 2.2-.9l.9 1.4c-.8.8-1.9 1.2-3.2 1.2-2 0-3.3-.9-3.3-2.5 0-1.3.8-2 2.4-2.4 1.1-.3 1.5-.5 1.5-1 0-.4-.4-.7-1-.7-.7 0-1.4.3-1.9.8l-1-1.5z" />
  </svg>
);

export const JavaScriptIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={`${className} rounded-[3px] overflow-hidden`} aria-hidden="true">
    <rect width="24" height="24" rx="3" fill="#F7DF1E" />
    <path fill="#000000" d="M7.5 18.5c-1.8 0-2.8-.9-3.2-2.1l2-.8c.2.6.6 1.1 1.2 1.1.7 0 1.1-.3 1.1-1.3V8.5h2.4v6.9c0 2.2-1.3 3.1-3.5 3.1zm8.2 0c-2.4 0-3.8-1.3-4-2.8l2.1-.9c.2.9.8 1.6 1.9 1.6 1 0 1.6-.5 1.6-1.2 0-.8-.6-1.2-1.8-1.6l-.7-.3c-1.9-.7-3.1-1.6-3.1-3.3 0-1.9 1.5-3.3 3.7-3.3 2 0 3.3.9 3.8 2.3l-2 .9c-.2-.6-.6-1.1-1.7-1.1-.9 0-1.4.5-1.4 1.1 0 .6.4 1 1.5 1.4l.7.3c2.2.8 3.5 1.7 3.5 3.5 0 2.2-1.7 3.4-4.2 3.4z" />
  </svg>
);

export const ReactIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <ellipse cx="12" cy="12" rx="10" ry="3.8" fill="none" stroke="#00D8FF" strokeWidth="1.6" />
    <ellipse cx="12" cy="12" rx="10" ry="3.8" fill="none" stroke="#00D8FF" strokeWidth="1.6" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="3.8" fill="none" stroke="#00D8FF" strokeWidth="1.6" transform="rotate(120 12 12)" />
    <circle cx="12" cy="12" r="1.8" fill="#00D8FF" />
  </svg>
);

export const NextjsIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#000000" />
    <path fill="#ffffff" d="M15.4 16.5l-6-7.8h-1.6v8.6h1.5v-6.2l5.7 7.4c.14-.14.28-.28.4-.4zM16.5 8.7h1.5v8.6h-1.5z" />
  </svg>
);

export const NodejsIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#539E43" d="M12 2l9 5.2v10.4l-9 5.2-9-5.2V7.2L12 2z" />
    <path fill="#ffffff" d="M12 6.5c-2.6 0-3.8 1.3-3.8 2.8 0 2 2.4 2.3 3.8 2.6 1 .2 1.6.4 1.6.9 0 .5-.5.8-1.5.8-1.1 0-2-.4-2.6-.9l-.8 1.3c.9.7 2.1 1.1 3.5 1.1 2.6 0 3.8-1.2 3.8-2.9 0-2.1-2.4-2.4-3.8-2.7-1-.2-1.6-.4-1.6-.9 0-.5.5-.7 1.3-.7 1 0 1.8.3 2.3.7l.8-1.3c-.7-.5-1.8-.9-3-.9z" />
  </svg>
);

export const ExpressIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <div className={`${className} flex items-center justify-center rounded-[3px] bg-white text-[#0F172A] border border-slate-300 font-mono font-bold text-[11px] leading-none shrink-0`}>
    ex
  </div>
);

export const FastAPIIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#059691" />
    <path fill="#ffffff" d="M12.5 3.5L6 13h5.5l-1 7.5 7.5-11h-5.5z" />
  </svg>
);

export const PostgreSQLIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#336791" d="M12 2C6.5 2 2 6.5 2 12c0 2.5 1 4.8 2.6 6.5C5.8 16.5 7 14 8.5 12.5c.8-.8 1.8-1.4 3-1.7-1.1-1.5-.7-3.8.8-4.8 1.7-1.1 4-.6 5.1 1.1.5.8.7 1.8.5 2.7 1.2.2 2.3.8 3.1 1.6 1.7 1.7 2 4.2 1 6.1 1.2-1.6 2-3.7 2-6C22 6.5 17.5 2 12 2z" />
    <circle cx="12.1" cy="8.3" r="1.2" fill="#ffffff" />
  </svg>
);

export const MySQLIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#00758F" d="M18.8 9.5c-.5-.7-1.2-1.3-2-1.7-.8-.4-1.7-.6-2.6-.6-1.5 0-3 .6-4.1 1.6-1.1 1-1.8 2.4-2 3.9-.1.8.1 1.6.4 2.3.4.7 1 1.3 1.7 1.7.5.3 1.1.5 1.7.6.6.1 1.2.1 1.8 0 .8-.2 1.6-.6 2.3-1.1.7-.6 1.3-1.3 1.8-2.1.2-.3.3-.6.5-1 .2-.4.4-.7.6-1.1l-.8-.5c-.2.4-.4.8-.6 1.1-.2.4-.4.7-.6 1-.4.6-.9 1.2-1.4 1.7-.6.5-1.2.8-1.9 1-.5.1-1 .1-1.5 0-.5-.1-1-.2-1.4-.5-.6-.3-1.1-.8-1.4-1.4-.3-.6-.5-1.3-.4-2 .2-1.3.8-2.5 1.7-3.4 1-1 2.3-1.5 3.7-1.5.8 0 1.6.2 2.3.5.7.4 1.3.9 1.8 1.5.5.7.8 1.5 1 2.3l1-.2c-.3-1-.7-1.9-1.3-2.7z" />
    <path fill="#F29111" d="M17.5 13.5c-.3.4-.6.8-1 1.1-.4.3-.9.6-1.4.7-.5.1-1 .1-1.5 0-.5-.1-1-.3-1.4-.6-.4-.3-.8-.7-1-1.2l-.9.4c.3.6.8 1.1 1.3 1.5.5.4 1.2.7 1.8.8.7.1 1.3.1 2 0 .6-.2 1.2-.5 1.8-.9.5-.4.9-.9 1.3-1.4l-.9-.4z" />
  </svg>
);

export const RedisIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#DC382D" d="M2.5 8.2l9.5-5.5 9.5 5.5v7.6l-9.5 5.5-9.5-5.5V8.2zm9.5-3.5L4.5 9l7.5 4.3 7.5-4.3-7.5-4.3zm-7.5 6.1v4.8l6.5 3.7v-4.8l-6.5-3.7zm8.5 8.5l6.5-3.7v-4.8l-6.5 3.7v4.8z" />
  </svg>
);

export const DynamoDBIcon: React.FC<{ className?: string }> = ({ className = "w-[20px] h-[18px]" }) => (
  <div className={`${className} flex items-center gap-0.5 shrink-0`}>
    <span className="font-sans font-bold text-[8.5px] text-[#232F3E] leading-none">aws</span>
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <path fill="#4053EC" d="M12 2l8 4.6v10.8L12 22 4 17.4V6.6L12 2z" />
      <path fill="#ffffff" d="M8 10l4-2.3 4 2.3v4l-4 2.3-4-2.3v-4z" />
    </svg>
  </div>
);

export const PrismaIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#2D3748" d="M12.8 2.6c-.4-.7-1.3-.7-1.7 0L2.4 18.9c-.4.7 0 1.6.8 1.6h17.6c.8 0 1.3-.9.8-1.6L12.8 2.6z" />
    <path fill="#16A394" d="M12 8.5l-4.5 8.5h9L12 8.5z" />
  </svg>
);

export const AWSIcon: React.FC<{ className?: string }> = ({ className = "w-[20px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <text x="2" y="11" fill="#232F3E" fontSize="9" fontWeight="bold" fontFamily="sans-serif">aws</text>
    <path fill="#FF9900" d="M3 13.5c4 2.5 10 2.5 14 0 .3-.2.7.2.4.5-4.4 2.8-10.4 2.8-14.8 0-.3-.3.1-.7.4-.5z" />
    <path fill="#FF9900" d="M17.5 12.8l1.2 1.3-1.6.2c-.3 0-.4-.3-.1-.5l.5-1z" />
  </svg>
);

export const DockerIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#2496ED" d="M13 8.5h2v2h-2zm-3 0h2v2h-2zm-3 0h2v2H7zm6-3h2v2h-2zm-3 0h2v2h-2zm-3 0h2v2H7zm9 6h2v2h-2zm-9 6.5c-4.5 0-7.8-2.6-8.5-5.5 2.5 0 4.8-.8 6.5-2.2 1.8 1.4 4.2 2.2 6.8 2.2 4.2 0 7.8-2.1 9.2-5.2.3.8.5 1.7.5 2.7 0 4.4-3.6 8-8 8H7.5z" />
  </svg>
);

export const GitIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#F05032" d="M21.7 10.7l-8.4-8.4c-.8-.8-2.1-.8-2.9 0L8.7 4l3.5 3.5c.8-.3 1.8-.1 2.4.5.6.6.8 1.6.5 2.4l3.4 3.4c.8-.3 1.8-.1 2.4.5.8.8.8 2.1 0 2.9-.8.8-2.1.8-2.9 0-.6-.6-.8-1.6-.5-2.4l-3.3-3.3v4.6c.3.2.5.5.6.8.4.8.2 1.8-.5 2.5-.8.8-2.1.8-2.9 0-.8-.8-.8-2.1 0-2.9.6-.6 1.5-.8 2.3-.5V8.8c-.8-.3-1.7-.1-2.3.5-.6.6-.8 1.6-.5 2.4L2.3 9.3c-.8-.8-.8-2.1 0-2.9l1.6-1.6c.8-.8 2.1-.8 2.9 0l8.4 8.4c.8.8 2.1.8 2.9 0l3.6-3.6c.8-.7.8-2 0-2.8z" />
  </svg>
);

export const GitHubActionsIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#181717" d="M12 2C6.47 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);

export const S3Icon: React.FC<{ className?: string }> = ({ className = "w-[20px] h-[18px]" }) => (
  <div className={`${className} flex items-center gap-0.5 shrink-0`}>
    <span className="font-sans font-bold text-[8.5px] text-[#232F3E] leading-none">aws</span>
    <span className="font-sans font-bold text-[9px] text-[#E25342] leading-none">S3</span>
  </div>
);

export const JestIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#C21325" d="M18.5 3.5c-.8 0-1.5.5-1.8 1.2-.5-.4-1.2-.7-1.9-.7-1.4 0-2.5 1.1-2.5 2.5 0 .3.1.6.2.8C11.6 7 10.7 7 9.8 7.3L5 4 4 5.5l4.2 2.8C7.4 9 7 9.8 7 10.8c0 1.2.6 2.3 1.5 3-1.2.8-2 2.2-2 3.7 0 2.5 2 4.5 4.5 4.5h6c2.5 0 4.5-2 4.5-4.5 0-1.8-1.1-3.4-2.7-4.1.1-.3.2-.6.2-.9 0-1.1-.7-2-1.6-2.4.4-.5.6-1.1.6-1.8 0-1.4-1.1-2.5-2.5-2.5-.2 0-.4 0-.6.1-.2-.6-.8-1-1.4-1h-1z" />
  </svg>
);

export const VitestIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#FCC72B" d="M19.5 3l-8.5 15-4-7.5L12 3h7.5z" />
    <path fill="#729B1B" d="M4 3l7 18 2.5-4.5L7 3H4z" />
    <path fill="#ffffff" d="M12 6.5l-2.5 5h3.5L11 16l4.5-6h-3.5L13 6.5z" />
  </svg>
);

export const CPPIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#00599C" d="M12 2l9.5 5.5v11L12 24 2.5 18.5v-11L12 2z" />
    <path fill="#ffffff" d="M11.5 8.2c-2.4 0-4 1.7-4 3.8s1.6 3.8 4 3.8c1.5 0 2.8-.7 3.4-1.8l-1.6-.9c-.4.7-1.1 1.1-1.8 1.1-1.3 0-2.2-.9-2.2-2.2s.9-2.2 2.2-2.2c.7 0 1.4.4 1.8 1.1l1.6-.9c-.6-1.1-1.9-1.8-3.4-1.8zm4.5 3h1v-1.5h1v1.5h1.5v1H18v1.5h-1V12.2h-1v-1zm4 0h1v-1.5h1v1.5h1.5v1H22v1.5h-1V12.2h-1v-1z" />
  </svg>
);

export const SQLIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <ellipse cx="12" cy="6" rx="8" ry="3" fill="#336791" />
    <path fill="#336791" d="M4 6v5c0 1.66 3.58 3 8 3s8-1.34 8-3V6" opacity="0.8" />
    <path fill="#336791" d="M4 11v5c0 1.66 3.58 3 8 3s8-1.34 8-3v-5" />
    <ellipse cx="12" cy="6" rx="6" ry="2" fill="#61DAFB" opacity="0.4" />
  </svg>
);

export const VSCodeIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#0066B8" d="M17.5 2.5L7.2 10.7 3 7.5 1 8.8v6.4l2 1.3 4.2-3.2L17.5 21.5l4.5-2.2V4.7l-4.5-2.2zm0 4.3v10.4L10.8 12 17.5 6.8z" />
    <path fill="#007ACC" d="M22 4.7l-4.5-2.2L7.2 10.7 17.5 21.5l4.5-2.2V4.7z" />
    <path fill="#1F9CF0" d="M17.5 6.8L10.8 12l6.7 5.2V6.8z" />
  </svg>
);

export const ColabIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#F9AB00" d="M7.5 12a4.5 4.5 0 014.5-4.5c1.4 0 2.6.6 3.4 1.6l1.6-1.6A6.7 6.7 0 0012 5.2a6.8 6.8 0 000 13.6c2 0 3.7-.8 5-2.3l-1.6-1.6a4.5 4.5 0 01-3.4 1.6A4.5 4.5 0 017.5 12z" />
    <path fill="#E37400" d="M16.5 12a4.5 4.5 0 01-4.5 4.5 4.5 4.5 0 01-3.4-1.6L7 16.5A6.7 6.7 0 0012 18.8a6.8 6.8 0 000-13.6c-2 0-3.7.8-5 2.3l1.6 1.6A4.5 4.5 0 0112 7.5a4.5 4.5 0 014.5 4.5z" />
  </svg>
);

export const JupyterIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#F37626" d="M12 4.5c-4.4 0-8 1.6-8 3.5s3.6 3.5 8 3.5 8-1.6 8-3.5-3.6-3.5-8-3.5zm0 1.2c3.5 0 6.5 1.1 7.2 2.3-.7 1.2-3.7 2.3-7.2 2.3s-6.5-1.1-7.2-2.3c.7-1.2 3.7-2.3 7.2-2.3zM12 12.5c-4.4 0-8 1.6-8 3.5s3.6 3.5 8 3.5 8-1.6 8-3.5-3.6-3.5-8-3.5zm0 1.2c3.5 0 6.5 1.1 7.2 2.3-.7 1.2-3.7 2.3-7.2 2.3s-6.5-1.1-7.2-2.3c.7-1.2 3.7-2.3 7.2-2.3z" />
    <circle cx="16.5" cy="3" r="1.3" fill="#767677" />
    <circle cx="7.5" cy="21" r="1.3" fill="#767677" />
    <circle cx="6" cy="12" r="1" fill="#767677" />
  </svg>
);

export const GoogleAIIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="g-spark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4285F4" />
        <stop offset="50%" stopColor="#9B51E0" />
        <stop offset="100%" stopColor="#EA4335" />
      </linearGradient>
    </defs>
    <path fill="url(#g-spark)" d="M12 2C12 7.5 7.5 12 2 12c5.5 0 10 4.5 10 10 0-5.5 4.5-10 10-10-5.5 0-10-4.5-10-10z" />
  </svg>
);

export const NumPyIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#013243" d="M12 2l8 4.6v9.2L12 20.4 4 15.8V6.6L12 2z" />
    <path fill="#4DABCF" d="M12 4.3L18 7.8v6.9L12 18.2 6 14.7V7.8L12 4.3z" />
    <path fill="#013243" d="M12 6.5l4 2.3v4.6l-4 2.3-4-2.3V8.8l4-2.3z" />
    <path fill="#ffffff" d="M10 9v6h1.5l2.5-3.5V15h1.5V9H14l-2.5 3.5V9H10z" />
  </svg>
);

export const PandasIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="5" y="4" width="3" height="16" rx="1.5" fill="#130654" />
    <rect x="10.5" y="8" width="3" height="12" rx="1.5" fill="#FFD43B" />
    <rect x="16" y="6" width="3" height="14" rx="1.5" fill="#E70488" />
  </svg>
);

export const MatplotlibIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="#11557C" opacity="0.15" />
    <path fill="#11557C" d="M5 16l4-6 4 3 6-7v10H5z" />
    <circle cx="9" cy="10" r="1.5" fill="#F29111" />
    <circle cx="13" cy="13" r="1.5" fill="#F29111" />
    <circle cx="19" cy="6" r="1.5" fill="#F29111" />
  </svg>
);

export const SeabornIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#4C72B0" d="M4 14c2-4 4-6 6-6s4 6 6 6 4-3 4-3v2s-2 3-4 3-4-6-6-6-4 6-6 6V14z" />
    <path fill="#55A868" d="M4 10c2-3 4-4 6-4s4 4 6 4 4-2 4-2v2s-2 2-4 2-4-4-6-4-4 4-6 4V10z" opacity="0.7" />
  </svg>
);

export const LangChainIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="8" cy="12" r="5" fill="none" stroke="#1C3C3C" strokeWidth="2" />
    <circle cx="16" cy="12" r="5" fill="none" stroke="#2E7D32" strokeWidth="2" />
    <circle cx="12" cy="12" r="2" fill="#00A67E" />
  </svg>
);

export const HTMLCSSJSIcon: React.FC<{ className?: string }> = ({ className = "w-[18px] h-[18px]" }) => (
  <div className={`${className} flex items-center gap-0.5 shrink-0`}>
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
      <path fill="#E34F26" d="M3 2l1.6 18.2L12 22l7.4-1.8L21 2H3zm14.8 5.6H8.2l.2 2.2h9.2l-.7 7.7-4.7 1.3-4.7-1.3-.3-3.6h2.2l.2 1.8 2.6.7 2.6-.7.3-3.2H6.1L5.5 5.4h12.5l-.2 2.2z" />
    </svg>
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 rounded-[2px]" aria-hidden="true">
      <rect width="24" height="24" rx="2" fill="#F7DF1E" />
      <path fill="#000" d="M7 18c-1.5 0-2.3-.7-2.6-1.7l1.6-.7c.2.5.5.9 1 .9.6 0 .9-.3.9-1V9h2v6.5c0 1.8-1 2.5-2.9 2.5zm7 0c-2 0-3.1-1-3.3-2.3l1.7-.7c.2.7.7 1.3 1.6 1.3.8 0 1.3-.4 1.3-1 0-.7-.5-1-1.5-1.3l-.6-.2c-1.6-.6-2.5-1.3-2.5-2.7 0-1.6 1.3-2.7 3-2.7 1.6 0 2.7.7 3.1 1.9l-1.6.7c-.2-.5-.5-.9-1.4-.9-.7 0-1.1.4-1.1.9 0 .5.3.8 1.2 1.1l.6.2c1.8.6 2.9 1.4 2.9 2.9 0 1.8-1.4 2.8-3.4 2.8z" />
    </svg>
  </div>
);

export const getTechIcon = (name: string): React.ReactNode | null => {
  const n = name.trim().toLowerCase();
  if (n === 'python') return <PythonIcon />;
  if (n === 'c++' || n === 'cpp') return <CPPIcon />;
  if (n === 'typescript' || n === 'ts') return <TypeScriptIcon />;
  if (n === 'javascript' || n === 'js') return <JavaScriptIcon />;
  if (n.includes('html') || n.includes('css') || n === 'html/css/javascript' || n === 'html/css/js') return <HTMLCSSJSIcon />;
  if (n === 'react' || n === 'react 18' || n === 'react.js') return <ReactIcon />;
  if (n === 'next.js' || n === 'nextjs') return <NextjsIcon />;
  if (n === 'node.js' || n === 'nodejs') return <NodejsIcon />;
  if (n === 'express.js' || n === 'express' || n === 'expressjs') return <ExpressIcon />;
  if (n === 'fastapi') return <FastAPIIcon />;
  if (n === 'sql') return <SQLIcon />;
  if (n === 'postgresql' || n === 'postgres') return <PostgreSQLIcon />;
  if (n === 'mysql') return <MySQLIcon />;
  if (n === 'redis') return <RedisIcon />;
  if (n === 'dynamodb' || n === 'aws dynamodb') return <DynamoDBIcon />;
  if (n === 'prisma') return <PrismaIcon />;
  if (n === 'vs code' || n === 'vscode') return <VSCodeIcon />;
  if (n === 'github') return <GitHubActionsIcon />;
  if (n === 'google colab' || n === 'colab') return <ColabIcon />;
  if (n === 'jupyter' || n === 'jupyter notebook') return <JupyterIcon />;
  if (n === 'google ai studio' || n === 'ai studio') return <GoogleAIIcon />;
  if (n === 'numpy') return <NumPyIcon />;
  if (n === 'pandas') return <PandasIcon />;
  if (n === 'matplotlib') return <MatplotlibIcon />;
  if (n === 'seaborn') return <SeabornIcon />;
  if (n === 'langchain') return <LangChainIcon />;
  if (n === 'aws') return <AWSIcon />;
  if (n === 'docker') return <DockerIcon />;
  if (n === 'git') return <GitIcon />;
  if (n === 'github actions') return <GitHubActionsIcon />;
  if (n === 's3' || n === 'aws s3') return <S3Icon />;
  if (n === 'jest') return <JestIcon />;
  if (n === 'vitest') return <VitestIcon />;
  return null;
};
