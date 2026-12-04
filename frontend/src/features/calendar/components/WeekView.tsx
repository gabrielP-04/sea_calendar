import { useEffect, useRef, useState } from 'react';
import type { SEAEvent } from '../../../types/event';
import { getClubPastel } from '../../../config/clubs';

interface WeekViewProps {
  events: SEAEvent[];
  weekStart: Date;
  onEventClick: (event: SEAEvent) => void;
}

const HOUR_START = 7;
const HOUR_END   = 23;
const HOURS      = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i);
const HOUR_PX    = 64;
const DAY_NAMES  = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function getNowPx(): number {
  const now = new Date();
  const mins = (now.getHours() - HOUR_START) * 60 + now.getMinutes();
  return Math.max(0, (mins / 60) * HOUR_PX);
}

function fmt2(n: number) { return String(n).padStart(2, '0'); }
function fmtTime(d: Date) { return `${fmt2(d.getHours())}:${fmt2(d.getMinutes())}`; }

interface EventBlock {
  event: SEAEvent;
  topPx: number;
  heightPx: number;
  col: number;
  cols: number;
}

function layoutEvents(evs: SEAEvent[]): EventBlock[] {
  if (!evs.length) return [];
  const sorted = [...evs].sort((a, b) =>
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
  const colEnds: Date[] = [];
  const blocks = sorted.map((ev) => {
    const start = new Date(ev.startDate);
    const end   = new Date(ev.endDate);
    const startMins = (start.getHours() - HOUR_START) * 60 + start.getMinutes();
    const endMins   = (end.getHours()   - HOUR_START) * 60 + end.getMinutes();
    const topPx    = (startMins / 60) * HOUR_PX;
    const heightPx = Math.max(((endMins - startMins) / 60) * HOUR_PX, 28);
    let col = colEnds.findIndex((e) => e <= start);
    if (col === -1) col = colEnds.length;
    colEnds[col] = end;
    return { event: ev, topPx, heightPx, col, cols: 1 };
  });
  const totalCols = colEnds.length;
  return blocks.map((b) => ({ ...b, cols: totalCols }));
}

export function WeekView({ events, weekStart, onEventClick }: WeekViewProps) {
  const days      = getWeekDays(weekStart);
  const today     = new Date();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowPx, setNowPx] = useState(getNowPx);

  const isInRange = today.getHours() >= HOUR_START && today.getHours() < HOUR_END;
  const isCurrentWeek = days.some((d) => isSameDay(d, today));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = Math.max(0, getNowPx() - 100);
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowPx(getNowPx()), 60_000);
    return () => clearInterval(id);
  }, []);

  const totalHeight = HOURS.length * HOUR_PX;
  const isToday = (d: Date) => isSameDay(d, today);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-purple-100">

      {/* Day headers */}
      <div className="flex bg-white/60 border-b border-purple-100">
        <div className="w-14 shrink-0 border-r border-purple-100" />
        {days.map((day, i) => {
          const active = isToday(day);
          return (
            <div
              key={i}
              className={`flex-1 text-center py-2.5 border-r border-purple-100 last:border-r-0
                ${active ? 'bg-violet-50' : ''}`}
            >
              <p className={`text-[11px] font-bold uppercase tracking-wider
                ${active ? 'text-violet-500' : 'text-gray-400'}`}>
                {DAY_NAMES[day.getDay()]}
              </p>
              <div className={`mx-auto mt-1 w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold
                ${active ? 'bg-violet-600 text-white' : 'text-gray-600'}`}>
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable grid */}
      <div ref={scrollRef} className="flex overflow-y-auto" style={{ maxHeight: 'calc(100vh - 320px)' }}>

        {/* Time axis */}
        <div className="w-14 shrink-0 relative bg-white/40 border-r border-purple-100" style={{ height: totalHeight }}>
          {HOURS.map((h) => (
            <div
              key={h}
              className="absolute w-full flex justify-end pr-2"
              style={{ top: (h - HOUR_START) * HOUR_PX - 8 }}
            >
              <span className="text-[10px] font-semibold text-purple-200 leading-none">
                {fmt2(h)}:00
              </span>
            </div>
          ))}
        </div>

        {/* Grid + columns wrapper — position:relative so now indicator is absolute inside */}
        <div className="flex flex-1 relative">

          {/* Now indicator — spans all columns */}
          {isInRange && isCurrentWeek && (
            <div
              className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
              style={{ top: nowPx }}
            >
              {/* Time bubble */}
              <div className="bg-violet-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-sm leading-none whitespace-nowrap -ml-1 mr-1">
                {fmtTime(today)}
              </div>
              {/* Dot */}
              <div className="w-2 h-2 rounded-full bg-violet-600 shadow shrink-0 -ml-1 mr-0" />
              {/* Line */}
              <div className="flex-1 h-px bg-violet-400 opacity-60" />
            </div>
          )}

          {/* Day columns */}
          {days.map((day, dayIdx) => {
            const dayEvents = events.filter((e) => isSameDay(new Date(e.startDate), day));
            const blocks    = layoutEvents(dayEvents);
            const active    = isToday(day);

            return (
              <div
                key={dayIdx}
                className={`flex-1 relative border-r border-purple-100 last:border-r-0
                  ${active ? 'bg-violet-50/20' : ''}`}
                style={{ height: totalHeight }}
              >
                {/* Hour lines */}
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0"
                    style={{
                      top:         (h - HOUR_START) * HOUR_PX,
                      borderTop:   '1px solid #ede9fe',
                    }}
                  />
                ))}

                {/* Half-hour lines */}
                {HOURS.map((h) => (
                  <div
                    key={`h-${h}`}
                    className="absolute left-0 right-0"
                    style={{
                      top:         (h - HOUR_START) * HOUR_PX + HOUR_PX / 2,
                      borderTop:   '1px dashed #f5f3ff',
                    }}
                  />
                ))}

                {/* Events */}
                {blocks.map(({ event, topPx, heightPx, col, cols }) => {
                  const pastel = getClubPastel(event.club);
                  const w = 100 / cols;
                  return (
                    <div
                      key={event.id}
                      onClick={() => onEventClick(event)}
                      className="absolute rounded-xl cursor-pointer overflow-hidden transition-all
                        hover:shadow-md hover:-translate-y-px z-10"
                      style={{
                        top:             topPx + 2,
                        height:          heightPx - 4,
                        left:            `${col * w + 1}%`,
                        width:           `${w - 2}%`,
                        backgroundColor: pastel.bg,
                        borderLeft:      `4px solid ${pastel.border}`,
                        boxShadow:       '0 1px 6px rgba(0,0,0,0.07)',
                      }}
                    >
                      <div className="px-2 py-1.5 h-full flex flex-col">
                        <span className="text-[10px] font-semibold opacity-60 leading-none mb-1"
                          style={{ color: pastel.text }}>
                          {fmtTime(new Date(event.startDate))} – {fmtTime(new Date(event.endDate))}
                        </span>
                        <span className="text-xs font-bold leading-tight"
                          style={{ color: pastel.text }}>
                          {event.title}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
