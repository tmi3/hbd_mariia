import React, { useEffect, useState } from 'react';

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
  if (now.getMonth() === TARGET_MONTH && now.getDate() === TARGET_DAY) {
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

export const BirthdayCountdown: React.FC = () => {
  const [countdown, setCountdown] = useState<CountdownParts>(() => computeCountdown(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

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
    </section>
  );
};
