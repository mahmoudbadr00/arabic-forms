import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";

import { caretPosition } from "@/utils/mask";

export interface MaskedInputOptions {
  /** Significant characters only, no separators. */
  value: string;
  /** Reduces any text to its significant characters. */
  clean: (text: string) => string;
  /** Adds the separators back. */
  format: (value: string) => string;
  maxLength: number;
  onChange: (value: string) => void;
  /** Sees the raw text first; return true when it was handled (a pasted "+20…"). */
  intercept?: (raw: string) => boolean;
}

export interface MaskedInputBinding {
  ref: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

// Layout effects do nothing on the server, and React 18 warns about them there.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Formats while typing without moving the caret.
 *
 * Reformatting replaces the input's text, which sends the caret to the end. It
 * is put back after the same number of significant characters, so editing the
 * middle of a number behaves like a plain input.
 */
export function useMaskedInput(options: MaskedInputOptions): MaskedInputBinding {
  const { value, clean, format, maxLength, onChange, intercept } = options;

  /**
   * --------------------------------------------------
   *  Variables
   * --------------------------------------------------
   */
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  // A rejected character changes no state, yet the caret still needs restoring.
  const [, refresh] = useReducer((count: number) => count + 1, 0);

  /**
   * --------------------------------------------------
   *  Methods
   * --------------------------------------------------
   */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    refresh();

    if (intercept?.(raw)) {
      caret.current = Number.POSITIVE_INFINITY;
      return;
    }

    caret.current = clean(raw.slice(0, event.target.selectionStart ?? raw.length)).length;
    onChange(clean(raw).slice(0, maxLength));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const { selectionStart: start, selectionEnd: end, value: text } = input;
    if (start === null || start !== end) return;

    // Deleting a separator changes nothing, so step over it to the character.
    let position = start;
    if (event.key === "Backspace") {
      while (position > 0 && clean(text.charAt(position - 1)) === "") position -= 1;
    } else if (event.key === "Delete") {
      while (position < text.length && clean(text.charAt(position)) === "") position += 1;
    }
    if (position !== start) input.setSelectionRange(position, position);
  };

  /**
   * --------------------------------------------------
   *  Mutations
   * --------------------------------------------------
   */
  useBrowserLayoutEffect(() => {
    const input = ref.current;
    const count = caret.current;
    caret.current = null;
    // Safari moves focus to an input whose selection is set, so check first.
    if (count === null || !input || document.activeElement !== input) return;

    const position = caretPosition(input.value, count, clean);
    input.setSelectionRange(position, position);
  });

  return { ref, value: format(value), onChange: handleChange, onKeyDown: handleKeyDown };
}
