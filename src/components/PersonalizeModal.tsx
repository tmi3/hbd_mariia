import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface PersonalizeModalProps {
  open: boolean;
  initialName: string;
  initialNote: string;
  defaultNote: string;
  onClose: () => void;
  onApply: (name: string, note: string) => void;
}

export const PersonalizeModal: React.FC<PersonalizeModalProps> = ({
  open,
  initialName,
  initialNote,
  defaultNote,
  onClose,
  onApply,
}) => {
  const [nameInput, setNameInput] = useState(initialName);
  const [noteInput, setNoteInput] = useState(initialNote);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setNameInput(initialName);
      setNoteInput(initialNote);
      setCopyStatus('idle');
    }
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [open, initialName, initialNote]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const trimmedName = nameInput.trim();
  const trimmedNote = noteInput.trim() || defaultNote;

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.search = '';
    if (trimmedNote !== defaultNote) {
      url.searchParams.set('note', trimmedNote);
    }
    url.hash = trimmedName ? `#${encodeURIComponent(trimmedName)}` : '';
    return url.toString();
  };

  const scheduleStatusReset = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleCopyLink = async () => {
    const shareUrl = buildShareUrl();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopyStatus('copied');
        scheduleStatusReset();
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopyStatus(ok ? 'copied' : 'failed');
    } catch {
      setCopyStatus('failed');
    }
    scheduleStatusReset();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(trimmedName, trimmedNote);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07030f]/75 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#ffc971]/25 bg-[#160a2e]/95 p-6 text-left text-[#fff4e0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="personalize-title" className="text-lg font-medium text-[#fff4e0]">
            Personalize Birthday Card
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization dialog"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#c4b5e6] transition-colors hover:bg-white/10 hover:text-[#fff4e0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="recipient-name"
              className="block text-sm font-normal text-[#c4b5e6]"
            >
              Recipient name
            </label>
            <input
              id="recipient-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Layla"
              maxLength={48}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#fff4e0] placeholder:text-[#c4b5e6]/45 focus:border-[#ffc971] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="birthday-note"
                className="block text-sm font-normal text-[#c4b5e6]"
              >
                Birthday message
              </label>
              {noteInput !== defaultNote && (
                <button
                  type="button"
                  onClick={() => setNoteInput(defaultNote)}
                  className="text-xs text-[#ffc971] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
                >
                  Restore default
                </button>
              )}
            </div>
            <textarea
              id="birthday-note"
              rows={4}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              maxLength={420}
              className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-[#fff4e0] placeholder:text-[#c4b5e6]/45 focus:border-[#ffc971] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#fff4e0] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-[#7ee081]" />
                  <span>Link copied</span>
                </>
              ) : copyStatus === 'failed' ? (
                <>
                  <Copy className="h-4 w-4 text-[#ff8fab]" />
                  <span>Copy failed</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#ffc971]" />
                  <span>Copy share link</span>
                </>
              )}
            </button>

            <button
              type="submit"
              className="min-h-[42px] whitespace-nowrap rounded-xl border border-[#ffc971] bg-[#ffc971]/15 px-5 py-2 text-sm font-medium text-[#ffc971] transition-colors hover:bg-[#ffc971]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
            >
              Apply &amp; preview
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
