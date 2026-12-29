import {X} from 'lucide-react';
import {BIN_ORDER, BINS, GOLDEN_ITEM, getItemsForBin} from '../game/items';
import {ItemSprite} from './ItemSprite';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GuideModal({isOpen, onClose}: GuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B221B]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border-[3px] border-[#2B221B] bg-[#FCFAF5] p-5 sm:p-7 shadow-[0_10px_0_#2B221B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2B221B]/15">
          <div>
            <h2 id="guide-modal-title" className="font-display text-2xl sm:text-3xl text-[#2B221B]">
              똥 분리수거 도감
            </h2>
            <p className="mt-1 text-sm text-[#6B5D52]">
              알맞은 통으로 분류하면 콤보가 쌓이고 점수가 쑥쑥 올라가요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#2B221B] bg-[#F6F3EC] text-[#2B221B] hover:bg-[#EAE3D5] transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {BIN_ORDER.map((binType) => {
            const meta = BINS[binType];
            const items = getItemsForBin(binType);
            return (
              <div
                key={binType}
                className="rounded-xl border-2 border-[#2B221B] overflow-hidden bg-white"
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between border-b-2 border-[#2B221B]"
                  style={{backgroundColor: meta.soft}}
                >
                  <span className="font-display text-lg text-[#2B221B]">{meta.label}</span>
                  <span className="text-xs font-mono-num font-semibold" style={{color: meta.dark}}>
                    {meta.keyHint} / {meta.altKey}
                  </span>
                </div>
                <div className="divide-y divide-[#2B221B]/10">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 px-3 py-2.5">
                      <ItemSprite id={item.id} className="w-12 h-12 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#2B221B] truncate">{item.name}</div>
                        <div className="text-xs text-[#6B5D52] leading-snug">{item.hint}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Golden Poop Highlight */}
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 rounded-xl border-2 border-[#2B221B] bg-[#FEF7DC] px-4 py-3">
          <ItemSprite id={GOLDEN_ITEM.id} className="w-16 h-16 shrink-0" />
          <div className="text-center sm:text-left">
            <div className="font-display text-xl text-[#2B221B]">보너스 · 황금 똥 (+50점)</div>
            <p className="text-sm text-[#6B5D52]">
              어느 통에 넣어도 대성공! 콤보도 이어지고 피버 게이지가 크게 차오릅니다.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-[#2B221B] bg-[#2D8A56] text-white font-display text-lg shadow-[0_3px_0_#2B221B] hover:translate-y-[-1px] active:translate-y-[1px] active:shadow-none transition-transform cursor-pointer"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
