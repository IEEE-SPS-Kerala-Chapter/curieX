import { useEffect, useState } from 'react';
import CuriexLogo from './CuriexLogo.jsx';

function computeRemaining(targetMs) {
  const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
  return {
    ended: diffSec <= 0,
    days: Math.floor(diffSec / 86400),
    hours: Math.floor((diffSec % 86400) / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
  };
}

/**
 * Compact, self-contained hero countdown timer.
 * Keeps its 1s interval isolated so the main page never re-renders every second.
 */
export default function HeroCountdown({ targetIso }) {
  const targetMs = Date.parse(targetIso);
  const [timeLeft, setTimeLeft] = useState(() => computeRemaining(targetMs));

  useEffect(() => {
    if (!Number.isFinite(targetMs)) return undefined;
    setTimeLeft(computeRemaining(targetMs));
    const timerId = window.setInterval(() => {
      setTimeLeft(computeRemaining(targetMs));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [targetMs]);

  if (!Number.isFinite(targetMs)) return null;

  if (timeLeft.ended) {
    return (
      <div className="hero-countdown" aria-live="polite">
        <span className="hero-countdown__live"><CuriexLogo variant="inline" ariaLabel="CURIE X" /> IS LIVE</span>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'Hrs', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'Min', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'Sec', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  return (
    <div
      className="hero-countdown"
      aria-label="Countdown to CURIE X"
    >
      {units.map((u, idx) => (
        <div key={u.label} className="hero-countdown__unit">
          <span className="hero-countdown__num">{u.value}</span>
          <span className="hero-countdown__lbl">{u.label}</span>
          {idx < units.length - 1 && (
            <span className="hero-countdown__colon" aria-hidden="true">:</span>
          )}
        </div>
      ))}
    </div>
  );
}
