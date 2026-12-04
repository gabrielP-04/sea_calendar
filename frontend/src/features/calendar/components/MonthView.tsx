import type { SEAEvent } from '../../../types/event';
import { getClubPastel } from '../../../config/clubs';

interface MonthViewProps {
  events: SEAEvent[];
  month: Date; // any date in the target month
  onEventClick: (event: SEAEvent) => void;
}

const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function getMonthGrid(month: Date): (Date | null)[][] {
  const year  = month.getFullYear();
  const mon   = month.getMonth();
  const first = new Date(year, mon, 1);
  const last  = new Date(year, mon + 1, 0);

  // Monday-first: getDay() returns 0=Sun, adjust to Mon=0
  const startDow = (first.getDay() + 6) % 7; // Mon=0 … Sun=6
  const totalCells = Math.ceil((startDow + last.getDate()) / 7) * 7;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startDow + 1;
    if (dayNum < 1 || dayNum > last.getDate()) {
      cells.push(null);
    } else {
      cells.push(new Date(year, mon, dayNum));
    }
  }

  // Split into weeks
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

function fmt(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function MonthView({ events, month, onEventClick }: MonthViewProps) {
  const today = new Date();
  const weeks = getMonthGrid(month);

  return (
    <div className="flex flex-col w-full">
      {/* Day name headers */}
      <div className="grid grid-cols-7 border-b border-purple-100">
        {DAY_NAMES.map((name) => (
          <div key={name} className="py-2 text-center text-xs font-bold uppercase tracking-wider text-gray-400">
            {name}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7" style={{ minHeight: 110 }}>
          {week.map((day, di) => {
            const isToday  = day ? isSameDay(day, today) : false;
            const isOtherM = day === null;
            const dayEvents = day
              ? events.filter((e) => isSameDay(new Date(e.startDate), day))
              : [];

            return (
              <div
                key={di}
                className={`relative min-h-[110px] p-1.5 border-t border-r border-purple-100
                  ${di === 0 ? 'border-l border-purple-100' : ''}
                  ${isToday ? 'bg-violet-50/40' : isOtherM ? 'bg-gray-50/30' : 'bg-white/0'}`}
              >
                {/* Day number */}
                {day && (
                  <div className="flex justify-end mb-1">
                    <span
                      className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full
                        ${isToday ? 'bg-violet-600 text-white' : 'text-gray-500'}`}
                    >
                      {day.getDate()}
                    </span>
                  </div>
                )}

                {/* Events */}
                <div className="flex flex-col gap-0.5">
                  {dayEvents.slice(0, 3).map((ev) => {
                    const pastel = getClubPastel(ev.club);
                    return (
                      <button
                        key={ev.id}
                        onClick={() => onEventClick(ev)}
                        className="w-full text-left rounded-md px-1.5 py-0.5 text-[11px] font-semibold truncate
                          cursor-pointer transition-all hover:opacity-80 hover:-translate-y-px"
                        style={{
                          backgroundColor: pastel.bg,
                          color:           pastel.text,
                          borderLeft:      `3px solid ${pastel.border}`,
                          boxShadow:       '0 1px 3px rgba(0,0,0,0.06)',
                        }}
                        title={`${fmt(new Date(ev.startDate))} ${ev.title}`}
                      >
                        <span className="opacity-60 mr-1 text-[10px]">{fmt(new Date(ev.startDate))}</span>
                        {ev.title}
                      </button>
                    );
                  })}
                  {dayEvents.length > 3 && (
                    <span className="text-[10px] text-gray-400 pl-1 font-medium">
                      +{dayEvents.length - 3} más
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
