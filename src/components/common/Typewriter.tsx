import React, { useState, useEffect } from 'react';

interface TypewriterProps {
  words: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseTime?: number;
  className?: string;
  cursorChar?: string;
}

/**
 * Animated typewriter effect cycling through multiple phrases.
 * Accessible for screen readers via aria-label.
 */
export const Typewriter: React.FC<TypewriterProps> = ({
  words = [],
  typingSpeed = 50,
  deletingSpeed = 30,
  pauseTime = 2400,
  className = '',
  cursorChar = '▍'
}) => {
  const [wordIdx, setWordIdx] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const cleanWords = words.filter(Boolean);
  const fullText = cleanWords[wordIdx % (cleanWords.length || 1)] || '';

  const isLong = fullText.length > 50;
  const activeTypingSpeed = isLong ? Math.max(16, Math.floor(typingSpeed * 0.42)) : typingSpeed;
  const activeDeletingSpeed = isLong ? Math.max(8, Math.floor(deletingSpeed * 0.35)) : deletingSpeed;
  const activePauseTime = isLong ? Math.max(pauseTime, 3600) : pauseTime;

  useEffect(() => {
    if (!cleanWords.length) return;

    let timeout: any;

    if (!isDeleting) {
      if (currentText.length < fullText.length) {
        timeout = setTimeout(() => {
          setCurrentText(fullText.slice(0, currentText.length + 1));
        }, activeTypingSpeed);
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, activePauseTime);
      }
    } else {
      if (currentText.length > 0) {
        timeout = setTimeout(() => {
          setCurrentText(fullText.slice(0, currentText.length - 1));
        }, activeDeletingSpeed);
      } else {
        setIsDeleting(false);
        setWordIdx((prev) => (prev + 1) % cleanWords.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, wordIdx, fullText, cleanWords.length, activeTypingSpeed, activeDeletingSpeed, activePauseTime]);

  if (!cleanWords.length) return null;

  return (
    <span className={`hero-typewriter-wrapper ${className}`} aria-label={fullText}>
      <span aria-hidden="true">{currentText}</span>
      <span className="hero-type-cursor" aria-hidden="true">
        {cursorChar}
      </span>
    </span>
  );
};

interface TypeOnceProps {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  cursorChar?: string;
}

/**
 * Types out a single passage (such as a bio or paragraph) character by character.
 */
export const TypeOnce: React.FC<TypeOnceProps> = ({
  text = '',
  speed = 18,
  delay = 200,
  className = '',
  cursorChar = '▍'
}) => {
  const [display, setDisplay] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!text) {
      setDisplay('');
      setCompleted(true);
      return;
    }

    let idx = 0;
    let interval: any;

    const startTimer = setTimeout(() => {
      interval = setInterval(() => {
        idx++;
        setDisplay(text.slice(0, idx));
        if (idx >= text.length) {
          clearInterval(interval);
          setCompleted(true);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(startTimer);
      if (interval) clearInterval(interval);
    };
  }, [text, speed, delay]);

  return (
    <span className={`hero-type-once ${className}`} aria-label={text}>
      <span aria-hidden="true">{display}</span>
      {!completed && (
        <span className="hero-type-cursor" aria-hidden="true">
          {cursorChar}
        </span>
      )}
    </span>
  );
};
