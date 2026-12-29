import {useRef, useState} from 'react';
import {BIN_ORDER, BINS} from '../game/items';
import type {
  BinType,
  FloatingText,
  FlyingItem,
  GameMode,
  Particle,
  QueuedItem,
} from '../game/types';
import {ItemSprite} from './ItemSprite';
import {SortingBin} from './SortingBin';

interface ConveyorStageProps {
  mode: GameMode;
  queue: QueuedItem[];
  isFever: boolean;
  feverRatio: number;
  combo: number;
  speedLevel: number;
  itemProgress: number; // 0 (full) -> 1 (expired) in ENDLESS mode
  binCounts: Record<BinType, number>;
  catchingBin: BinType | null;
  shakingBin: BinType | null;
  hintBin: BinType | null;
  lastFeedback: string | null;
  flyingItems: FlyingItem[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  isPaused: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  binRefs: React.MutableRefObject<Record<BinType, HTMLButtonElement | null>>;
  spotlightRef: React.RefObject<HTMLDivElement | null>;
  onSort: (bin: BinType) => void;
}

export function ConveyorStage({
  mode,
  queue,
  isFever,
  feverRatio,
  combo,
  speedLevel,
  itemProgress,
  binCounts,
  catchingBin,
  shakingBin,
  hintBin,
  lastFeedback,
  flyingItems,
  particles,
  floatingTexts,
  isPaused,
  stageRef,
  binRefs,
  spotlightRef,
  onSort,
}: ConveyorStageProps) {
  const [dragOffset, setDragOffset] = useState<{x: number; y: number}>({x: 0, y: 0});
  const [isDragging, setIsDragging] = useState(false);
  const [hoverBin, setHoverBin] = useState<BinType | null>(null);
  const dragStartRef = useRef<{x: number; y: number; pointerId: number} | null>(null);

  const activeItem = queue[0] ?? null;
  const upcoming = queue.slice(1, 4).reverse(); // Render farthest at top, closest above active
  const beltDuration = `${Math.max(0.32, 0.92 - speedLevel * 0.08)}s`;

  const detectBinFromOffset = (dx: number, dy: number): BinType | null => {
    const dist = Math.hypot(dx, dy);
    if (dist < 38) return null;
    if (dx < -38 && Math.abs(dx) >= dy * 0.65) return 'COMPOST';
    if (dx > 38 && Math.abs(dx) >= dy * 0.65) return 'TRASH';
    if (dy > 42) return 'TOILET';
    return null;
  };

  const detectBinByPoint = (clientX: number, clientY: number): BinType | null => {
    for (const b of BIN_ORDER) {
      const el = binRefs.current[b];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        clientX >= r.left - 14 &&
        clientX <= r.right + 14 &&
        clientY >= r.top - 24 &&
        clientY <= r.bottom + 14
      ) {
        return b;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPaused || !activeItem) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {x: e.clientX, y: e.clientY, pointerId: e.pointerId};
    setIsDragging(true);
    setDragOffset({x: 0, y: 0});
    setHoverBin(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setDragOffset({
      x: Math.max(-180, Math.min(180, dx)),
      y: Math.max(-60, Math.min(180, dy)),
    });
    const hovered = detectBinByPoint(e.clientX, e.clientY) ?? detectBinFromOffset(dx, dy);
    setHoverBin(hovered);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const chosen = detectBinByPoint(e.clientX, e.clientY) ?? detectBinFromOffset(dx, dy);
    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffset({x: 0, y: 0});
    setHoverBin(null);
    if (chosen && !isPaused) {
      onSort(chosen);
    }
  };

  const isGolden = activeItem?.def.bin === 'ANY';

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between px-3 sm:px-6 pb-4 pt-2 select-none"
      style={{touchAction: 'none'}}
    >
      {/* Ambient Fever glow behind stage */}
      {isFever && (
        <div
          className="pointer-events-none absolute inset-x-4 top-2 bottom-2 rounded-3xl border-[3px] border-[#E5A00D]/70 bg-[#FDE68A]/20 animate-fever-glow"
          aria-hidden="true"
        />
      )}

      {/* Fever & Combo strip (compact, unboxed typography) */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-2 px-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-xs font-medium text-[#6B5D52]">콤보</span>
            <span
              className={`font-display text-xl sm:text-2xl font-mono-num leading-none ${
                isFever ? 'text-[#B57B05]' : combo >= 5 ? 'text-[#2D8A56]' : 'text-[#2B221B]'
              }`}
            >
              {combo}
            </span>
          </div>
          {isFever && (
            <span className="text-xs sm:text-sm font-display text-[#B57B05] whitespace-nowrap">
              피버 x2 발동
            </span>
          )}
        </div>

        {/* Fever gauge bar */}
        <div className="flex items-center gap-2.5 flex-1 max-w-[220px]">
          <span className="text-[11px] font-medium text-[#6B5D52] whitespace-nowrap">피버</span>
          <div className="relative h-3 flex-1 overflow-hidden rounded-full border-2 border-[#2B221B] bg-[#FCFAF5]">
            <div
              className="h-full transition-all duration-200 ease-out"
              style={{
                width: `${Math.round(feverRatio * 100)}%`,
                backgroundColor: isFever ? '#E5A00D' : '#2D8A56',
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Conveyor Belt Column */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-end min-h-[300px] sm:min-h-[340px]">
        {/* Conveyor Track */}
        <div className="relative flex w-44 sm:w-52 flex-1 flex-col items-center justify-between rounded-t-[28px] border-x-[3px] border-t-[3px] border-[#2B221B] bg-[#453D36] pt-3 pb-3 overflow-hidden shadow-inner">
          {/* Animated Rubber Belt Chevron Pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25 animate-belt-scroll"
            style={
              {
                '--belt-duration': beltDuration,
                backgroundImage:
                  'repeating-linear-gradient(180deg, transparent 0px, transparent 16px, #2B221B 16px, #2B221B 28px)',
                backgroundSize: '100% 28px',
                height: 'calc(100% + 56px)',
                animationPlayState: isPaused ? 'paused' : 'running',
              } as React.CSSProperties
            }
          />
          {/* Side metallic guide rails */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 border-r-2 border-[#2B221B] bg-[#D6CEC2]" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-2.5 border-l-2 border-[#2B221B] bg-[#D6CEC2]" />

          {/* Top roller bar */}
          <div className="relative z-10 mb-1 flex items-center justify-center w-32 h-3 rounded-full border-2 border-[#2B221B] bg-[#8C7F72]" />

          {/* Upcoming items queue */}
          <div className="relative z-10 flex flex-col items-center justify-end gap-1 sm:gap-2 pb-1">
            {upcoming.map((item, idx) => {
              const isClosest = idx === upcoming.length - 1;
              const isFarthest = idx === 0 && upcoming.length === 3;
              return (
                <div
                  key={item.uid}
                  className="flex flex-col items-center transition-transform duration-200"
                  style={{
                    transform: isFarthest
                      ? 'scale(0.62)'
                      : isClosest
                        ? 'scale(0.84)'
                        : 'scale(0.72)',
                    opacity: isFarthest ? 0.58 : isClosest ? 0.92 : 0.75,
                  }}
                >
                  <div className="rounded-2xl border-2 border-[#2B221B] bg-[#FCFAF5] p-1 shadow-[0_3px_0_#2B221B]">
                    <ItemSprite id={item.def.id} className="w-14 h-14 sm:w-16 sm:h-16" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Spotlight Sorting Tray */}
        <div className="relative z-20 -mt-3 flex flex-col items-center">
          {/* Draggable active item card */}
          <div
            ref={spotlightRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative flex flex-col items-center rounded-[26px] border-[3px] border-[#2B221B] px-6 sm:px-8 pt-3 pb-3 cursor-grab active:cursor-grabbing ${
              isGolden
                ? 'bg-[#FFF3BF] shadow-[0_8px_0_#B57B05]'
                : 'bg-[#FCFAF5] shadow-[0_8px_0_#2B221B]'
            } ${!isDragging && !isPaused ? 'animate-item-bob' : ''}`}
            style={{
              transform: isDragging
                ? `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.08}deg) scale(1.06)`
                : undefined,
              transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Endless patience progress bar */}
            {mode === 'ENDLESS' && (
              <div className="absolute top-2 inset-x-4 h-2 overflow-hidden rounded-full bg-[#2B221B]/12">
                <div
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${Math.max(0, Math.round((1 - itemProgress) * 100))}%`,
                    backgroundColor:
                      itemProgress > 0.72 ? '#D94527' : itemProgress > 0.45 ? '#E5A00D' : '#2D8A56',
                  }}
                />
              </div>
            )}

            {activeItem && (
              <>
                <div className={isGolden ? 'animate-golden-pulse mt-1' : 'mt-1'}>
                  <ItemSprite
                    id={activeItem.def.id}
                    className="w-24 h-24 sm:w-28 sm:h-28 pointer-events-none"
                  />
                </div>
                <div className="mt-1 flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-display text-xl sm:text-2xl text-[#2B221B]">
                    {activeItem.def.name}
                  </span>
                </div>
                {isGolden && (
                  <span className="text-[11px] font-bold text-[#B57B05] whitespace-nowrap">
                    어디든 넣어도 +50점
                  </span>
                )}
              </>
            )}
          </div>

          {/* Inline feedback hint on wrong sort */}
          <div className="mt-2.5 h-6 flex items-center justify-center">
            {lastFeedback ? (
              <span className="text-xs sm:text-sm font-bold text-[#B35217] whitespace-nowrap">
                {lastFeedback}
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs text-[#6B5D52] whitespace-nowrap">
                통을 누르거나 키보드(← ↓ →) · 드래그로 분류하세요
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3 Sorting Bins */}
      <div className="relative z-10 mt-3 grid grid-cols-3 gap-2.5 sm:gap-5">
        {BIN_ORDER.map((binType) => (
          <SortingBin
            key={binType}
            ref={(el) => {
              binRefs.current[binType] = el;
            }}
            type={binType}
            isHighlighted={hoverBin === binType || hintBin === binType}
            isCatching={catchingBin === binType}
            isShaking={shakingBin === binType}
            count={binCounts[binType]}
            disabled={isPaused || !activeItem}
            onSelect={onSort}
          />
        ))}
      </div>

      {/* FX Layer: Flying items */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {flyingItems.map((fi) => (
          <div
            key={fi.uid}
            className="absolute animate-fly-to-bin"
            style={
              {
                left: `${fi.startX - 44}px`,
                top: `${fi.startY - 44}px`,
                '--fx': `${fi.fx}px`,
                '--fy': `${fi.fy}px`,
                '--frot': `${fi.frot}deg`,
              } as React.CSSProperties
            }
          >
            <ItemSprite id={fi.def.id} className="w-[88px] h-[88px]" />
          </div>
        ))}

        {/* Particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute animate-particle-fly"
            style={
              {
                left: `${p.x}px`,
                top: `${p.y}px`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                borderRadius: p.shape === 'circle' ? '9999px' : '2px',
                border: '1.5px solid #2B221B',
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Floating score texts */}
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            className="absolute flex flex-col items-center animate-float-score"
            style={{
              left: `${ft.x}px`,
              top: `${ft.y}px`,
              color: ft.color,
            }}
          >
            <span
              className="font-display text-2xl sm:text-3xl leading-none whitespace-nowrap"
              style={{
                textShadow: '0 2px 0 #FFFFFF, 0 -1px 0 #FFFFFF, 1px 0 0 #FFFFFF, -1px 0 0 #FFFFFF',
              }}
            >
              {ft.text}
            </span>
            {ft.subText && (
              <span
                className="text-xs font-bold whitespace-nowrap"
                style={{
                  textShadow: '0 1px 0 #FFFFFF, -1px 0 0 #FFFFFF, 1px 0 0 #FFFFFF',
                }}
              >
                {ft.subText}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Tiny visual arrow guide for hovered drag target */}
      {isDragging && hoverBin && (
        <div
          className="pointer-events-none fixed bottom-2 left-1/2 -translate-x-1/2 z-40 rounded-lg border-2 border-[#2B221B] px-3 py-1 text-xs font-bold text-white"
          style={{backgroundColor: BINS[hoverBin].accent}}
        >
          {BINS[hoverBin].label}에 넣기
        </div>
      )}
    </div>
  );
}
