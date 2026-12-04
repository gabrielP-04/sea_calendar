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
const HOUR_PX    = 64; // px per hour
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

function getNowTopPx(): number {
  const now = new Date();
  const mins = (now.getHours() - HOUR_START) * 60 + now.getMinutes();
  return (mins / 60) * HOUR_PX;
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

function layoutEvents(events: SEAEvent[]): EventBlock[] {
  if (events.length === 0) return [];

  const sorted = [...events].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  // Simple column assignment: greedy
  const cols: Date[] = []; // tracks end time of last event in each col
  const blocks: EventBlock[] = sorted.map((ev) => {
    const start = new Date(ev.startDate);
    const end   = new Date(ev.endDate);
    const startMins = (start.getHours() - HOUR_START) * 60 + start.getMinutes();
    const endMins   = (end.getHours()   - HOUR_START) * 60 + end.getMinutes();
    const topPx    = (startMins / 60) * HOUR_PX;
    const heightPx = Math.max(((endMins - startMins) / 60) * HOUR_PX, 24);

    let col = cols.findIndex((colEnd) => colEnd <= start);
    if (col === -1) col = cols.length;
    cols[col] = end;

    return { event: ev, topPx, heightPx, col, cols: 1 };
  });

  // Set cols count per block based on max simultaneous
  const totalCols = cols.length;
  return blocks.map((b) => ({ ...b, cols: totalCols }));
}

export function WeekView({ events, weekStart, onEventClick }: WeekViewProps) {
  const days      = getWeekDays(weekStart);
  const today     = new Date();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowPx, setNowPx] = useState(getNowTopPx);
  const [nowTime, setNowTime] = useState(() => fmtTime(new Date()));

  // Auto-scroll to current time on mount
  useEffect(() => {
    if (scrollRef.current) {
      const target = Math.max(0, getNowTopPx() - 80);
      scrollRef.current.scrollTop = target;
    }
  }, []);

  // Update now indicator every minute
  useEffect(() => {
    const id = setInterval(() => {
      setNowPx(getNowTopPx());
      setNowTime(fmtTime(new Date()));
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const totalHeight = HOURS.length * HOUR_PX;
  const isToday = (d: Date) => isSameDay(d, today);
  const showNow = new Date().getHours() >= HOUR_START && new Date().getHours() < HOUR_END;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Day headers */}
      <div className="flex border-b-2 border-purple-200 bg-white/50">
        {/* Time gutter */}
        <div className="w-14 shrink-0" />
        {days.map((day, i) => {
          const active = isToday(day);
          return (
            <div key={i} className="flex-1 text-center py-2 border-l border-purple-200">
              <p className={`text-xs font-bold uppercase tracking-wider ${active ? 'text-violet-600' : 'text-gray-400'}`}>
                {DAY_NAMES[day.getDay()]}
              </p>
              <div className={`mx-auto mt-0.5 w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold
                ${active ? 'bg-violet-600 text-white' : 'text-gray-700'}`}>
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable body */}
      <div ref={scrollRef} className="flex overflow-y-auto flex-1" style={{ maxHeight: 'calc(100vh - 300px)' }}>
        {/* Time axis */}
        <div className="w-14 shrink-0 relative" style={{ height: totalHeight }}>
          {HOURS.map((h) => (
            <div
              key={h}
              className="absolute right-0 pr-2 text-right"
              style={{ top: (h - HOUR_START) * HOUR_PX - 8, width: '100%' }}
            >
              <span className="text-xs font-semibold text-purple-300">{fmt2(h)}:00</span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        {days.map((day, dayIdx) => {
          const dayEvents = events.filter((e) => isSameDay(new Date(e.startDate), day));
          const blocks    = layoutEvents(dayEvents);
          const active    = isToday(day);

          return (
            <div
              key={dayIdx}
              className={`flex-1 relative border-l border-purple-200 ${active ? 'bg-violet-50/40' : ''}`}
              style={{ height: totalHeight }}
            >
              {/* Hour grid lines */}
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="absolute left-0 right-0 border-t"
                  style={{
                    top: (h - HOUR_START) * HOUR_PX,
                    borderColor: h % 1 === 0 ? '#d8b4fe' : '#ede9fe',
                    borderWidth: '1px',
                  }}
                />
              ))}

              {/* Half-hour lines */}
              {HOURS.map((h) => (
                <div
                  key={`half-${h}`}
                  className="absolute left-0 right-0 border-t border-dashed border-purple-100"
                  style={{ top: (h - HOUR_START) * HOUR_PX + HOUR_PX / 2 }}
                />
              ))}

              {/* Now indicator line */}
              {showNow && active && (
                <div
                  className="absolute left-0 right-0 z-10 pointer-events-none"
                  style={{ top: nowPx }}
                >
                  <div className="h-0.5 bg-violet-600 opacity-80" />
                </div>
              )}

              {/* Events */}
              {blocks.map(({ event, topPx, heightPx, col, cols }) => {
                const pastel = getClubPastel(event.club);
                const colW   = 100 / cols;
                return (
                  <div
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className="absolute rounded-xl cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:-translate-y-px"
                    style={{
                      top:              topPx + 2,
                      height:           heightPx - 4,
                      left:             `${col * colW + 1}%`,
                      width:            `${colW - 2}%`,
                      backgroundColor:  pastel.bg,
                      borderLeft:       `4px solid ${pastel.border}`,
                      boxShadow:        '0 2px 8px rgba(0,0,0,0.08)',
                    }}
                  >
                    <div className="px-2 py-1.5 h-full flex flex-col">
                      <span
                        className="text-[10px] font-semibold leading-none mb-1 opacity-70"
                        style={{ color: pastel.text }}
                      >
                        {fmtTime(new Date(event.startDate))} – {fmtTime(new Date(event.endDate))}
                      </span>
                      <span
                        className="text-xs font-bold leading-tight"
                        style={{ color: pastel.text }}
                      >
                        {event.title}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Now indicator: left label + dot */}
        {showNow && (
          <div
            className="absolute left-0 z-20 pointer-events-none flex items-center"
            style={{ top: nowPx + /* header offset */ 0, width: '56px' }}
          >
            <div className="ml-1 bg-violet-600 text-white text-[9px] font-bold px-1 py-0.5 rounded shadow leading-none">
              {nowTime}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
