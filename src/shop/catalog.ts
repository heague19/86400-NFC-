// 쇼핑 상품 카탈로그 — 86400-app 디자인(index.html)의 예시 데이터를 그대로 옮긴 것.
// ⚠️ 서버·재고·결제가 아직 없다. 가격·상품 구성은 자리 표시용 예시이며,
//    실제 판매 연동 전까지 이 파일이 유일한 데이터 소스다.

import type { ImageSourcePropType } from 'react-native';

export const SHOP_IMAGES = {
  artworkBanner: require('../assets/shop/artwork_banner.png'),
  whiteSilver: require('../assets/shop/product_white_silver.jpg'),
  blackDarkSilver: require('../assets/shop/product_black_dark_silver.png'),
  threeColors: require('../assets/shop/product_three_colors.jpg'),
  front: require('../assets/shop/product_front.jpg'),
  fourViews: require('../assets/shop/product_four_views.jpg'),
  christmas: require('../assets/shop/product_christmas.jpg'),
} as const;

export interface Product {
  id: string;
  /** 카드·상세의 영문 이름 (디자인 text-13 / text-30-w800-cobalt) */
  name: string;
  /** 상세의 한 줄 설명 */
  subtitle: string;
  listPrice: number;
  salePrice: number;
  image: ImageSourcePropType;
  /** 카드 이미지 맞춤 — 디자인 img-contain / img-cover */
  fit: 'contain' | 'cover';
  /** 사진 좌상단 라벨 (디자인 product-card__label) */
  label?: string;
  /** 단품이면 색상 전환 대상 상품 id 목록 */
  colorIds?: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'white-silver',
    name: 'WHITE SILVER',
    subtitle: 'ONE SECOND NFC 키링',
    listPrice: 18900,
    salePrice: 15900,
    image: SHOP_IMAGES.whiteSilver,
    fit: 'contain',
    label: '86400 | NFC Keyring',
    colorIds: ['white-silver', 'black-dark-silver', 'christmas'],
  },
  {
    id: 'set-all-colors',
    name: 'SET · ALL COLORS',
    subtitle: 'ONE SECOND NFC 키링 3종 세트',
    listPrice: 57700,
    salePrice: 42900,
    image: SHOP_IMAGES.threeColors,
    fit: 'contain',
  },
  {
    id: 'set-white-black',
    name: 'SET · WHITE + BLACK',
    subtitle: 'ONE SECOND NFC 키링 2종 세트',
    listPrice: 37800,
    salePrice: 29900,
    image: SHOP_IMAGES.front,
    fit: 'contain',
  },
  {
    id: 'black-dark-silver',
    name: 'BLACK DARK SILVER',
    subtitle: 'ONE SECOND NFC 키링',
    listPrice: 18900,
    salePrice: 15900,
    image: SHOP_IMAGES.blackDarkSilver,
    fit: 'contain',
    label: '86400 | NFC Keyring',
    colorIds: ['white-silver', 'black-dark-silver', 'christmas'],
  },
  {
    id: 'set-white-christmas',
    name: 'SET · WHITE + CHRISTMAS',
    subtitle: 'ONE SECOND NFC 키링 2종 세트',
    listPrice: 38800,
    salePrice: 30900,
    image: SHOP_IMAGES.fourViews,
    fit: 'contain',
  },
  {
    id: 'christmas',
    name: 'CHRISTMAS · LIMITED',
    subtitle: 'ONE SECOND NFC 키링 · 한정판',
    listPrice: 19900,
    salePrice: 16900,
    image: SHOP_IMAGES.christmas,
    fit: 'contain',
    label: '86400 | Limited',
    colorIds: ['white-silver', 'black-dark-silver', 'christmas'],
  },
  {
    id: 'set-2-2',
    name: 'SET · 2 + 2',
    subtitle: 'ONE SECOND NFC 키링 4개 세트',
    listPrice: 75600,
    salePrice: 54900,
    image: SHOP_IMAGES.whiteSilver,
    fit: 'contain',
    label: '86400 | 2+2',
  },
  {
    id: 'set-3-3',
    name: 'SET · 3 + 3',
    subtitle: 'ONE SECOND NFC 키링 6개 세트',
    listPrice: 115400,
    salePrice: 79900,
    image: SHOP_IMAGES.threeColors,
    fit: 'contain',
  },
];

/** 홈 TRENDING NOW 4개 / 아래 세트 4개 (디자인 03·04 순서) */
export const TRENDING_IDS = ['white-silver', 'set-all-colors', 'set-white-black', 'black-dark-silver'];
export const SET_IDS = ['set-white-christmas', 'christmas', 'set-2-2', 'set-3-3'];

export const SHIPPING_FEE = 3000;

export function productById(id: string): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

/** 12,345 → "12,345원" (Intl 의존 없이) */
export function won(value: number): string {
  return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;
}
