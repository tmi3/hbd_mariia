import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check } from 'lucide-react';

interface BirthdayCountdownProps {
  recipientName: string;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  targetYear: number;
}

const TARGET_MONTH = 0; // January (0-indexed)
const TARGET_DAY = 12;
const TARGET_HOUR = 9;
const TARGET_MINUTE = 0;

function getNextTargetDate(now: Date): Date {
  const year = now.getFullYear();
  const candidate = new Date(year, TARGET_MONTH, TARGET_DAY, TARGET_HOUR, TARGET_MINUTE, 0, 0);
  // If we're on January 12 after 9:00 AM, treat today as celebration day; otherwise advance to next year
  if (
    now.getMonth() === TARGET_MONTH &&
    now.getDate() === TARGET_DAY
  ) {
    return candidate;
  }
  if (candidate.getTime() <= now.getTime()) {
    return new Date(year + 1, TARGET_MONTH, TARGET_DAY, TARGET_HOUR, TARGET_MINUTE, 0, 0);
  }
  return candidate;
}

function computeCountdown(now: Date): CountdownParts {
  const target = getNextTargetDate(now);
  const diff = target.getTime() - now.getTime();
  const isToday =
    now.getMonth() === TARGET_MONTH &&
    now.getDate() === TARGET_DAY &&
    diff <= 0;

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isToday,
      targetYear: target.getFullYear(),
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isToday: false,
    targetYear: target.getFullYear(),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDateLocal(d: Date): string {
  return (
    d.getFullYear() +
    pad2(d.getMonth() + 1) +
    pad2(d.getDate()) +
    'T' +
    pad2(d.getHours()) +
    pad2(d.getMinutes()) +
    pad2(d.getSeconds())
  );
}

export const BirthdayCountdown: React.FC<BirthdayCountdownProps> = ({ recipientName }) => {
  const [countdown, setCountdown] = useState<CountdownParts>(() => computeCountdown(new Date()));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const titleLabel = useMemo(() => {
    return recipientName.trim() ? `${recipientName.trim()}’s Birthday` : 'Birthday Celebration';
  }, [recipientName]);

  const handleSaveCalendar = () => {
    const target = getNextTargetDate(new Date());
    const end = new Date(target.getTime() + 60 * 60 * 1000);
    const stamp = formatIcsDateLocal(new Date());
    const startStr = formatIcsDateLocal(target);
    const endStr = formatIcsDateLocal(end);
    const summary = titleLabel.replace(/[\r\n,]/g, ' ');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Birthday Celebration//EN',
      'BEGIN:VEVENT',
      `UID:birthday-${target.getFullYear()}-01-12-0900@celebration`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:${summary}`,
      'DESCRIPTION:Save the date for the birthday celebration at 9:00 AM!',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `birthday-january-12-${target.getFullYear()}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  const units = [
    { label: 'Days', value: String(countdown.days) },
    { label: 'Hours', value: pad2(countdown.hours) },
    { label: 'Minutes', value: pad2(countdown.minutes) },
    { label: 'Seconds', value: pad2(countdown.seconds) },
  ];

  return (
    <section
      aria-label="Celebration date and countdown"
      className="countdown-reveal mt-3 flex w-full max-w-[min(90vw,460px)] flex-col items-center gap-3 border-t border-white/10 pt-4"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs tracking-[0.14em] text-[#c4b5e6]">
        <span>January 12, {countdown.targetYear}</span>
        <span aria-hidden="true" className="text-[#ffc971]/60">
          ·
        </span>
        <span>9:00 AM</span>
      </div>

      {countdown.isToday ? (
        <p className="text-sm font-normal tracking-[0.06em] text-[#ffc971]">
          The moment has arrived
        </p>
      ) : (
        <div
          className="grid w-full max-w-[360px] grid-cols-4 gap-3"
          role="timer"
          aria-live="off"
        >
          {units.map((unit) => (
            <div key={unit.label} className="flex flex-col items-center">
              <span
                key={`${unit.label}-${unit.value}`}
                className="digit-tick text-[clamp(22px,5.5vw,30px)] font-light leading-none text-[#fff4e0] tabular-nums"
              >
                {unit.value}
              </span>
              <span className="mt-1.5 text-[11px] tracking-[0.1em] text-[#c4b5e6]/80">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleSaveCalendar}
        className="mt-0.5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#fff4e0] backdrop-blur-sm transition-colors hover:border-[#ffc971]/50 hover:bg-[#ffc971]/12 hover:text-[#ffc971] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
      >
        {saved ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#7ee081]" />
            <span>Saved to calendar</span>
          </>
        ) : (
          <>
            <CalendarPlus className="h-3.5 w-3.5 text-[#ffc971]" />
            <span>Add to calendar</span>
          </>
        )}
      </button>
    </section>
  );
};
