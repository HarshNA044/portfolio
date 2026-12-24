import React from 'react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  alignment?: 'left' | 'center';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  alignment = 'left'
}) => {
  return (
    <div className={`mb-12 ${alignment === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl'}`}>
      <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-['Space_Grotesk'] leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base text-zinc-400 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
