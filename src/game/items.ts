import type {BinMeta, BinType, ItemDef} from './types';

export const BIN_ORDER: BinType[] = ['COMPOST', 'TOILET', 'TRASH'];

export const BINS: Record<BinType, BinMeta> = {
  COMPOST: {
    type: 'COMPOST',
    label: '퇴비함',
    shortRule: '초식동물 똥',
    keyHint: '←',
    altKey: 'A',
    accent: '#2D8A56',
    dark: '#206840',
    soft: '#E3F2E8',
    border: '#2D8A56',
  },
  TOILET: {
    type: 'TOILET',
    label: '변기통',
    shortRule: '순수 배설물',
    keyHint: '↓',
    altKey: 'S',
    accent: '#2B7AB8',
    dark: '#1F5C8D',
    soft: '#E1EFF9',
    border: '#2B7AB8',
  },
  TRASH: {
    type: 'TRASH',
    label: '일반쓰레기',
    shortRule: '봉투·기저귀·모래',
    keyHint: '→',
    altKey: 'D',
    accent: '#D96B27',
    dark: '#B35217',
    soft: '#FAEAE0',
    border: '#D96B27',
  },
};

export const ITEMS: ItemDef[] = [
  // 퇴비함 (초식동물 똥 - 건강한 거름!)
  {
    id: 'cow_dung',
    name: '소똥',
    bin: 'COMPOST',
    hint: '풀만 먹은 소똥은 최고의 천연 퇴비!',
    tier: 1,
    points: 10,
  },
  {
    id: 'horse_dung',
    name: '말똥',
    bin: 'COMPOST',
    hint: '건초가 듬뿍 든 말똥은 텃밭 거름으로!',
    tier: 1,
    points: 10,
  },
  {
    id: 'rabbit_pellet',
    name: '토끼똥',
    bin: 'COMPOST',
    hint: '동글동글 토끼똥은 흙으로 바로 쏙!',
    tier: 2,
    points: 12,
  },
  {
    id: 'sheep_dung',
    name: '양똥',
    bin: 'COMPOST',
    hint: '영양만점 양똥도 훌륭한 퇴비예요.',
    tier: 3,
    points: 15,
  },

  // 변기통 (하수 처리 가능한 순수 배설물)
  {
    id: 'classic_poop',
    name: '일반 응가',
    bin: 'TOILET',
    hint: '건강한 응가는 시원하게 변기 물로!',
    tier: 1,
    points: 10,
  },
  {
    id: 'dog_poop',
    name: '강아지 똥',
    bin: 'TOILET',
    hint: '봉투 없이 주운 강아지 똥은 변기로 쏙!',
    tier: 1,
    points: 10,
  },
  {
    id: 'baby_poop',
    name: '아기 응가',
    bin: 'TOILET',
    hint: '기저귀와 분리된 아기 응가는 변기에!',
    tier: 2,
    points: 12,
  },
  {
    id: 'runny_poop',
    name: '물똥',
    bin: 'TOILET',
    hint: '묽은 배설물은 망설이지 말고 변기로!',
    tier: 3,
    points: 15,
  },

  // 일반쓰레기 (변기 막힘 / 퇴비 불가)
  {
    id: 'poop_bag',
    name: '배변봉투',
    bin: 'TRASH',
    hint: '비닐에 담긴 건 꼭 일반쓰레기로!',
    tier: 1,
    points: 10,
  },
  {
    id: 'diaper',
    name: '기저귀',
    bin: 'TRASH',
    hint: '일회용 기저귀는 변기가 꽉 막혀요!',
    tier: 1,
    points: 10,
  },
  {
    id: 'cat_litter',
    name: '고양이 감자',
    bin: 'TRASH',
    hint: '벤토나이트 응고 모래는 일반쓰레기!',
    tier: 2,
    points: 12,
  },
  {
    id: 'pee_pad',
    name: '배변패드',
    bin: 'TRASH',
    hint: '방수 패드는 종량제 봉투에 버려요.',
    tier: 3,
    points: 15,
  },

  // 보너스 와일드카드
  {
    id: 'golden_poop',
    name: '황금 똥',
    bin: 'ANY',
    hint: '대박 행운! 어디에 넣어도 보너스 점수!',
    tier: 1,
    points: 50,
  },
];

export const REGULAR_ITEMS = ITEMS.filter((item) => item.id !== 'golden_poop');
export const GOLDEN_ITEM = ITEMS.find((item) => item.id === 'golden_poop')!;

export function getItemsForBin(bin: BinType): ItemDef[] {
  return REGULAR_ITEMS.filter((item) => item.bin === bin);
}

export function getItemById(id: ItemDef['id']): ItemDef | undefined {
  return ITEMS.find((item) => item.id === id);
}

export function pickNextItem(sortedCount: number, lastId?: ItemDef['id']): ItemDef {
  // Golden poop bonus chance (~7% after first 4 items)
  if (sortedCount >= 4 && Math.random() < 0.075) {
    return GOLDEN_ITEM;
  }

  const maxTier: 1 | 2 | 3 = sortedCount < 8 ? 1 : sortedCount < 22 ? 2 : 3;
  const pool = REGULAR_ITEMS.filter((item) => item.tier <= maxTier);
  const filtered = lastId && pool.length > 1 ? pool.filter((item) => item.id !== lastId) : pool;
  return filtered[Math.floor(Math.random() * filtered.length)];
}
