import {forwardRef} from 'react';
import {BINS} from '../game/items';
import type {BinType} from '../game/types';

interface SortingBinProps {
  type: BinType;
  isHighlighted: boolean;
  isCatching: boolean;
  isShaking: boolean;
  count: number;
  disabled: boolean;
  onSelect: (bin: BinType) => void;
}

function BinIcon({type, color}: {type: BinType; color: string}) {
  if (type === 'COMPOST') {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
        <path
          d="M18 30 V16"
          stroke={color}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M18 20 C18 11 26 7 31 9 C29 17 24 21 18 20 Z"
          fill={color}
          stroke="#2B221B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 22 C18 14 10 10 5 12 C7 19 12 23 18 22 Z"
          fill="#6EC27E"
          stroke="#2B221B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'TOILET') {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
        {/* 변기 물탱크 */}
        <rect x="9" y="5" width="12" height="12" rx="2.5" fill="#FFFFFF" stroke="#2B221B" strokeWidth="2.4" />
        <line x1="17" y1="8.5" x2="19" y2="8.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        {/* 변기 볼 */}
        <path
          d="M9 17 H29 C29 24 24 27 18 27 C12 27 9 23 9 17 Z"
          fill="#FFFFFF"
          stroke="#2B221B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* 물 파동 */}
        <path d="M13 20 Q19 22 25 20" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        {/* 받침 */}
        <path d="M12 26 L10 31 H22 L20 26 Z" fill={color} stroke="#2B221B" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
      {/* 쓰레기통 본체 */}
      <path
        d="M9 12 H27 L25 30 C24.8 31.3 23.8 32 22.5 32 H13.5 C12.2 32 11.2 31.3 11 30 Z"
        fill="#FFFFFF"
        stroke="#2B221B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <line x1="14" y1="16.5" x2="14.5" y2="27" stroke={color} strokeWidth="2.3" strokeLinecap="round" />
      <line x1="18" y1="16.5" x2="18" y2="27" stroke={color} strokeWidth="2.3" strokeLinecap="round" />
      <line x1="22" y1="16.5" x2="21.5" y2="27" stroke={color} strokeWidth="2.3" strokeLinecap="round" />
      {/* 뚜껑 */}
      <rect x="6.5" y="8.5" width="23" height="4" rx="2" fill={color} stroke="#2B221B" strokeWidth="2.3" />
      <path d="M14.5 8.5 V6.5 C14.5 5.7 15.2 5 16 5 H20 C20.8 5 21.5 5.7 21.5 6.5 V8.5" fill="none" stroke="#2B221B" strokeWidth="2.2" />
    </svg>
  );
}

export const SortingBin = forwardRef<HTMLButtonElement, SortingBinProps>(function SortingBin(
  {type, isHighlighted, isCatching, isShaking, count, disabled, onSelect},
  ref,
) {
  const meta = BINS[type];
  const lidOpen = isHighlighted || isCatching;

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={() => onSelect(type)}
      data-bin={type}
      className={`group relative flex flex-col items-center justify-end w-full select-none cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2B221B]/25 rounded-2xl pt-4 pb-3 px-2 sm:px-3 transition-transform duration-150 ${
        isShaking ? 'animate-shake-error' : ''
      } ${isCatching ? 'animate-bin-catch' : ''} ${
        isHighlighted ? '-translate-y-1.5' : 'hover:-translate-y-1 active:translate-y-0.5'
      } disabled:cursor-default disabled:hover:translate-y-0`}
      style={{
        backgroundColor: isHighlighted ? meta.soft : '#FCFAF5',
        border: `3px solid ${isHighlighted ? meta.accent : '#2B221B'}`,
        boxShadow: isHighlighted
          ? `0 7px 0 ${meta.dark}`
          : '0 5px 0 #2B221B',
      }}
      aria-label={`${meta.label} (${meta.shortRule}) 단축키 ${meta.keyHint} 또는 ${meta.altKey}`}
    >
      {/* Hinged lid bar above bin top */}
      <div
        className="w-11/12 h-3 rounded-full border-2 border-[#2B221B] mb-2 origin-left transition-transform duration-150"
        style={{
          backgroundColor: meta.accent,
          transform: lidOpen ? 'rotate(-16deg) translateY(-5px)' : 'rotate(0deg)',
        }}
      />

      {/* Icon well */}
      <div
        className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-[#2B221B] mb-2 transition-transform duration-150 group-hover:scale-105"
        style={{backgroundColor: meta.soft}}
      >
        <BinIcon type={type} color={meta.accent} />
      </div>

      {/* Bin label */}
      <span className="font-display text-lg sm:text-xl leading-none text-[#2B221B] whitespace-nowrap">
        {meta.label}
      </span>

      {/* Short rule metadata */}
      <span className="mt-1 text-[11px] sm:text-xs font-medium text-[#6B5D52] whitespace-nowrap truncate max-w-full">
        {meta.shortRule}
      </span>

      {/* Key hint & count footer row */}
      <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-mono-num text-[#6B5D52] whitespace-nowrap">
        <span
          className="font-semibold"
          style={{color: meta.dark}}
        >
          {meta.keyHint} / {meta.altKey}
        </span>
        <span aria-hidden="true">·</span>
        <span>{count}개</span>
      </div>
    </button>
  );
});
