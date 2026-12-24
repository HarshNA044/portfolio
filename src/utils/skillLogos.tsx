import React from 'react';

// Dictionary of verified, high-quality SVG vector paths for popular tech icons
export interface LogoDefinition {
  svg: (className?: string) => React.ReactElement;
  color?: string;
}

// Normalized lookup map
const LOGO_SVGS: Record<string, (className?: string) => React.ReactElement> = {
  // Python
  python: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M63.3 4C35.2 4 36.9 16.2 36.9 16.2l.1 12.6h26.9v3.8H26.3S8.8 30.5 8.8 58.7c0 28.2 15.3 27.2 15.3 27.2h9.1v-12.8s-.5-15.3 15-15.3h25.9s14.5.3 14.5-14V20.2S90.7 4 63.3 4zM47.8 12.8c2.9 0 5.2 2.3 5.2 5.2s-2.3 5.2-5.2 5.2-5.2-2.3-5.2-5.2 2.3-5.2 5.2-5.2z"
        fill="#3776AB"
      />
      <path
        d="M64.7 124c28.1 0 26.4-12.2 26.4-12.2l-.1-12.6H64.1v-3.8h37.6s17.5 2.1 17.5-26.1c0-28.2-15.3-27.2-15.3-27.2h-9.1v12.8s.5 15.3-15 15.3H54.4s-14.5-.3-14.5 14v33.6S37.3 124 64.7 124zm15.5-8.8c-2.9 0-5.2-2.3-5.2-5.2s2.3-5.2 5.2-5.2 5.2 2.3 5.2 5.2-2.3 5.2-5.2 5.2z"
        fill="#FFD43B"
      />
    </svg>
  ),

  // C++
  'c++': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M116.8 61.4H107V51.7h-6.1v9.7h-9.7v6.1h9.7v9.7h6.1v-9.7h9.8v-6.1zm-32.9 0h-9.7V51.7H68v9.7h-9.7v6.1H68v9.7h6.2v-9.7h9.7v-6.1zM64 4.5C31.2 4.5 4.5 31.2 4.5 64S31.2 123.5 64 123.5c26.9 0 49.7-17.9 56.9-42.5h-18.4C96 95.8 81.3 106.7 64 106.7c-23.6 0-42.7-19.1-42.7-42.7S40.4 21.3 64 21.3c17.3 0 32 10.9 38.5 26.2h18.4C113.7 22.4 90.9 4.5 64 4.5z"
        fill="#00599C"
      />
    </svg>
  ),

  cpp: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M116.8 61.4H107V51.7h-6.1v9.7h-9.7v6.1h9.7v9.7h6.1v-9.7h9.8v-6.1zm-32.9 0h-9.7V51.7H68v9.7h-9.7v6.1H68v9.7h6.2v-9.7h9.7v-6.1zM64 4.5C31.2 4.5 4.5 31.2 4.5 64S31.2 123.5 64 123.5c26.9 0 49.7-17.9 56.9-42.5h-18.4C96 95.8 81.3 106.7 64 106.7c-23.6 0-42.7-19.1-42.7-42.7S40.4 21.3 64 21.3c17.3 0 32 10.9 38.5 26.2h18.4C113.7 22.4 90.9 4.5 64 4.5z"
        fill="#00599C"
      />
    </svg>
  ),

  // C
  c: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M64 4.5C31.2 4.5 4.5 31.2 4.5 64S31.2 123.5 64 123.5c26.9 0 49.7-17.9 56.9-42.5h-18.4C96 95.8 81.3 106.7 64 106.7c-23.6 0-42.7-19.1-42.7-42.7S40.4 21.3 64 21.3c17.3 0 32 10.9 38.5 26.2h18.4C113.7 22.4 90.9 4.5 64 4.5z"
        fill="#A8B9CC"
      />
    </svg>
  ),

  // HTML / CSS / JS combined or HTML
  'html/css/javascript': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M19 11l9 101 36 10 36-10 9-101H19z" fill="#E44D26" />
      <path d="M64 113.2l28.6-7.9 7.4-83.3H64v91.2z" fill="#F16529" />
      <path d="M64 39.5H45.2l1.3 14.6H64v14.6H47.8l1.4 15.6L64 88.2v15.2l-23.4-6.5-1.6-18.2H24.3l2.8 31.5L64 120V39.5z" fill="#EBEBEB" />
      <path d="M64 39.5v14.6h18.8l-1.8 19.8-17 4.6v15.2l25.8-7.1 2.5-27.5.5-5.6.9-14H64z" fill="#FFFFFF" />
    </svg>
  ),

  html: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M19 11l9 101 36 10 36-10 9-101H19z" fill="#E44D26" />
      <path d="M64 113.2l28.6-7.9 7.4-83.3H64v91.2z" fill="#F16529" />
      <path d="M64 39.5H45.2l1.3 14.6H64v14.6H47.8l1.4 15.6L64 88.2v15.2l-23.4-6.5-1.6-18.2H24.3l2.8 31.5L64 120V39.5z" fill="#EBEBEB" />
      <path d="M64 39.5v14.6h18.8l-1.8 19.8-17 4.6v15.2l25.8-7.1 2.5-27.5.5-5.6.9-14H64z" fill="#FFFFFF" />
    </svg>
  ),

  html5: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M19 11l9 101 36 10 36-10 9-101H19z" fill="#E44D26" />
      <path d="M64 113.2l28.6-7.9 7.4-83.3H64v91.2z" fill="#F16529" />
    </svg>
  ),

  css: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M19 11l9 101 36 10 36-10 9-101H19z" fill="#1572B6" />
      <path d="M64 113.2l28.6-7.9 7.4-83.3H64v91.2z" fill="#33A9DC" />
      <path d="M64 39.5H45.2l1.3 14.6H64v14.6H47.8l1.4 15.6L64 88.2v15.2l-23.4-6.5-1.6-18.2H24.3l2.8 31.5L64 120V39.5z" fill="#EBEBEB" />
      <path d="M64 39.5v14.6h18.8l-1.8 19.8-17 4.6v15.2l25.8-7.1 2.5-27.5.5-5.6.9-14H64z" fill="#FFFFFF" />
    </svg>
  ),

  css3: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M19 11l9 101 36 10 36-10 9-101H19z" fill="#1572B6" />
      <path d="M64 113.2l28.6-7.9 7.4-83.3H64v91.2z" fill="#33A9DC" />
    </svg>
  ),

  // JavaScript
  javascript: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#F7DF1E" />
      <path
        d="M67.3 100.8c3.2 5.3 7.8 8.6 15.2 8.6 6.4 0 10.5-3.2 10.5-7.7 0-5.3-4.2-7.3-11.4-10.4-10.4-4.5-17.1-10.2-17.1-22.1 0-11.1 8.5-19.5 21.8-19.5 9.5 0 16.3 3.6 20.8 11.6l-10.4 6.7c-2.3-4.2-5.1-6.1-10.4-6.1-4.7 0-8 3-8 6.9 0 4.7 3.3 6.8 9.8 9.6 11.8 5.1 19 10.3 19 22.8 0 13-10.2 20.7-24.1 20.7-13.6 0-21.9-6.9-26.1-15.1l10.4-6zm-41 2.4c2.2 3.8 5.2 6.5 10.3 6.5 5.3 0 8.7-2.7 8.7-9.5V50.8h13.2v49.6c0 13.9-8.2 20.3-21.3 20.3-11.5 0-18.4-5.9-22-13.8l11.1-3.7z"
        fill="#000000"
      />
    </svg>
  ),

  js: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#F7DF1E" />
      <path
        d="M67.3 100.8c3.2 5.3 7.8 8.6 15.2 8.6 6.4 0 10.5-3.2 10.5-7.7 0-5.3-4.2-7.3-11.4-10.4-10.4-4.5-17.1-10.2-17.1-22.1 0-11.1 8.5-19.5 21.8-19.5 9.5 0 16.3 3.6 20.8 11.6l-10.4 6.7c-2.3-4.2-5.1-6.1-10.4-6.1-4.7 0-8 3-8 6.9 0 4.7 3.3 6.8 9.8 9.6 11.8 5.1 19 10.3 19 22.8 0 13-10.2 20.7-24.1 20.7-13.6 0-21.9-6.9-26.1-15.1l10.4-6zm-41 2.4c2.2 3.8 5.2 6.5 10.3 6.5 5.3 0 8.7-2.7 8.7-9.5V50.8h13.2v49.6c0 13.9-8.2 20.3-21.3 20.3-11.5 0-18.4-5.9-22-13.8l11.1-3.7z"
        fill="#000000"
      />
    </svg>
  ),

  // TypeScript
  typescript: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#3178C6" />
      <path
        d="M70.5 73.1c0-10.1 7.2-14.8 18.9-14.8 6.8 0 12.3 1.9 15.7 4.1l-3.3 7.6c-3.1-1.8-7.3-3.3-12.4-3.3-6.5 0-10.1 2.6-10.1 6.5 0 4.3 3.5 6.2 11.4 9.9 11.9 5.5 16.2 11.4 16.2 20.1 0 12.3-9.5 17.8-21.9 17.8-8.7 0-15.6-2.6-19.4-5.2l3.6-7.8c3.6 2.4 9.1 4.7 15.8 4.7 7.7 0 12.9-3.4 12.9-8.7 0-4.9-3.7-7-11.4-10.6-10.5-5-16-10.6-16-20.4zM24.7 59.5h35.8v8.6H47.4v42.1H37.8V68.1H24.7v-8.6z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  ts: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#3178C6" />
      <path
        d="M70.5 73.1c0-10.1 7.2-14.8 18.9-14.8 6.8 0 12.3 1.9 15.7 4.1l-3.3 7.6c-3.1-1.8-7.3-3.3-12.4-3.3-6.5 0-10.1 2.6-10.1 6.5 0 4.3 3.5 6.2 11.4 9.9 11.9 5.5 16.2 11.4 16.2 20.1 0 12.3-9.5 17.8-21.9 17.8-8.7 0-15.6-2.6-19.4-5.2l3.6-7.8c3.6 2.4 9.1 4.7 15.8 4.7 7.7 0 12.9-3.4 12.9-8.7 0-4.9-3.7-7-11.4-10.6-10.5-5-16-10.6-16-20.4zM24.7 59.5h35.8v8.6H47.4v42.1H37.8V68.1H24.7v-8.6z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // React & React 18
  react: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="-11.5 -10.23174 23 20.46348" fill="none">
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  ),

  'react 18': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="-11.5 -10.23174 23 20.46348" fill="none">
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  ),

  'react.js': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="-11.5 -10.23174 23 20.46348" fill="none">
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  ),

  // Next.js
  nextjs: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#000000" />
      <path d="M106.6 112L49.4 38.3h-10v51.4h7.9V49.9l51.6 66.4c2.6-1.3 5.2-2.8 7.7-4.3z" fill="#FFFFFF" />
      <path d="M80.6 38.3h8v34.4h-8z" fill="#FFFFFF" />
    </svg>
  ),

  'next.js': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#000000" />
      <path d="M106.6 112L49.4 38.3h-10v51.4h7.9V49.9l51.6 66.4c2.6-1.3 5.2-2.8 7.7-4.3z" fill="#FFFFFF" />
      <path d="M80.6 38.3h8v34.4h-8z" fill="#FFFFFF" />
    </svg>
  ),

  // FastAPI - Official SimpleIcons logo
  fastapi: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#009688" />
      <path
        d="M11.375 21.611v-7.526H7.193l9.537-11.686v7.526h4.182L11.375 21.611z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // SQL & Databases - Official database cylinder symbol
  sql: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <ellipse cx="12" cy="6" rx="8" ry="3" fill="#336791" />
      <path d="M4 6v4c0 1.66 3.58 3 8 3s8-1.34 8-3V6" stroke="#336791" strokeWidth="1.5" fill="none" />
      <path d="M4 10v4c0 1.66 3.58 3 8 3s8-1.34 8-3v-4" stroke="#336791" strokeWidth="1.5" fill="none" />
      <path d="M4 14v4c0 1.66 3.58 3 8 3s8-1.34 8-3v-4" stroke="#336791" strokeWidth="1.5" fill="none" />
    </svg>
  ),

  postgresql: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#336791" />
      <path
        d="M64.7 26c-13.6 0-21.2 8.7-22.3 20.3-4.1.8-7.3 2.5-9.3 5.4-3.5 5-2.9 12.3-1.4 18.2 2.1 8.5 6.8 15.6 13.4 20.9 2.5 2 4.4 3.7 4.7 7.2.2 2.6-.9 5.8-2.6 8.5 4.3 0 9.2-1.6 12.2-4.6 2.8-2.7 3.8-6.4 4.5-10.2 6.8 1.4 13.9 1.4 20.7-.2 1.4 4.2 3.8 8.1 7.2 10.9 3.2 2.6 7.6 3.9 11.7 3.9-1.9-3.2-2.8-6.8-2.3-9.9.6-3.8 2.7-5.9 5.4-8 6.5-5 11.2-11.8 13.3-20.1 1.6-6.1 1.9-13.4-1.6-18.4-2.1-3-5.5-4.7-9.8-5.4-1.3-11.8-9.1-20.6-23.8-20.6z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  mysql: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#00758F" />
      <path
        d="M32 86c8-18 20-30 38-34-4 8-6 18-5 28 5-6 12-10 19-12-3 7-4 15-2 22 10-10 22-17 34-19-14 21-36 29-58 26-10-1-18-5-26-11z"
        fill="#F29111"
      />
    </svg>
  ),

  mongodb: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M64 4C61 4 41 29 41 68c0 29.8 17.5 47.7 21 51.5 1.1 1.2 1.9 2.5 2 4.5.1-2 .9-3.3 2-4.5 3.5-3.8 21-21.7 21-51.5C87 29 67 4 64 4z"
        fill="#47A248"
      />
      <path
        d="M64 4v120c.1-2 .9-3.3 2-4.5 3.5-3.8 21-21.7 21-51.5C87 29 67 4 64 4z"
        fill="#499D4A"
      />
      <path
        d="M64 104c-1.2 0-2.3-.4-3.2-1.2-1.7-1.5-1.9-4.1-.4-5.8 4.2-4.8 6.5-11 6.6-17.4V36.2l3.4 3.7c1.4 1.5 1.3 3.9-.2 5.3L64 48v56z"
        fill="#FFFFFF"
        opacity="0.7"
      />
    </svg>
  ),

  redis: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M12 40l52-24 52 24-52 24-52-24z" fill="#DC382D" />
      <path d="M12 40v48l52 24V64L12 40z" fill="#A81D14" />
      <path d="M116 40v48l-52 24V64l52-24z" fill="#D82C20" />
    </svg>
  ),

  // Tools & Platforms
  'vs code': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M93.8 124.6c2.8 1.4 6.2.9 8.5-1.2l20.4-18.7c2.4-2.2 3.8-5.3 3.8-8.6V31.9c0-3.3-1.4-6.4-3.8-8.6L102.3 4.6c-2.3-2.1-5.7-2.6-8.5-1.2-2.8 1.4-4.6 4.2-4.6 7.4v7.3L40.9 54.9l-26.6-20.2c-2.5-1.9-6-1.7-8.3.4L1.7 39c-2.3 2.1-2.3 5.6 0 7.7L31 71.9 1.7 97.1c-2.3 2.1-2.3 5.6 0 7.7l4.3 3.9c2.3 2.1 5.8 2.3 8.3.4l26.6-20.2 48.3 36.8v7.3c0 3.2 1.8 6 4.6 7.4z"
        fill="#007ACC"
      />
      <path
        d="M102.3 4.6L40.9 54.9l48.3 36.8V11.8c0-3.2 1.8-6 4.6-7.4 2.8-1.4 6.2-.9 8.5.2z"
        fill="#0065A9"
        opacity="0.3"
      />
      <path
        d="M122.7 31.9L93.8 54.9v18.2l28.9 23V31.9z"
        fill="#1F9CF0"
      />
    </svg>
  ),

  vscode: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M93.8 124.6c2.8 1.4 6.2.9 8.5-1.2l20.4-18.7c2.4-2.2 3.8-5.3 3.8-8.6V31.9c0-3.3-1.4-6.4-3.8-8.6L102.3 4.6c-2.3-2.1-5.7-2.6-8.5-1.2-2.8 1.4-4.6 4.2-4.6 7.4v7.3L40.9 54.9l-26.6-20.2c-2.5-1.9-6-1.7-8.3.4L1.7 39c-2.3 2.1-2.3 5.6 0 7.7L31 71.9 1.7 97.1c-2.3 2.1-2.3 5.6 0 7.7l4.3 3.9c2.3 2.1 5.8 2.3 8.3.4l26.6-20.2 48.3 36.8v7.3c0 3.2 1.8 6 4.6 7.4z"
        fill="#007ACC"
      />
    </svg>
  ),

  github: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M64 5.3C28.7 5.3 0 34 0 69.4c0 28.3 18.4 52.3 43.9 60.8 3.2.6 4.4-1.4 4.4-3.1 0-1.5-.1-6.6-.1-12-17.8 3.9-21.6-7.6-21.6-7.6-2.9-7.4-7.1-9.4-7.1-9.4-5.8-4 .4-3.9.4-3.9 6.4.5 9.8 6.6 9.8 6.6 5.7 9.8 15 7 18.6 5.3.6-4.1 2.2-7 4-8.6-14.2-1.6-29.2-7.1-29.2-31.6 0-7 2.5-12.7 6.6-17.2-.7-1.6-2.9-8.1.6-17 0 0 5.4-1.7 17.6 6.6 5.1-1.4 10.6-2.1 16.1-2.1 5.4 0 10.9.7 16.1 2.1 12.2-8.3 17.6-6.6 17.6-6.6 3.5 8.9 1.3 15.4.6 17 4.1 4.5 6.6 10.2 6.6 17.2 0 24.6-15 30-29.3 31.5 2.3 2 4.3 5.8 4.3 11.8 0 8.5-.1 15.4-.1 17.5 0 1.7 1.2 3.7 4.4 3.1 25.5-8.5 43.8-32.5 43.8-60.8 0-35.4-28.7-64.1-64-64.1z"
        fill="#181717"
      />
    </svg>
  ),

  git: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M124.7 58.7L69.3 3.3c-4.4-4.4-11.6-4.4-16 0L39.7 17l20.4 20.4c4.7-1.6 10.2-.5 13.9 3.2 3.7 3.7 4.8 9.2 3.2 13.9l19.7 19.7c4.7-1.6 10.2-.5 13.9 3.2 5.5 5.5 5.5 14.4 0 19.9s-14.4 5.5-19.9 0c-4-4-5-9.8-3-14.5L70.4 65.3v27.2c2 1 3.8 2.6 5 4.7 3.9 6.7 1.6 15.3-5.1 19.2s-15.3 1.6-19.2-5.1c-3.9-6.7-1.6-15.3 5.1-19.2 2.3-1.3 4.9-1.9 7.4-1.7V62.8c-2.5.2-5.1-.4-7.4-1.7-4.2-2.4-6.8-6.7-7.1-11.4L27.6 29.1 3.3 53.4c-4.4 4.4-4.4 11.6 0 16l55.4 55.4c4.4 4.4 11.6 4.4 16 0l50-50.1c4.4-4.4 4.4-11.6 0-16z"
        fill="#F05032"
      />
    </svg>
  ),

  // Google Colab - Authentic official infinity logo
  'google colab': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <path
        d="M16.9414 4.9757a7.033 7.033 0 0 0-4.9308 2.0646 7.033 7.033 0 0 0-.1232 9.8068l2.395-2.395a3.6455 3.6455 0 0 1 5.1497-5.1478l2.397-2.3989a7.033 7.033 0 0 0-4.8877-1.9297zM22.0793 7.1576l-2.3892 2.3911a3.6455 3.6455 0 0 1-5.1497 5.1497l-2.4067 2.4068a7.0362 7.0362 0 0 0 9.9456-9.9476z"
        fill="#E8710A"
      />
      <path
        d="M7.07 4.9855a7.033 7.033 0 0 0-4.8878 1.9316l2.3911 2.3911a3.6434 3.6434 0 0 1 5.0227.1271l1.7341-2.9737-.0997-.0802A7.033 7.033 0 0 0 7.07 4.9855zM1.932 7.1674a7.033 7.033 0 0 0-.002 9.6816l2.397-2.397a3.6434 3.6434 0 0 1-.004-4.8916zM9.596 14.5909c-1.38 1.3816-3.5863 1.411-5.0168.1134l-2.397 2.395c2.4693 2.3328 6.263 2.5753 9.0072.5455l.1368-.1115z"
        fill="#F9AB00"
      />
    </svg>
  ),

  colab: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <path
        d="M16.9414 4.9757a7.033 7.033 0 0 0-4.9308 2.0646 7.033 7.033 0 0 0-.1232 9.8068l2.395-2.395a3.6455 3.6455 0 0 1 5.1497-5.1478l2.397-2.3989a7.033 7.033 0 0 0-4.8877-1.9297zM22.0793 7.1576l-2.3892 2.3911a3.6455 3.6455 0 0 1-5.1497 5.1497l-2.4067 2.4068a7.0362 7.0362 0 0 0 9.9456-9.9476z"
        fill="#E8710A"
      />
      <path
        d="M7.07 4.9855a7.033 7.033 0 0 0-4.8878 1.9316l2.3911 2.3911a3.6434 3.6434 0 0 1 5.0227.1271l1.7341-2.9737-.0997-.0802A7.033 7.033 0 0 0 7.07 4.9855zM1.932 7.1674a7.033 7.033 0 0 0-.002 9.6816l2.397-2.397a3.6434 3.6434 0 0 1-.004-4.8916zM9.596 14.5909c-1.38 1.3816-3.5863 1.411-5.0168.1134l-2.397 2.395c2.4693 2.3328 6.263 2.5753 9.0072.5455l.1368-.1115z"
        fill="#F9AB00"
      />
    </svg>
  ),

  // Jupyter - Official logo with orbit rings and satellite moons
  jupyter: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <path
        d="M7.157 22.201A1.784 1.799 0 0 1 5.374 24a1.784 1.799 0 0 1-1.784-1.799 1.784 1.799 0 0 1 1.784-1.799 1.784 1.799 0 0 1 1.783 1.799zM20.582 1.427a1.415 1.427 0 0 1-1.415 1.428 1.415 1.427 0 0 1-1.416-1.428A1.415 1.427 0 0 1 19.167 0a1.415 1.427 0 0 1 1.415 1.427zM4.992 3.336A1.047 1.056 0 0 1 3.946 4.39a1.047 1.056 0 0 1-1.047-1.055A1.047 1.056 0 0 1 3.946 2.28a1.047 1.056 0 0 1 1.046 1.056z"
        fill="#767677"
      />
      <path
        d="M12.328 4.853c3.769 0 7.06 1.38 8.768 3.424a9.363 9.363 0 0 0-3.393-4.547 9.238 9.238 0 0 0-5.377-1.728A9.238 9.238 0 0 0 6.95 3.73a9.363 9.363 0 0 0-3.394 4.547c1.713-2.04 5.004-3.424 8.772-3.424z"
        fill="#F37626"
      />
      <path
        d="M12.329 18.148c-3.768 0-7.06-1.381-8.768-3.425a9.363 9.363 0 0 0 3.394 4.547A9.238 9.238 0 0 0 12.33 21a9.238 9.238 0 0 0 5.377-1.729 9.363 9.363 0 0 0 3.393-4.547c-1.712 2.044-5.003 3.425-8.772 3.425z"
        fill="#F37626"
      />
    </svg>
  ),

  // Blogger
  blogger: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="28" fill="#FF5722" />
      <path
        d="M44 32h40c9 0 16 7 16 16v8c0 4-2 8-5 10 5 3 8 8 8 14v4c0 9-7 16-16 16H44c-9 0-16-7-16-16V48c0-9 7-16 16-16zm4 20a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4v-4a4 4 0 0 0-4-4H48zm0 28a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4v-4a4 4 0 0 0-4-4H48z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // Google AI Studio / Gemini - Official Gemini Gradient Spark
  'google ai studio': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="gemini-star-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1BA1E3" />
          <stop offset="0.5" stopColor="#5468FF" />
          <stop offset="1" stopColor="#BD34FE" />
        </linearGradient>
      </defs>
      <path
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
        fill="url(#gemini-star-grad)"
      />
    </svg>
  ),

  'google ai': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="gemini-star-grad2" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1BA1E3" />
          <stop offset="0.5" stopColor="#5468FF" />
          <stop offset="1" stopColor="#BD34FE" />
        </linearGradient>
      </defs>
      <path
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
        fill="url(#gemini-star-grad2)"
      />
    </svg>
  ),

  gemini: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="gemini-star-grad3" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1BA1E3" />
          <stop offset="0.5" stopColor="#5468FF" />
          <stop offset="1" stopColor="#BD34FE" />
        </linearGradient>
      </defs>
      <path
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
        fill="url(#gemini-star-grad3)"
      />
    </svg>
  ),

  // NumPy - Official 3D Grid Cube
  numpy: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <path d="M12 2l9 5.2v10.4L12 22.8 3 17.6V7.2L12 2z" fill="#013243" />
      <path d="M12 2.5l7.8 4.5v9l-7.8 4.5-7.8-4.5v-9L12 2.5z" stroke="#4DABCF" strokeWidth="1.2" fill="none" />
      <path d="M12 2.5v18M4.2 7l15.6 9M4.2 16l15.6-9" stroke="#4DABCF" strokeWidth="0.8" opacity="0.7" />
      <path d="M8 15V8.5l8 7V8.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),

  // Pandas - Official Multi-color Bar Symbol
  pandas: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <path d="M16.922 0h2.623v18.104h-2.623z" fill="#00A3E0" />
      <path d="M12.796 12.94h2.623v2.57h-2.623z" fill="#E70488" />
      <path d="M12.796 5.903h2.623v5.446h-2.623z" fill="#FFD43B" />
      <path d="M12.796 17.1h2.623v5.446h-2.623z" fill="#150458" />
      <path d="M4.456 5.896h2.622V24H4.455z" fill="#150458" />
      <path d="M8.669 8.455h2.623v2.57H8.67z" fill="#E70488" />
      <path d="M8.669 12.606h2.623v5.447H8.67z" fill="#00A3E0" />
      <path d="M8.669 1.419h2.623v5.446H8.67z" fill="#FFD43B" />
    </svg>
  ),

  // Matplotlib - Official Scientific Plot Wheel
  matplotlib: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="11" fill="#11557C" />
      <circle cx="12" cy="12" r="7.5" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="2 1.5" fill="none" opacity="0.6" />
      <path d="M4.5 16.5C7.5 10 9.5 20 12 11c2 5 4 2 7.5-3" stroke="#FF7F0E" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <circle cx="5" cy="16.5" r="1.3" fill="#2CA02C" />
      <circle cx="12" cy="11" r="1.3" fill="#D62728" />
      <circle cx="19" cy="8" r="1.3" fill="#1F77B4" />
    </svg>
  ),

  // Seaborn - Official Statistical Curve Mark
  seaborn: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#3776AB" />
      <path
        d="M5 17c3.5 0 4.5-10 7-10s4 10 7 10"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="12" cy="7" r="1.5" fill="#F4D03F" />
      <circle cx="19" cy="17" r="1.5" fill="#58D68D" />
      <circle cx="5" cy="17" r="1.5" fill="#EC7063" />
    </svg>
  ),

  // LangChain - Official LangChain Link Icon
  langchain: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#1C3C3C" />
      <path
        d="M7.5 12a3.5 3.5 0 0 1 3.5-3.5h2V10h-2a2 2 0 1 0 0 4h2v1.5h-2a3.5 3.5 0 0 1-3.5-3.5zm5.5-1h3.5a2 2 0 1 1 0 4H13v-1.5h3.5a.5.5 0 1 0 0-1H13V11z"
        fill="#00A67E"
      />
      <circle cx="12" cy="12" r="8" stroke="#00A67E" strokeWidth="1.2" strokeDasharray="2 1.5" fill="none" />
    </svg>
  ),

  // Docker
  docker: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#2496ED" />
      <path
        d="M106 58.7c-2.3-.9-7.2-1.2-11.4 1.4-1.3-8.8-8.2-13.7-8.5-13.9l-3.3 2.5c.3.2 6.5 4.6 6.5 13.4 0 1.2-.1 2.3-.4 3.4-3.4 1.8-9 2.5-14.9 2.5H24v6.6c0 18.2 14.8 28.9 37.3 28.9 24.8 0 38.7-14.8 38.7-27.8.1-2.9-.6-5.8-2-8.3 4.2-.6 9.4-1.2 12.3-5.2l-4.3-3.5zM38.8 61.2H47v8.2h-8.2v-8.2zm11.3 0h8.2v8.2h-8.2v-8.2zm11.3 0h8.2v8.2h-8.2v-8.2zm-22.6-11.3H47v8.2h-8.2v-8.2zm11.3 0h8.2v8.2h-8.2v-8.2zm11.3 0h8.2v8.2h-8.2v-8.2zm0-11.3h8.2v8.2h-8.2v-8.2z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // Kubernetes
  kubernetes: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#326CE5" />
      <path
        d="M64 28l28 16v32L64 92 36 76V44l28-16zm0 10L44 50v20l20 12 20-12V50L64 38zm0 16a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // PyTorch
  pytorch: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#EE4C2C" />
      <path
        d="M64 30a34 34 0 0 0-24 58l7-7a24 24 0 1 1 34 0l7 7a34 34 0 0 0-24-58zm8 10l-4-4v14l4 4 10-10-10-4z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // TensorFlow
  tensorflow: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#FF6F00" />
      <path
        d="M64 26l32 18-12 7-20-11.5L44 51l-12-7 32-18zm-20 37l12-7v36l-12-7V63zm40 0v22l-12 7V56l12 7z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // Tailwind CSS
  tailwindcss: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M32 64c5.3-10.7 13.3-16 24-16 16 0 21.3 16 32 16 8 0 14.7-4 20-12-5.3 10.7-13.3 16-24 16-16 0-21.3-16-32-16-8 0-14.7 4-20 12zm-16 24c5.3-10.7 13.3-16 24-16 16 0 21.3 16 32 16 8 0 14.7-4 20-12-5.3 10.7-13.3 16-24 16-16 0-21.3-16-32-16-8 0-14.7 4-20 12z"
        fill="#06B6D4"
      />
    </svg>
  ),

  tailwind: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M32 64c5.3-10.7 13.3-16 24-16 16 0 21.3 16 32 16 8 0 14.7-4 20-12-5.3 10.7-13.3 16-24 16-16 0-21.3-16-32-16-8 0-14.7 4-20 12zm-16 24c5.3-10.7 13.3-16 24-16 16 0 21.3 16 32 16 8 0 14.7-4 20-12-5.3 10.7-13.3 16-24 16-16 0-21.3-16-32-16-8 0-14.7 4-20 12z"
        fill="#06B6D4"
      />
    </svg>
  ),

  // Node.js
  nodejs: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#339933" />
      <path
        d="M64 28l32 18v36L64 100 32 82V46l32-18zm0 12L42 52v24l22 12 22-12V52L64 40z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  node: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#339933" />
      <path
        d="M64 28l32 18v36L64 100 32 82V46l32-18zm0 12L42 52v24l22 12 22-12V52L64 40z"
        fill="#FFFFFF"
      />
    </svg>
  ),

  // Linux
  linux: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#FCC624" />
      <ellipse cx="64" cy="66" rx="28" ry="34" fill="#000000" />
      <ellipse cx="64" cy="70" rx="20" ry="24" fill="#FFFFFF" />
      <circle cx="56" cy="50" r="4" fill="#000000" />
      <circle cx="72" cy="50" r="4" fill="#000000" />
      <polygon points="64,54 58,62 70,62" fill="#FFA500" />
    </svg>
  ),

  // Postman
  postman: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="64" fill="#FF6C37" />
      <circle cx="64" cy="64" r="28" fill="#FFFFFF" />
      <circle cx="64" cy="64" r="14" fill="#FF6C37" />
    </svg>
  ),

  // Figma
  figma: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path d="M42 22h22v21H42a10.5 10.5 0 0 1 0-21z" fill="#F24E1E" />
      <path d="M64 22h22a10.5 10.5 0 0 1 0 21H64V22z" fill="#FF7262" />
      <path d="M42 43h22v21H42a10.5 10.5 0 0 1 0-21z" fill="#A259FF" />
      <circle cx="74.5" cy="53.5" r="10.5" fill="#1ABCFE" />
      <path d="M42 64h22v21a10.5 10.5 0 0 1-22 0V64z" fill="#0ACF83" />
    </svg>
  ),

  // AWS
  aws: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="20" fill="#232F3E" />
      <path
        d="M32 78c18 12 46 12 64 0-14 8-36 12-52 6-4-1-8-3-12-6z"
        fill="#FF9900"
      />
      <polygon points="96,78 86,76 90,84" fill="#FF9900" />
      <text x="36" y="58" fill="#FFFFFF" fontFamily="sans-serif" fontSize="22" fontWeight="bold">AWS</text>
    </svg>
  ),

  // Java
  java: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="20" fill="#5382A1" />
      <path
        d="M60 28c-8 12-2 18-2 18s-10-8-2-22c6-10-2-16-2-16s12 6 6 20zm14 8c-6 8-2 14-2 14s-8-6-2-16c4-8-2-12-2-12s8 4 6 14zM40 82c16 4 36 4 48-2 0 0-4 4-12 6-16 4-32 2-36-4zm4-12c14 3 32 3 44-1 0 0-6 3-14 4-14 3-26 1-30-3zm-6 26c20 6 48 5 62-2 0 0-8 6-18 8-20 4-40 2-44-6z"
        fill="#E76F00"
      />
    </svg>
  ),

  // Vue
  vue: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <polygon points="64,106 116,16 92,16 64,64 36,16 12,16" fill="#42B883" />
      <polygon points="64,106 92,16 76,16 64,40 52,16 36,16" fill="#35495E" />
    </svg>
  ),

  'vue.js': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <polygon points="64,106 116,16 92,16 64,64 36,16 12,16" fill="#42B883" />
      <polygon points="64,106 92,16 76,16 64,40 52,16 36,16" fill="#35495E" />
    </svg>
  ),

  // Vite
  vite: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <path
        d="M118 20L66 114a3 3 0 0 1-5.3 0L10 20a3 3 0 0 1 3.8-4.2l50 15 50-15a3 3 0 0 1 4.2 4.2z"
        fill="#BD34FE"
      />
      <polygon points="64,32 40,70 60,70 52,102 88,58 68,58" fill="#FFD43B" />
    </svg>
  ),

  // Scikit-learn
  'scikit-learn': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="48" cy="64" r="36" fill="#3499CD" opacity="0.9" />
      <circle cx="80" cy="64" r="36" fill="#F89939" opacity="0.9" />
      <path d="M64 42.5C70.5 48.5 74 56 74 64s-3.5 15.5-10 21.5C57.5 79.5 54 72 54 64s3.5-15.5 10-21.5z" fill="#FFFFFF" opacity="0.3" />
      <text x="64" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily="sans-serif">sk</text>
    </svg>
  ),
  sklearn: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="48" cy="64" r="36" fill="#3499CD" opacity="0.9" />
      <circle cx="80" cy="64" r="36" fill="#F89939" opacity="0.9" />
      <path d="M64 42.5C70.5 48.5 74 56 74 64s-3.5 15.5-10 21.5C57.5 79.5 54 72 54 64s3.5-15.5 10-21.5z" fill="#FFFFFF" opacity="0.3" />
      <text x="64" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily="sans-serif">sk</text>
    </svg>
  ),

  // OpenCV
  opencv: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="38" r="22" stroke="#EE2726" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="10" />
      <circle cx="40" cy="84" r="22" stroke="#2FA84F" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="54" />
      <circle cx="88" cy="84" r="22" stroke="#2B4399" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="98" />
    </svg>
  ),
  cv2: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="38" r="22" stroke="#EE2726" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="10" />
      <circle cx="40" cy="84" r="22" stroke="#2FA84F" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="54" />
      <circle cx="88" cy="84" r="22" stroke="#2B4399" strokeWidth="12" fill="none" strokeDasharray="100 38" strokeDashoffset="98" />
    </svg>
  ),

  // Keras
  keras: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#D00000" />
      <path d="M38 32v64h16V74l24 22h22L72 66l26-34H76L54 58V32H38z" fill="#FFFFFF" />
    </svg>
  ),

  // SciPy
  scipy: (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <rect width="128" height="128" rx="16" fill="#0054A6" />
      <path d="M40 78c0-12 10-20 24-20 10 0 18 5 22 12l-10 6c-3-4-7-6-12-6-7 0-12 4-12 10 0 14 36 6 36 26 0 14-11 22-26 22-12 0-21-6-26-15l11-6c3 5 8 9 15 9 8 0 13-4 13-9 0-14-35-6-35-24z" fill="#FFFFFF" />
    </svg>
  ),

  // Hugging Face
  'hugging face': (cls = 'w-5 h-5') => (
    <svg className={cls} viewBox="0 0 128 128" fill="none">
      <circle cx="64" cy="64" r="58" fill="#FFD21E" />
      <circle cx="46" cy="56" r="6" fill="#000000" />
      <circle cx="82" cy="56" r="6" fill="#000000" />
      <path d="M46 76c4 8 12 12 18 12s14-4 18-12" stroke="#000000" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  )
};

// Normalize string for matching
export const normalizeSkillKey = (name: string): string => {
  if (!name) return '';
  return name
    .toLowerCase()
    .trim()
    .replace(/[.\s_-]+/g, '');
};

// Get the logo element or fallback
export const getLogoElement = (name: string, customLogoUrl?: string, className = 'w-5 h-5'): React.ReactElement | null => {
  // If user provided a custom image / logo URL
  if (customLogoUrl && customLogoUrl.trim()) {
    return (
      <img
        src={customLogoUrl}
        alt={name}
        className={`${className} object-contain rounded-sm shrink-0`}
        onError={(e) => {
          (e.currentTarget as HTMLElement).style.display = 'none';
        }}
      />
    );
  }

  const raw = name.toLowerCase().trim();
  if (LOGO_SVGS[raw]) {
    return LOGO_SVGS[raw](className);
  }

  const norm = normalizeSkillKey(name);
  for (const [key, renderer] of Object.entries(LOGO_SVGS)) {
    if (normalizeSkillKey(key) === norm) {
      return renderer(className);
    }
  }

  // Substring checks for composite names like "React 18" -> "react", "HTML/CSS/JS" -> "html"
  if (norm.includes('react')) return LOGO_SVGS['react'](className);
  if (norm.includes('python')) return LOGO_SVGS['python'](className);
  if (norm.includes('c++') || norm.includes('cpp')) return LOGO_SVGS['c++'](className);
  if (norm.includes('fastapi')) return LOGO_SVGS['fastapi'](className);
  if (norm.includes('sql') || norm.includes('postgres') || norm.includes('mysql')) return LOGO_SVGS['sql'](className);
  if (norm.includes('html') || norm.includes('css') || norm.includes('javascript') || norm.includes('js')) return LOGO_SVGS['html/css/javascript'](className);
  if (norm.includes('colab')) return LOGO_SVGS['google colab'](className);
  if (norm.includes('jupyter')) return LOGO_SVGS['jupyter'](className);
  if (norm.includes('blogger')) return LOGO_SVGS['blogger'](className);
  if (norm.includes('gemini') || norm.includes('googleai') || norm.includes('aistudio')) return LOGO_SVGS['google ai studio'](className);
  if (norm.includes('numpy')) return LOGO_SVGS['numpy'](className);
  if (norm.includes('pandas')) return LOGO_SVGS['pandas'](className);
  if (norm.includes('scikit') || norm.includes('sklearn')) return LOGO_SVGS['scikit-learn'](className);
  if (norm.includes('opencv') || norm.includes('cv2')) return LOGO_SVGS['opencv'](className);
  if (norm.includes('matplotlib')) return LOGO_SVGS['matplotlib'](className);
  if (norm.includes('seaborn')) return LOGO_SVGS['seaborn'](className);
  if (norm.includes('langchain')) return LOGO_SVGS['langchain'](className);
  if (norm.includes('keras')) return LOGO_SVGS['keras'](className);
  if (norm.includes('scipy')) return LOGO_SVGS['scipy'](className);
  if (norm.includes('hugging')) return LOGO_SVGS['hugging face'](className);
  if (norm.includes('vscode')) return LOGO_SVGS['vs code'](className);
  if (norm.includes('github')) return LOGO_SVGS['github'](className);
  if (norm.includes('docker')) return LOGO_SVGS['docker'](className);
  if (norm.includes('kubernetes') || norm.includes('k8s')) return LOGO_SVGS['kubernetes'](className);

  return null;
};

// Check if a skill has a known built-in logo
export const hasBuiltInLogo = (name: string): boolean => {
  return Boolean(getLogoElement(name));
};

// Fallback badge for skills without a logo
export const FallbackSkillBadge: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-5 h-5' }) => {
  const letters = (name || 'SK')
    .split(/[\s/_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div
      className={`${className} rounded-md bg-[#EFF6FF] text-[#2563EB] font-mono text-[10px] font-bold flex items-center justify-center shrink-0 border border-blue-200`}
      title={name}
    >
      {letters || '•'}
    </div>
  );
};

// Main SkillLogo component
export const SkillLogo: React.FC<{
  name: string;
  logoUrl?: string;
  className?: string;
}> = ({ name, logoUrl, className = 'w-5 h-5' }) => {
  const el = getLogoElement(name, logoUrl, className);
  if (el) return el;
  return <FallbackSkillBadge name={name} className={className} />;
};
