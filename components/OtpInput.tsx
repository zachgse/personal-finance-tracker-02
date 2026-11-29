"use client";

import clsx from "clsx";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";

// Digits are masked by hand: type="password" would invite password managers
// to save and autofill the individual boxes.
const MASK = "•";

const TONES = {
  default:
    "border-neutral-300 text-black focus:border-black focus-visible:ring-black disabled:opacity-50",
  error: "border-red-500 text-red-500 focus-visible:ring-red-500",
  success: "border-green-500 bg-green-50 text-green-600",
} as const;

interface OtpInputProps {
  length: number;
  disabled?: boolean;
  tone?: keyof typeof TONES;
  describedBy?: string;
  /** Called whenever the user enters digits. */
  onEdit?: () => void;
  /** Called with the full code once every box is filled. */
  onComplete: (code: string) => void;
}

/**
 * Returns the digits of an inserted string, or null if it is not a code that
 * fits. Rejecting avoids spending an attempt on stray autofilled text.
 */
function parseDigits(text: string, maxLength: number): string | null {
  const compact = text.replace(/[\s-]/g, "");
  return /^\d+$/.test(compact) && compact.length <= maxLength ? compact : null;
}

/** Remount (change the `key`) to clear the boxes and focus the first one. */
export default function OtpInput({
  length,
  disabled = false,
  tone = "default",
  describedBy,
  onEdit,
  onComplete,
}: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(() =>
    Array<string>(length).fill(""),
  );
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const focusBox = (index: number) => {
    inputsRef.current[Math.max(0, Math.min(index, length - 1))]?.focus();
  };

  const setDigit = (index: number, digit: string) => {
    setDigits((prev) => prev.map((d, i) => (i === index ? digit : d)));
  };

  const insert = (index: number, text: string) => {
    const code = parseDigits(text, length);
    if (!code) return;
    // A full code always fills from the first box, wherever it was inserted.
    const start = code.length === length ? 0 : index;
    const next = digits.map((digit, i) => code[i - start] ?? digit);
    setDigits(next);
    focusBox(start + code.length);
    onEdit?.();
    if (next.every(Boolean)) onComplete(next.join(""));
  };

  const handleChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const { value } = event.target;
    // Some mobile keyboards delete without a usable Backspace key event.
    if (value === "") setDigit(index, "");
    else insert(index, value.replaceAll(MASK, ""));
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    insert(index, event.clipboardData.getData("text"));
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    switch (event.key) {
      case "Backspace":
        event.preventDefault();
        if (digits[index]) {
          setDigit(index, "");
        } else if (index > 0) {
          setDigit(index - 1, "");
          focusBox(index - 1);
        }
        break;
      case "Delete":
        event.preventDefault();
        setDigit(index, "");
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusBox(index - 1);
        break;
      case "ArrowRight":
        event.preventDefault();
        focusBox(index + 1);
        break;
    }
  };

  return (
    <div
      role="group"
      aria-label={`${length}-digit password`}
      className="flex justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          data-form-type="other"
          aria-label={`Password digit ${index + 1} of ${length}`}
          aria-describedby={describedBy}
          aria-invalid={tone === "error"}
          disabled={disabled}
          value={digit ? MASK : ""}
          onChange={(event) => handleChange(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.target.select()}
          className={clsx(
            "h-14 w-full max-w-12 min-w-0 rounded-md border-2 text-center text-2xl font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed",
            TONES[tone],
          )}
        />
      ))}
    </div>
  );
}
