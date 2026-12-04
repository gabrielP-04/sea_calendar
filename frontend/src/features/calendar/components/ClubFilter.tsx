import { CLUBS } from '../../../config/clubs';

interface ClubFilterProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function ClubFilter({ selected, onChange }: ClubFilterProps) {
  const allSelected = selected.length === 0;

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium text-gray-600 mr-1">Clubs:</span>

      <button
        onClick={() => onChange([])}
        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
          allSelected
            ? 'bg-gray-800 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        Todos
      </button>

      {CLUBS.map((club) => {
        const active = selected.includes(club.id);
        return (
          <button
            key={club.id}
            onClick={() => toggle(club.id)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border-2`}
            style={{
              borderColor: club.color,
              backgroundColor: active ? club.color : 'transparent',
              color: active ? '#fff' : club.color,
            }}
          >
            {club.name}
          </button>
        );
      })}
    </div>
  );
}
