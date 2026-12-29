import type {ItemId} from '../game/types';

interface ItemSpriteProps {
  id: ItemId;
  className?: string;
}

const INK = '#2B221B';

export function ItemSprite({id, className = 'w-20 h-20'}: ItemSpriteProps) {
  switch (id) {
    /* 1. 소똥 (넓적한 둥근 더미 + 풀잎 + 작은 꽃) */
    case 'cow_dung':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="소똥">
          <ellipse cx="60" cy="96" rx="44" ry="10" fill="#2B221B" opacity="0.1" />
          {/* 넓적한 밑둥 */}
          <path
            d="M16 84 C14 68 30 58 60 58 C90 58 106 68 104 84 C102 95 82 98 60 98 C38 98 18 95 16 84 Z"
            fill="#6E5A35"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 중간 층 */}
          <path
            d="M28 66 C26 52 40 44 60 44 C80 44 94 52 92 66 C90 74 76 76 60 76 C44 76 30 74 28 66 Z"
            fill="#826C40"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 윗 층 */}
          <path
            d="M42 49 C42 38 50 32 60 32 C70 32 78 38 78 49 C78 55 70 57 60 57 C50 57 42 55 42 49 Z"
            fill="#937C4B"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 풀잎 줄기 */}
          <path d="M58 32 C58 22 62 15 68 12" fill="none" stroke="#2D8A56" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 24 C72 16 84 18 86 24 C78 30 68 28 62 24 Z" fill="#52B06E" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M58 24 C49 14 38 15 35 21 C42 28 52 27 58 24 Z" fill="#6EC27E" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* 건초 조각 */}
          <line x1="30" y1="80" x2="39" y2="76" stroke="#D9C46C" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="82" x2="90" y2="78" stroke="#D9C46C" strokeWidth="3" strokeLinecap="round" />
          {/* 눈 & 미소 */}
          <circle cx="48" cy="64" r="3.5" fill={INK} />
          <circle cx="72" cy="64" r="3.5" fill={INK} />
          <path d="M53 70 Q60 76 67 70" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    /* 2. 말똥 (동글동글 뭉친 황갈색 + 건초 삐죽) */
    case 'horse_dung':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="말똥">
          <ellipse cx="60" cy="96" rx="40" ry="9" fill="#2B221B" opacity="0.1" />
          {/* 삐죽 건초 */}
          <line x1="25" y1="62" x2="14" y2="48" stroke="#C9A84C" strokeWidth="4" strokeLinecap="round" />
          <line x1="94" y1="60" x2="106" y2="46" stroke="#C9A84C" strokeWidth="4" strokeLinecap="round" />
          <line x1="84" y1="42" x2="94" y2="28" stroke="#D9BE68" strokeWidth="3.5" strokeLinecap="round" />
          {/* 동그란 덩어리 4개 */}
          <circle cx="38" cy="78" r="18" fill="#8C6E3B" stroke={INK} strokeWidth="4.5" />
          <circle cx="80" cy="78" r="18" fill="#7D6133" stroke={INK} strokeWidth="4.5" />
          <circle cx="60" cy="72" r="20" fill="#9A7A42" stroke={INK} strokeWidth="4.5" />
          <circle cx="58" cy="48" r="17" fill="#AA8A4F" stroke={INK} strokeWidth="4.5" />
          {/* 새싹 */}
          <path d="M58 31 C58 24 62 20 68 18" fill="none" stroke="#2D8A56" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M62 25 C70 19 78 21 80 26 C73 30 66 28 62 25 Z" fill="#5BB673" stroke={INK} strokeWidth="3" />
          {/* 하이라이트 */}
          <ellipse cx="52" cy="41" rx="5" ry="3" fill="#C9AA70" opacity="0.7" transform="rotate(-20 52 41)" />
          {/* 귀여운 얼굴 */}
          <circle cx="52" cy="50" r="3" fill={INK} />
          <circle cx="66" cy="50" r="3" fill={INK} />
          <path d="M54 57 Q59 61 64 57" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    /* 3. 토끼똥 (올망졸망 구슬 뭉치 + 당근 잎) */
    case 'rabbit_pellet':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="토끼똥">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 초록 당근 잎 */}
          <path d="M60 40 C54 22 44 16 38 18 C42 29 52 36 60 40 Z" fill="#4BA864" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M62 40 C68 21 78 16 84 18 C80 29 70 36 62 40 Z" fill="#63C079" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          {/* 토끼 구슬들 */}
          <circle cx="34" cy="81" r="11" fill="#6F5736" stroke={INK} strokeWidth="4" />
          <circle cx="54" cy="84" r="11.5" fill="#7D623D" stroke={INK} strokeWidth="4" />
          <circle cx="76" cy="82" r="11" fill="#6B5333" stroke={INK} strokeWidth="4" />
          <circle cx="90" cy="72" r="9.5" fill="#7D623D" stroke={INK} strokeWidth="4" />
          <circle cx="43" cy="66" r="12" fill="#8C7048" stroke={INK} strokeWidth="4" />
          <circle cx="67" cy="67" r="12" fill="#866A43" stroke={INK} strokeWidth="4" />
          <circle cx="58" cy="51" r="13" fill="#9B7E52" stroke={INK} strokeWidth="4" />
          {/* 하이라이트 점 */}
          <circle cx="39" cy="62" r="2.8" fill="#BEA377" opacity="0.7" />
          <circle cx="71" cy="62" r="2.8" fill="#BEA377" opacity="0.7" />
          {/* 얼굴 */}
          <circle cx="53" cy="51" r="2.6" fill={INK} />
          <circle cx="64" cy="51" r="2.6" fill={INK} />
          <path d="M56 56 Q58.5 59 61 56" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    /* 4. 양똥 (보송한 클로버 + 알갱이 더미) */
    case 'sheep_dung':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="양똥">
          <ellipse cx="60" cy="96" rx="40" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 네잎클로버 */}
          <g transform="translate(80 28)">
            <line x1="0" y1="6" x2="-6" y2="26" stroke="#2D8A56" strokeWidth="4" strokeLinecap="round" />
            <circle cx="-6" cy="-5" r="7" fill="#52B06E" stroke={INK} strokeWidth="3" />
            <circle cx="6" cy="-5" r="7" fill="#52B06E" stroke={INK} strokeWidth="3" />
            <circle cx="-6" cy="5" r="7" fill="#46A162" stroke={INK} strokeWidth="3" />
            <circle cx="6" cy="5" r="7" fill="#46A162" stroke={INK} strokeWidth="3" />
          </g>
          {/* 바구니/흙받침 느낌의 알갱이 덩어리 */}
          <path
            d="M20 79 C20 61 36 52 58 52 C80 52 94 61 94 79 C94 92 78 96 57 96 C36 96 20 92 20 79 Z"
            fill="#665836"
            stroke={INK}
            strokeWidth="4.5"
          />
          <circle cx="34" cy="72" r="10" fill="#7A6A42" stroke={INK} strokeWidth="3.5" />
          <circle cx="52" cy="74" r="11" fill="#8A794C" stroke={INK} strokeWidth="3.5" />
          <circle cx="72" cy="72" r="10.5" fill="#7A6A42" stroke={INK} strokeWidth="3.5" />
          <circle cx="44" cy="58" r="11" fill="#8E7D50" stroke={INK} strokeWidth="3.5" />
          <circle cx="64" cy="58" r="11" fill="#827247" stroke={INK} strokeWidth="3.5" />
          <circle cx="53" cy="46" r="11" fill="#9E8D5C" stroke={INK} strokeWidth="3.5" />
          <circle cx="49" cy="45" r="2.5" fill={INK} />
          <circle cx="58" cy="45" r="2.5" fill={INK} />
          <path d="M51 50 Q53.5 52.5 56 50" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    /* 5. 일반 응가 (아이코닉한 갈색 소프트콘 모양!) */
    case 'classic_poop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="일반 응가">
          <ellipse cx="60" cy="98" rx="40" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 김 폴폴 */}
          <path d="M40 24 Q34 16 40 9" fill="none" stroke="#8C7B6B" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          <path d="M80 26 Q86 18 80 11" fill="none" stroke="#8C7B6B" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          {/* 하단 */}
          <path
            d="M18 82 C18 68 32 61 60 61 C88 61 102 68 102 82 C102 95 85 98 60 98 C35 98 18 95 18 82 Z"
            fill="#8D5524"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 중단 */}
          <path
            d="M27 64 C27 50 40 43 60 43 C80 43 93 50 93 64 C93 74 79 75 60 75 C41 75 27 74 27 64 Z"
            fill="#9E622C"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 상단 회오리 */}
          <path
            d="M39 47 C39 36 48 31 56 30 C60 21 57 14 55 12 C69 15 79 25 81 47 C81 54 71 56 60 56 C49 56 39 54 39 47 Z"
            fill="#AF7036"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 광택 */}
          <ellipse cx="47" cy="40" rx="4.5" ry="2.8" fill="#D49A61" opacity="0.7" transform="rotate(-25 47 40)" />
          {/* 볼터치 */}
          <ellipse cx="38" cy="79" rx="6" ry="3.8" fill="#E37C6F" opacity="0.55" />
          <ellipse cx="82" cy="79" rx="6" ry="3.8" fill="#E37C6F" opacity="0.55" />
          {/* 큰 눈 & 웃는 입 */}
          <circle cx="46" cy="69" r="5" fill={INK} />
          <circle cx="44.5" cy="67.5" r="1.8" fill="#FFFFFF" />
          <circle cx="74" cy="69" r="5" fill={INK} />
          <circle cx="72.5" cy="67.5" r="1.8" fill="#FFFFFF" />
          <path d="M51 80 Q60 88 69 80" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    /* 6. 강아지 똥 (꼬부랑 작고 앙증맞은 소시지 모양 + 뼈다귀 핀) */
    case 'dog_poop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="강아지 똥">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 강아지 발바닥 마크 */}
          <g transform="translate(86 24) rotate(18)">
            <circle cx="0" cy="0" r="6" fill="#2B7AB8" opacity="0.22" />
            <circle cx="-6" cy="-7" r="3" fill="#2B7AB8" opacity="0.22" />
            <circle cx="0" cy="-9" r="3" fill="#2B7AB8" opacity="0.22" />
            <circle cx="6" cy="-7" r="3" fill="#2B7AB8" opacity="0.22" />
          </g>
          {/* 또아리를 튼 소시지 모양 */}
          <path
            d="M24 78 C20 62 34 55 58 55 C84 55 98 63 95 79 C92 93 74 96 58 96 C40 96 27 92 24 78 Z"
            fill="#A66A36"
            stroke={INK}
            strokeWidth="4.5"
          />
          <path
            d="M32 61 C31 46 44 40 60 40 C78 40 88 47 86 60 C84 68 72 70 59 70 C45 70 33 68 32 61 Z"
            fill="#B77943"
            stroke={INK}
            strokeWidth="4.5"
          />
          <path
            d="M44 44 C44 33 52 28 60 28 C68 28 76 34 74 44 C72 50 66 51 59 51 C51 51 44 49 44 44 Z"
            fill="#C78A52"
            stroke={INK}
            strokeWidth="4.5"
          />
          {/* 작은 귀 쫑긋? 아니, 장난기 있는 혀 내민 표정! */}
          <circle cx="48" cy="61" r="4" fill={INK} />
          <circle cx="47" cy="60" r="1.4" fill="#FFF" />
          <circle cx="71" cy="61" r="4" fill={INK} />
          <circle cx="70" cy="60" r="1.4" fill="#FFF" />
          <path d="M54 69 Q60 74 66 69" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M57 71 C57 77 63 77 63 71" fill="#E86B6B" stroke={INK} strokeWidth="2.5" />
        </svg>
      );

    /* 7. 아기 응가 (노란빛 말랑한 작은 응가 + 반짝이/공갈젖꼭지 느낌의 리본) */
    case 'baby_poop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="아기 응가">
          <ellipse cx="60" cy="96" rx="34" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 앙증맞은 머스터드 옐로 브라운 2단 */}
          <path
            d="M26 80 C26 65 39 58 60 58 C81 58 94 65 94 80 C94 92 78 96 60 96 C42 96 26 92 26 80 Z"
            fill="#C99738"
            stroke={INK}
            strokeWidth="4.5"
          />
          <path
            d="M36 62 C36 48 47 40 60 36 C63 29 61 24 58 22 C71 25 81 36 84 62 C84 69 73 71 60 71 C47 71 36 69 36 62 Z"
            fill="#DBAA48"
            stroke={INK}
            strokeWidth="4.5"
          />
          {/* 아기 파란 리본 핀 */}
          <path d="M71 34 L82 28 L82 40 Z" fill="#5FA8D3" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M71 34 L62 28 L62 40 Z" fill="#5FA8D3" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="71.5" cy="34" r="3.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          {/* 볼터치 & 둥근 눈 */}
          <circle cx="42" cy="78" r="5" fill="#F08A7B" opacity="0.6" />
          <circle cx="78" cy="78" r="5" fill="#F08A7B" opacity="0.6" />
          <circle cx="49" cy="71" r="4" fill={INK} />
          <circle cx="71" cy="71" r="4" fill={INK} />
          <circle cx="60" cy="79" r="3.5" fill="#E86F63" stroke={INK} strokeWidth="2.5" />
        </svg>
      );

    /* 8. 물똥 (출렁출렁 묽은 배설물 + 물방울) */
    case 'runny_poop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="물똥">
          <ellipse cx="60" cy="96" rx="44" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 튀어오르는 물방울 */}
          <path d="M23 50 C19 42 23 36 27 42 C30 47 26 54 23 50 Z" fill="#A67438" stroke={INK} strokeWidth="3.2" />
          <path d="M97 46 C93 38 97 32 101 38 C104 43 100 50 97 46 Z" fill="#A67438" stroke={INK} strokeWidth="3.2" />
          <circle cx="33" cy="34" r="4.5" fill="#6BB3E8" stroke={INK} strokeWidth="2.5" />
          <circle cx="88" cy="29" r="5" fill="#6BB3E8" stroke={INK} strokeWidth="2.5" />
          {/* 철퍼덕 웅덩이 */}
          <path
            d="M14 82 C12 72 28 69 36 62 C44 54 44 40 60 40 C76 40 76 55 86 63 C95 70 108 72 106 83 C104 94 84 96 60 96 C36 96 16 94 14 82 Z"
            fill="#9B6E30"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 물결 하이라이트 */}
          <path d="M31 84 Q42 80 54 84" fill="none" stroke="#C89E5D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 85 Q80 81 90 85" fill="none" stroke="#C89E5D" strokeWidth="3.5" strokeLinecap="round" />
          {/* 어지러운 눈 */}
          <path d="M47 64 L54 70 M54 64 L47 70" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M66 64 L73 70 M73 64 L66 70" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M53 77 Q56.5 73 60 77 Q63.5 81 67 77" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    /* 9. 배변봉투 (매듭 묶인 파란/주황 비닐 봉투) */
    case 'poop_bag':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="배변봉투">
          <ellipse cx="60" cy="100" rx="34" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 봉투 매듭 귀 */}
          <path d="M53 33 C42 18 32 18 36 30 C39 36 48 36 53 33 Z" fill="#F08C4B" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M67 33 C78 18 88 18 84 30 C81 36 72 36 67 33 Z" fill="#F08C4B" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* 묶음 고리 */}
          <rect x="49" y="30" width="22" height="10" rx="5" fill="#D96B27" stroke={INK} strokeWidth="4" />
          {/* 비닐 주머니 몸통 */}
          <path
            d="M49 38 C32 48 22 68 25 84 C28 96 42 100 60 100 C78 100 92 96 95 84 C98 68 88 48 71 38 Z"
            fill="#F49A5E"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 비닐 주름 반사광 */}
          <path d="M36 57 C32 67 32 78 36 86" fill="none" stroke="#FFD6BA" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />
          {/* 안쪽 내용물 실루엣 */}
          <path
            d="M43 83 C43 74 51 70 60 70 C69 70 77 74 77 83 C77 89 70 91 60 91 C50 91 43 89 43 83 Z"
            fill="#8D5524"
            opacity="0.32"
          />
          {/* X 표시 배지 (비닐 금지/변기 금지) */}
          <circle cx="60" cy="67" r="14" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
          <path d="M54 61 L66 73 M66 61 L54 73" stroke="#D94527" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    /* 10. 기저귀 (접힌 흰색 일회용 기저귀 + 찍찍이 테이프) */
    case 'diaper':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="기저귀">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 기저귀 본체 */}
          <path
            d="M22 36 C22 30 28 26 36 26 L84 26 C92 26 98 30 98 36 L98 54 C98 76 80 94 60 94 C40 94 22 76 22 54 Z"
            fill="#FCFBF7"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 허리 밴드 */}
          <rect x="24" y="28" width="72" height="17" rx="6" fill="#E8F0F2" stroke={INK} strokeWidth="3.5" />
          {/* 찍찍이 테이프 좌/우 */}
          <rect x="17" y="32" width="20" height="12" rx="4" fill="#E89A3C" stroke={INK} strokeWidth="3.5" />
          <rect x="83" y="32" width="20" height="12" rx="4" fill="#E89A3C" stroke={INK} strokeWidth="3.5" />
          {/* 다리 밴드 주름 */}
          <path d="M24 56 C38 56 48 68 48 91" fill="none" stroke="#CBD5DC" strokeWidth="4" strokeLinecap="round" />
          <path d="M96 56 C82 56 72 68 72 91" fill="none" stroke="#CBD5DC" strokeWidth="4" strokeLinecap="round" />
          {/* 경고/안내 귀여운 X 마크 */}
          <circle cx="60" cy="65" r="13" fill="#FAEAE0" stroke="#D96B27" strokeWidth="3.5" />
          <path d="M55 60 L65 70 M65 60 L55 70" stroke="#D96B27" strokeWidth="3.8" strokeLinecap="round" />
        </svg>
      );

    /* 11. 고양이 감자 (벤토나이트 회색 모래에 굳은 덩어리 + 모래삽!) */
    case 'cat_litter':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="고양이 감자">
          <ellipse cx="60" cy="96" rx="40" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 뒤쪽 모래삽 */}
          <g transform="rotate(-24 72 44)">
            <rect x="68" y="14" width="11" height="44" rx="5" fill="#D96B27" stroke={INK} strokeWidth="3.5" />
          </g>
          {/* 모래 응고 감자 덩어리 */}
          <path
            d="M22 72 C19 53 34 40 58 40 C82 40 99 52 96 72 C94 89 77 96 58 96 C38 96 24 89 22 72 Z"
            fill="#A8A196"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 울퉁불퉁 모래 알갱이 텍스처 */}
          <circle cx="38" cy="62" r="4" fill="#827A6F" />
          <circle cx="52" cy="52" r="3" fill="#C9C3B8" />
          <circle cx="76" cy="58" r="4.5" fill="#7D756A" />
          <circle cx="83" cy="76" r="3.5" fill="#8F877B" />
          <circle cx="36" cy="80" r="3" fill="#C9C3B8" />
          <circle cx="62" cy="84" r="3.5" fill="#827A6F" />
          {/* 안쪽 살짝 비치는 갈색 */}
          <ellipse cx="60" cy="69" rx="18" ry="12" fill="#856544" opacity="0.28" />
          {/* 고양이 귀 실루엣 작은 스티커 */}
          <path d="M51 64 L54 57 L58 62 L62 62 L66 57 L69 64 C71 71 66 76 60 76 C54 76 49 71 51 64 Z" fill="#FCFBF7" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="56" cy="67" r="1.8" fill={INK} />
          <circle cx="64" cy="67" r="1.8" fill={INK} />
        </svg>
      );

    /* 12. 배변패드 (네모난 하늘색 방수 테두리 패드 + 노란 자국) */
    case 'pee_pad':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="배변패드">
          <ellipse cx="60" cy="96" rx="44" ry="8" fill="#2B221B" opacity="0.1" />
          {/* 사각형 비닐 패드 입체 원근 */}
          <path
            d="M28 40 L94 40 L108 86 L14 86 Z"
            fill="#9CC6DE"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 안쪽 솜 패드 */}
          <path
            d="M35 47 L87 47 L97 79 L25 79 Z"
            fill="#FCFBF7"
            stroke="#6AA4C7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* 퀼팅 격자선 */}
          <line x1="60" y1="47" x2="60" y2="79" stroke="#DCE8EF" strokeWidth="2.5" />
          <line x1="30" y1="63" x2="92" y2="63" stroke="#DCE8EF" strokeWidth="2.5" />
          {/* 노란 얼룩 */}
          <ellipse cx="58" cy="64" rx="18" ry="10" fill="#F2D46D" opacity="0.85" />
          <ellipse cx="70" cy="59" rx="9" ry="5" fill="#F5DE89" opacity="0.7" />
          {/* 테이프 접힘 코너 */}
          <path d="M14 86 L108 86 L108 91 L14 91 Z" fill="#78A7C4" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    /* 13. 황금 똥 (번쩍번쩍 왕관 쓴 행운의 와일드카드!) */
    case 'golden_poop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="황금 똥">
          {/* 후광 */}
          <circle cx="60" cy="62" r="46" fill="#FDE68A" opacity="0.45" />
          {/* 반짝이 별 */}
          <path d="M18 32 L21 40 L29 43 L21 46 L18 54 L15 46 L7 43 L15 40 Z" fill="#F5B400" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M100 22 L102 28 L108 30 L102 32 L100 38 L98 32 L92 30 L98 28 Z" fill="#F5B400" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M101 70 L103 75 L108 77 L103 79 L101 84 L99 79 L94 77 L99 75 Z" fill="#FFF0A8" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="60" cy="99" rx="40" ry="8" fill="#B57B05" opacity="0.22" />
          {/* 황금 몸통 */}
          <path
            d="M19 83 C19 69 33 62 60 62 C87 62 101 69 101 83 C101 95 84 99 60 99 C36 99 19 95 19 83 Z"
            fill="#E5A00D"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M28 65 C28 51 41 44 60 44 C79 44 92 51 92 65 C92 75 78 76 60 76 C42 76 28 75 28 65 Z"
            fill="#F4BC2E"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M40 48 C40 37 49 32 60 32 C71 32 80 37 80 48 C80 55 71 57 60 57 C49 57 40 55 40 48 Z"
            fill="#FFD452"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* 황금 왕관 */}
          <path
            d="M42 34 L40 16 L51 25 L60 12 L69 25 L80 16 L78 34 Z"
            fill="#FFE066"
            stroke={INK}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="24" r="3.5" fill="#E64833" stroke={INK} strokeWidth="2" />
          {/* 광택 */}
          <ellipse cx="47" cy="42" rx="4.5" ry="2.8" fill="#FFFFFF" opacity="0.85" transform="rotate(-20 47 42)" />
          <ellipse cx="40" cy="60" rx="5" ry="2.5" fill="#FFFFFF" opacity="0.7" transform="rotate(-20 40 60)" />
          {/* 반짝이 눈 & 행복한 입 */}
          <path d="M41 72 Q46 65 51 72" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M69 72 Q74 65 79 72" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M51 80 Q60 90 69 80 Z" fill="#E64833" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
  }
}
