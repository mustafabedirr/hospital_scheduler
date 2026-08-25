"use client";

import { useEffect, useLayoutEffect, useState } from "react";

const TYPEWRITER_START_DELAY_MS = 420;
const TYPEWRITER_CHARACTER_DELAY_MS = 42;
const TYPEWRITER_CURSOR_LINGER_MS = 650;
const TYPEWRITER_LOOP_DURATION_MS = 6_000;
const textTokenPattern = /\s+|\S+/g;

type TypewriterHeadingProps = {
  className?: string;
  lines?: string[];
  text: string;
};

export function TypewriterHeading({ className, lines, text }: TypewriterHeadingProps) {
  const [characterCount, setCharacterCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const lineTexts = lines?.length ? lines : [text];
  let renderedCharacterIndex = 0;

  useLayoutEffect(() => {
    setCharacterCount(0);
    setIsComplete(false);
  }, [text]);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) {
      setCharacterCount(text.length);
      setIsComplete(true);
      return;
    }

    const cycleStartTime = Date.now();
    let tickTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const syncVisibleText = () => {
      if (cancelled) return;

      const cycleElapsed = (Date.now() - cycleStartTime) % TYPEWRITER_LOOP_DURATION_MS;
      const typingElapsed = cycleElapsed - TYPEWRITER_START_DELAY_MS;

      const nextCharacterCount = Math.min(
        text.length,
        Math.max(0, Math.floor(typingElapsed / TYPEWRITER_CHARACTER_DELAY_MS) + 1),
      );
      const completionTime =
        TYPEWRITER_START_DELAY_MS +
        text.length * TYPEWRITER_CHARACTER_DELAY_MS +
        TYPEWRITER_CURSOR_LINGER_MS;
      const nextIsComplete = cycleElapsed >= completionTime;

      setCharacterCount((currentCount) =>
        currentCount === nextCharacterCount ? currentCount : nextCharacterCount,
      );
      setIsComplete((currentValue) =>
        currentValue === nextIsComplete ? currentValue : nextIsComplete,
      );

      tickTimer = setTimeout(
        syncVisibleText,
        Math.min(32, TYPEWRITER_LOOP_DURATION_MS - cycleElapsed || 32),
      );
    };

    tickTimer = setTimeout(syncVisibleText, 32);

    return () => {
      cancelled = true;
      if (tickTimer) clearTimeout(tickTimer);
    };
  }, [text]);

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="typewriter-stage">
        <span className="typewriter-reserve">{text}</span>
        <span data-typewriter-text className="typewriter-visible">
          {lineTexts.map((line, lineIndex) => {
            const lineText = lineIndex < lineTexts.length - 1 ? `${line} ` : line;
            const textTokens = lineText.match(textTokenPattern) ?? [];

            return (
              <span className="typewriter-line" data-typewriter-line key={`${line}-${lineIndex}`}>
                {textTokens.map((token, tokenIndex) => (
                  <span className="typewriter-token" key={`${token}-${lineIndex}-${tokenIndex}`}>
                {Array.from(token).map((character) => {
                  const characterIndex = renderedCharacterIndex;
                  renderedCharacterIndex += 1;
                  const isCharacterVisible = characterIndex < characterCount;
                  const isCursorAnchor =
                    !isComplete &&
                    characterCount > 0 &&
                    characterIndex === characterCount - 1;

                  return (
                    <span
                      className="typewriter-character"
                      data-typewriter-character
                      data-typewriter-visible={isCharacterVisible ? "true" : "false"}
                      key={`${character}-${characterIndex}`}
                    >
                      <span className={isCharacterVisible ? undefined : "typewriter-character-hidden"}>
                        {character}
                      </span>
                      {isCursorAnchor ? (
                        <span className="typewriter-cursor typewriter-cursor-centered" />
                      ) : null}
                    </span>
                  );
                })}
              </span>
                ))}
              </span>
            );
          })}
        </span>
      </span>
    </h1>
  );
}
