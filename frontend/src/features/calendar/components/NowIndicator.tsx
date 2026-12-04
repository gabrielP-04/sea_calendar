import { useEffect, useState } from 'react';

interface NowIndicatorProps {
  /** top offset in px from the start of the timegrid scroll area */
  slotMinTime?: number; // hour, e.g. 7 for 07:00
  slotHeight?: number;  // px per hour
}

function getTopPercent(slotMinHour: number, slotMaxHour: number): number {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const minMinutes = slotMinHour * 60;
  const maxMinutes = slotMaxHour * 60;
  const pct = ((minutes - minMinutes) / (maxMinutes - minMinutes)) * 100;
  return Math.min(Math.max(pct, 0), 100);
}

function formatTime(): string {
  return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function NowIndicator({ slotMinTime = 7, slotHeight = 52 }: NowIndicatorProps) {
  const slotMaxTime = 23;
  const totalSlots = slotMaxTime - slotMinTime; // hours
  const totalHeight = totalSlots * slotHeight;

  const [pct, setPct]   = useState(() => getTopPercent(slotMinTime, slotMaxTime));
  const [time, setTime] = useState(formatTime);

  useEffect(() => {
    const tick = () => {
      setPct(getTopPercent(slotMinTime, slotMaxTime));
      setTime(formatTime());
    };
    const id = setInterval(tick, 30_000); // update every 30s
    return () => clearInterval(id);
  }, [slotMinTime]);

  const topPx = (pct / 100) * totalHeight;

  // Only show if current time is within range
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes < slotMinTime * 60 || nowMinutes > slotMaxTime * 60) return null;

  return (
    <div
      className="absolute left-0 z-20 flex items-center pointer-events-none"
      style={{ top: `${topPx}px`, width: '56px' }}
    >
      {/* Time label bubble */}
      <div className="relative flex flex-col items-center w-full">
        <div
          className="text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-sm leading-none"
          style={{ background: '#7c3aed' }}
        >
          {time}
        </div>
        {/* Dot on the line */}
        <div
          className="w-2.5 h-2.5 rounded-full border-2 border-white shadow mt-0.5"
          style={{ background: '#7c3aed' }}
        />
      </div>
    </div>
  );
}
