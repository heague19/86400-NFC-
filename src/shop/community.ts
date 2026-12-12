// 작가 · 작품 · 펀딩 · 경매 예시 데이터.
// ⚠️ 서버가 없다. 작가명·작품·금액·좋아요 수·입찰 내역은 전부 자리 표시용 예시이며,
//    실제 연동 전까지 이 파일이 유일한 데이터 소스다 (src/shop/catalog.ts 와 같은 수준).
// ⚠️ 마감 시각은 앱을 켠 시점 기준으로 계산한다 — 서버 시간이 생기면 반드시 서버 시각으로 바꾼다.

import type { ImageSourcePropType } from 'react-native';

import { SHOP_IMAGES } from './catalog';

export interface Artist {
  id: string;
  name: string;
  intro: string;
  /** 서버 연동 전 예시 좋아요 수 (내 좋아요 제외) */
  baseLikes: number;
  productIds: string[];
}

export interface Artwork {
  id: string;
  artistId: string;
  title: string;
  year: number;
  medium: string;
  size: string;
  description: string;
  image: ImageSourcePropType;
  baseLikes: number;
}

export const ARTISTS: Artist[] = [
  {
    id: 'artist-01',
    name: 'ARTIST 01',
    intro: '작가 소개 한두 줄이 들어갑니다.',
    baseLikes: 128,
    productIds: ['christmas', 'white-silver', 'set-all-colors'],
  },
  {
    id: 'artist-02',
    name: 'ARTIST 02',
    intro: '작가 소개 한두 줄이 들어갑니다.',
    baseLikes: 74,
    productIds: ['black-dark-silver', 'set-white-black'],
  },
  {
    id: 'artist-03',
    name: 'ARTIST 03',
    intro: '작가 소개 한두 줄이 들어갑니다.',
    baseLikes: 41,
    productIds: ['white-silver'],
  },
];

function artwork(id: string, artistId: string, n: number, baseLikes: number): Artwork {
  return {
    id,
    artistId,
    title: `작품 제목 ${n}`,
    year: 2026,
    medium: 'Acrylic on canvas',
    size: '72.7 × 60.6 cm',
    description: '작품 설명이 들어갑니다. 작가가 직접 쓴 작업 노트를 두세 줄로 보여 줍니다.',
    image: SHOP_IMAGES.artworkBanner,
    baseLikes,
  };
}

export const ARTWORKS: Artwork[] = [
  artwork('art-0101', 'artist-01', 1, 56),
  artwork('art-0102', 'artist-01', 2, 31),
  artwork('art-0103', 'artist-01', 3, 22),
  artwork('art-0104', 'artist-01', 4, 9),
  artwork('art-0201', 'artist-02', 1, 40),
  artwork('art-0202', 'artist-02', 2, 18),
  artwork('art-0301', 'artist-03', 1, 27),
  artwork('art-0302', 'artist-03', 2, 12),
  artwork('art-0303', 'artist-03', 3, 5),
];

export function artistById(id: string): Artist {
  return ARTISTS.find((a) => a.id === id) ?? ARTISTS[0];
}

export function artworkById(id: string): Artwork {
  return ARTWORKS.find((a) => a.id === id) ?? ARTWORKS[0];
}

export function artworksOf(artistId: string): Artwork[] {
  return ARTWORKS.filter((a) => a.artistId === artistId);
}

// ───────────────────────── 펀딩 ─────────────────────────
// 방식: 목표 금액을 채워야 성사되는 리워드형(All-or-Nothing).
// 모든 리워드는 실물이다 — 리워드 없는 순수 후원(기부)은 넣지 않는다
// (App Store 심사 지침 3.2.2: 승인된 비영리 단체가 아니면 앱 안 모금 불가).

export interface FundingReward {
  id: string;
  title: string;
  detail: string;
  price: number;
  /** 한정 수량. 없으면 무제한 */
  limit?: number;
  /** 예시 기후원 수 */
  baseClaimed: number;
  /** 예상 발송 */
  delivery: string;
}

export interface FundingProject {
  id: string;
  artistId: string;
  artworkId: string;
  title: string;
  summary: string;
  goal: number;
  /** 예시 기모금액 (내 후원 제외) */
  baseRaised: number;
  baseBackers: number;
  endsAt: number;
  rewards: FundingReward[];
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const START = Date.now();

export const FUNDING_PROJECTS: FundingProject[] = [
  {
    id: 'fund-01',
    artistId: 'artist-01',
    artworkId: 'art-0101',
    title: 'ARTIST 01 에디션 키링 제작',
    summary: '작품 제목 1을 담은 한정판 NFC 키링을 제작합니다.',
    goal: 3000000,
    baseRaised: 2140000,
    baseBackers: 86,
    endsAt: START + 12 * DAY,
    rewards: [
      { id: 'r1', title: '에디션 키링 1개', detail: 'NFC 키링 1개 · 작가 엽서 1장', price: 19000, baseClaimed: 52, delivery: '2027년 2월' },
      { id: 'r2', title: '에디션 키링 2개 세트', detail: 'NFC 키링 2개 · 작가 엽서 2장', price: 35000, baseClaimed: 27, delivery: '2027년 2월' },
      { id: 'r3', title: '사인 에디션', detail: 'NFC 키링 1개 · 사인 프린트(A4)', price: 89000, limit: 30, baseClaimed: 7, delivery: '2027년 3월' },
    ],
  },
  {
    id: 'fund-02',
    artistId: 'artist-02',
    artworkId: 'art-0201',
    title: 'ARTIST 02 첫 개인전 도록',
    summary: '첫 개인전 작품을 모은 도록과 키링을 함께 제작합니다.',
    goal: 5000000,
    baseRaised: 1250000,
    baseBackers: 34,
    endsAt: START + 25 * DAY,
    rewards: [
      { id: 'r1', title: '도록 1권', detail: '도록 1권', price: 28000, baseClaimed: 20, delivery: '2027년 3월' },
      { id: 'r2', title: '도록 + 키링', detail: '도록 1권 · NFC 키링 1개', price: 45000, baseClaimed: 14, delivery: '2027년 3월' },
    ],
  },
];

export function fundingById(id: string): FundingProject {
  return FUNDING_PROJECTS.find((p) => p.id === id) ?? FUNDING_PROJECTS[0];
}

// ───────────────────────── 경매 ─────────────────────────
// 방식: 영국식(오름) 온라인 경매. 최고가 입찰자가 낙찰.

export interface AuctionBid {
  /** 가린 입찰자 표시명 */
  bidder: string;
  amount: number;
  at: number;
  mine?: boolean;
}

export interface AuctionLot {
  id: string;
  artworkId: string;
  lotNo: number;
  startPrice: number;
  /** 추정가 범위 */
  estimateLow: number;
  estimateHigh: number;
  endsAt: number;
  /** 예시 입찰 내역 (오래된 순) */
  baseBids: AuctionBid[];
}

export const AUCTION_LOTS: AuctionLot[] = [
  {
    id: 'lot-01',
    artworkId: 'art-0102',
    lotNo: 1,
    startPrice: 300000,
    estimateLow: 500000,
    estimateHigh: 900000,
    endsAt: START + 2 * DAY + 5 * HOUR,
    baseBids: [
      { bidder: 'kim***', amount: 300000, at: START - 20 * HOUR },
      { bidder: 'art***', amount: 320000, at: START - 9 * HOUR },
      { bidder: 'lee***', amount: 350000, at: START - 2 * HOUR },
    ],
  },
  {
    id: 'lot-02',
    artworkId: 'art-0201',
    lotNo: 2,
    startPrice: 800000,
    estimateLow: 1200000,
    estimateHigh: 2000000,
    endsAt: START + 6 * HOUR,
    baseBids: [
      { bidder: 'cho***', amount: 800000, at: START - 30 * HOUR },
      { bidder: 'par***', amount: 850000, at: START - 5 * HOUR },
    ],
  },
  {
    id: 'lot-03',
    artworkId: 'art-0301',
    lotNo: 3,
    startPrice: 150000,
    estimateLow: 200000,
    estimateHigh: 400000,
    // 마감 임박 자동 연장을 바로 확인할 수 있게 3분 뒤 마감하는 예시
    endsAt: START + 3 * 60 * 1000,
    baseBids: [],
  },
];

export function lotById(id: string): AuctionLot {
  return AUCTION_LOTS.find((l) => l.id === id) ?? AUCTION_LOTS[0];
}

/** 호가 단위 — 현재가 구간별 최소 인상 폭 (예시 규칙) */
export function bidIncrement(current: number): number {
  if (current < 300000) return 10000;
  if (current < 1000000) return 20000;
  if (current < 3000000) return 50000;
  return 100000;
}

/** 낙찰 수수료율(부가세 포함) — 예시. 실제 요율은 약관 확정 후 바꾼다 */
export const BUYER_PREMIUM_RATE = 0.165;

/** 마감 임박 자동 연장 — 마감 전 이 시간 안에 입찰이 들어오면 그 시각부터 이만큼 연장 */
export const AUTO_EXTEND_MS = 60 * 1000;

/** 남은 시간 표시 — "2일 5시간", "5시간 12분", "2분 08초", 지났으면 "마감" */
export function remainingText(endsAt: number, now: number): string {
  const ms = endsAt - now;
  if (ms <= 0) return '마감';
  const sec = Math.floor(ms / 1000);
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간 ${m}분`;
  return `${m}분 ${String(s).padStart(2, '0')}초`;
}

/** 공유 문구 — 웹 주소(딥링크)가 정해지기 전이라 글자만 공유한다 */
export function shareMessage(kind: 'artist' | 'artwork' | 'funding' | 'auction', title: string, artistName?: string): string {
  const head =
    kind === 'artist'
      ? `86400 작가 ${title}`
      : kind === 'artwork'
        ? `${artistName ?? ''} — ${title}`.trim()
        : kind === 'funding'
          ? `86400 펀딩 — ${title}`
          : `86400 경매 — ${title}`;
  return `${head}\n86400 앱에서 확인해 보세요.`;
}
