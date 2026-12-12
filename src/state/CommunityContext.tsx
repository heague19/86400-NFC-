// 좋아요 · 펀딩 후원 · 경매 입찰 로컬 상태.
// ⚠️ 서버가 없다.
//  - 좋아요: 이 기기에만 저장한다(AsyncStorage). 표시되는 수는 "예시 수 + 내 좋아요"다.
//  - 후원·입찰: 결제도 계약도 일어나지 않는 예시 동작이며, 앱을 재시작하면 사라진다
//    (장바구니와 같은 수준 — src/state/ShopContext.tsx).
// 실제 서비스에서는 입찰 순서·마감 시각·한정 수량을 반드시 서버가 판정해야 한다.

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  AUTO_EXTEND_MS,
  bidIncrement,
  lotById,
  type AuctionBid,
  type AuctionLot,
  type FundingProject,
} from '@/shop/community';

const LIKES_KEY = 'community_likes_v1';

export type LikeKind = 'artist' | 'artwork';

export interface Pledge {
  projectId: string;
  rewardId: string;
}

export interface LotView {
  /** 예시 내역 + 내 입찰, 오래된 순 */
  bids: AuctionBid[];
  /** 현재가 — 입찰이 없으면 시작가 */
  currentPrice: number;
  /** 다음에 낼 수 있는 최소 입찰가 */
  minNextBid: number;
  /** 자동 연장이 반영된 마감 시각 */
  endsAt: number;
  iAmTop: boolean;
  myBidCount: number;
}

export interface FundingView {
  raised: number;
  backers: number;
  percent: number;
  /** rewardId → 후원 수 (예시 + 내 후원) */
  claimed: Record<string, number>;
  myRewardIds: string[];
}

export type BidResult = { ok: true; extended: boolean } | { ok: false; reason: string };

interface CommunityState {
  isLiked: (kind: LikeKind, id: string) => boolean;
  toggleLike: (kind: LikeKind, id: string) => void;
  likeCount: (kind: LikeKind, id: string, base: number) => number;
  likedIds: (kind: LikeKind) => string[];
  pledges: Pledge[];
  pledge: (projectId: string, rewardId: string) => void;
  cancelPledge: (projectId: string, rewardId: string) => void;
  fundingView: (project: FundingProject) => FundingView;
  lotView: (lot: AuctionLot) => LotView;
  placeBid: (lotId: string, amount: number) => BidResult;
  myBidLotIds: string[];
}

const CommunityContext = createContext<CommunityState | null>(null);

const likeKey = (kind: LikeKind, id: string) => `${kind}:${id}`;

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [likes, setLikes] = useState<string[]>([]);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [myBids, setMyBids] = useState<Record<string, AuctionBid[]>>({});
  const [extendedEnds, setExtendedEnds] = useState<Record<string, number>>({});

  // 저장된 좋아요 불러오기 — 실패해도 빈 목록으로 계속한다
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(LIKES_KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const stored = parsed.filter((v): v is string => typeof v === 'string');
          // 불러오기 전에 누른 좋아요를 덮어쓰지 않도록 합친다
          setLikes((prev) => Array.from(new Set([...stored, ...prev])));
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggleLike = useCallback((kind: LikeKind, id: string) => {
    const key = likeKey(kind, id);
    setLikes((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      AsyncStorage.setItem(LIKES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const pledge = useCallback((projectId: string, rewardId: string) => {
    setPledges((prev) =>
      prev.some((p) => p.projectId === projectId && p.rewardId === rewardId) ? prev : [...prev, { projectId, rewardId }],
    );
  }, []);

  const cancelPledge = useCallback((projectId: string, rewardId: string) => {
    setPledges((prev) => prev.filter((p) => !(p.projectId === projectId && p.rewardId === rewardId)));
  }, []);

  const value = useMemo<CommunityState>(() => {
    const isLiked = (kind: LikeKind, id: string) => likes.includes(likeKey(kind, id));

    const lotView = (lot: AuctionLot): LotView => {
      const mine = myBids[lot.id] ?? [];
      const bids = [...lot.baseBids, ...mine];
      const top = bids.length > 0 ? bids[bids.length - 1] : undefined;
      const currentPrice = top ? top.amount : lot.startPrice;
      return {
        bids,
        currentPrice,
        minNextBid: top ? currentPrice + bidIncrement(currentPrice) : lot.startPrice,
        endsAt: extendedEnds[lot.id] ?? lot.endsAt,
        iAmTop: !!top?.mine,
        myBidCount: mine.length,
      };
    };

    const placeBid = (lotId: string, amount: number): BidResult => {
      const lot = lotById(lotId);
      const view = lotView(lot);
      const now = Date.now();
      if (now >= view.endsAt) return { ok: false, reason: '이미 마감된 경매입니다.' };
      if (view.iAmTop) return { ok: false, reason: '이미 최고가 입찰자입니다.' };
      if (amount < view.minNextBid) return { ok: false, reason: '최소 입찰가보다 낮습니다.' };
      const extended = view.endsAt - now < AUTO_EXTEND_MS;
      setMyBids((prev) => ({
        ...prev,
        [lotId]: [...(prev[lotId] ?? []), { bidder: '나', amount, at: now, mine: true }],
      }));
      if (extended) setExtendedEnds((prev) => ({ ...prev, [lotId]: now + AUTO_EXTEND_MS }));
      return { ok: true, extended };
    };

    const fundingView = (project: FundingProject): FundingView => {
      const myRewardIds = pledges.filter((p) => p.projectId === project.id).map((p) => p.rewardId);
      const claimed: Record<string, number> = {};
      let mineTotal = 0;
      for (const reward of project.rewards) {
        const isMine = myRewardIds.includes(reward.id);
        claimed[reward.id] = reward.baseClaimed + (isMine ? 1 : 0);
        if (isMine) mineTotal += reward.price;
      }
      const raised = project.baseRaised + mineTotal;
      return {
        raised,
        backers: project.baseBackers + (myRewardIds.length > 0 ? 1 : 0),
        percent: Math.floor((raised / project.goal) * 100),
        claimed,
        myRewardIds,
      };
    };

    return {
      isLiked,
      toggleLike,
      likeCount: (kind, id, base) => base + (isLiked(kind, id) ? 1 : 0),
      likedIds: (kind) => likes.filter((k) => k.startsWith(`${kind}:`)).map((k) => k.slice(kind.length + 1)),
      pledges,
      pledge,
      cancelPledge,
      fundingView,
      lotView,
      placeBid,
      myBidLotIds: Object.keys(myBids),
    };
  }, [likes, pledges, myBids, extendedEnds, toggleLike, pledge, cancelPledge]);

  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}

export function useCommunity(): CommunityState {
  const value = useContext(CommunityContext);
  if (!value) throw new Error('useCommunity must be used within CommunityProvider');
  return value;
}

/** 1초마다 갱신되는 현재 시각 — 마감 카운트다운용 */
export function useNow(intervalMs: number = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
