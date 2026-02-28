"use client";
import React from 'react';
import { Bath, DoorOpen, User, MinusSquare } from 'lucide-react';

interface Cell {
  type: 'seat' | 'empty' | 'toilet' | 'door' | 'driver' | 'aisle';
  label?: string;
}

interface Layout {
  rows: number;
  cols: number;
  grid: Cell[][];
}

interface SeatLayoutEditorProps {
  layout: Layout;
  onChange: (newLayout: Layout) => void;
}

export default function SeatLayoutEditor({ layout, onChange }: SeatLayoutEditorProps) {
  const { rows, cols, grid } = layout;

  const updateCell = (r: number, c: number) => {
    const newGrid: Cell[][] = [...grid.map((row: Cell[]) => [...row])];
    const currentType = newGrid[r][c]?.type || 'empty';

    let nextType: Cell['type'] = 'empty';
    if (currentType === 'empty') nextType = 'seat';
    else if (currentType === 'seat') nextType = 'aisle';
    else if (currentType === 'aisle') nextType = 'toilet';
    else if (currentType === 'toilet') nextType = 'door';
    else if (currentType === 'door') nextType = 'driver';

    let label = '';
    if (nextType === 'seat') {
      label = `${r + 1}${String.fromCharCode(65 + c)}`;
    }

    newGrid[r][c] = { type: nextType, label };
    onChange({ ...layout, grid: newGrid });
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex flex-wrap gap-3 mb-6 bg-zinc-100 p-4 rounded-2xl border-2 border-black w-full justify-center">
        {[
          { type: 'seat', color: 'bg-green-400', label: 'Kursi' },
          { type: 'aisle', color: 'bg-zinc-200', label: 'Lorong' },
          { type: 'toilet', color: 'bg-blue-400', label: 'Toilet' },
          { type: 'door', color: 'bg-zinc-400', label: 'Pintu' },
          { type: 'driver', color: 'bg-zinc-900', label: 'Supir' },
        ].map((item) => (
          <div key={item.type} className="flex items-center gap-2 text-[9px] font-black uppercase">
            <div className={`w-4 h-4 ${item.color} border border-black rounded-sm`}></div>
            {item.label}
          </div>
        ))}
      </div>

      <div className="bg-white border-4 border-black p-6 rounded-4xl shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] w-full overflow-x-auto">
        {/* FIX: min-w-[250px] diubah menjadi min-w-62.5 sesuai skala Tailwind */}
        <div className="min-w-62.5">
          <div className="text-center mb-6 py-2 border-b-2 border-zinc-100 font-black uppercase italic text-xs text-zinc-400 tracking-widest">
            Bagian Depan
          </div>

          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {grid.map((row, rIdx) => (
              row.map((cell, cIdx) => (
                <button
                  key={`${rIdx}-${cIdx}`}
                  type="button"
                  onClick={() => updateCell(rIdx, cIdx)}
                  className={`aspect-square rounded-lg border-2 transition-all flex items-center justify-center group ${
                    cell.type === 'seat' ? 'bg-green-400 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' :
                    cell.type === 'toilet' ? 'bg-blue-400 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' :
                    cell.type === 'door' ? 'bg-zinc-400 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' :
                    cell.type === 'driver' ? 'bg-zinc-900 border-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' :
                    cell.type === 'aisle' ? 'bg-zinc-100 border-transparent border-dashed text-zinc-300' :
                    'bg-white border-zinc-200 border-dashed hover:border-zinc-400'
                  }`}
                >
                  {cell.type === 'seat' && <span className="text-[9px] font-black">{cell.label}</span>}
                  {cell.type === 'toilet' && <Bath size={14} />}
                  {cell.type === 'door' && <DoorOpen size={14} />}
                  {cell.type === 'driver' && <User size={14} />}
                  {cell.type === 'aisle' && <MinusSquare size={10} className="opacity-20" />}
                </button>
              ))
            ))}
          </div>

          <div className="text-center mt-6 py-2 border-t-2 border-zinc-100 font-black uppercase italic text-xs text-zinc-400 tracking-widest">
            Bagian Belakang
          </div>
        </div>
      </div>
    </div>
  );
}