"use client";

import { useEffect, useState } from "react";

const TYPEWRITER_START_DELAY_MS = 420;
const TYPEWRITER_CHARACTER_DELAY_MS = 42;
const TYPEWRITER_CURSOR_LINGER_MS = 650;

type TypewriterHeadingProps = {
  className?: string;
  text: string;
};

export function TypewriterHeading({ className, text }: TypewriterHeadingProps) {
  const [characterCount, setCharacterCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) {
      setCharacterCount(text.length);
      setIsComplete(true);
      return;
    }

    let currentCharacter = 0;
    let characterTimer: ReturnType<typeof setTimeout> | undefined;
    let completionTimer: ReturnType<typeof setTimeout> | undefined;

    const typeNextCharacter = () => {
      currentCharacter += 1;
      setCharacterCount(currentCharacter);

      if (currentCharacter < text.length) {
        characterTimer = setTimeout(typeNextCharacter, TYPEWRITER_CHARACTER_DELAY_MS);
        return;
      }

      completionTimer = setTimeout(
        () => setIsComplete(true),
        TYPEWRITER_CURSOR_LINGER_MS,
      );
    };

    characterTimer = setTimeout(typeNextCharacter, TYPEWRITER_START_DELAY_MS);

    return () => {
      if (characterTimer) clearTimeout(characterTimer);
      if (completionTimer) clearTimeout(completionTimer);
    };
  }, [text]);

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="typewriter-stage">
        <span className="typewriter-reserve">{text}</span>
        <span className="typewriter-visible">
          <span data-typewriter-text>{text.slice(0, characterCount)}</span>
          {!isComplete ? <span className="typewriter-cursor" /> : null}
        </span>
      </span>
    </h1>
  );
}
