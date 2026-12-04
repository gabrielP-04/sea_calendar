import { CLUBS } from '../../../config/clubs';

interface ClubFilterProps {
  selected: string[];
  onChange: (selected: string[]) => void;
  subscribedOnly: boolean;
  onSubscribedOnlyChange: (enabled: boolean) => void;
  subscribedClubs: string[];
}

export function ClubFilter({ selected, onChange, subscribedOnly, onSubscribedOnlyChange, subscribedClubs }: ClubFilterProps) {
  const allSelected = selected.length === 0;

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center mb-4">
      <button
        onClick={() => onChange([])}
        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border ${
          allSelected
            ? 'bg-violet-600 text-white border-violet-600'
            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
        }`}
      >
        Todos
      </button>
      <button
        onClick={() => onSubscribedOnlyChange(!subscribedOnly)}
        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border ${
          subscribedOnly
            ? 'bg-violet-600 text-white border-violet-600'
            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
        }`}
        aria-pressed={subscribedOnly}
        title={`${subscribedClubs.length} clubs suscritos`}
      >
        Solo suscritos
      </button>
      {CLUBS.map((club) => {
        const active = selected.includes(club.id);
        return (
          <button
            key={club.id}
            onClick={() => toggle(club.id)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border"
            style={{
              backgroundColor: active ? club.color : 'white',
              borderColor: active ? club.color : '#e5e7eb',
              color: active ? 'white' : '#6b7280',
            }}
          >
            {club.name}
          </button>
        );
      })}
    </div>
  );
}
