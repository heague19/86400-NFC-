// 쇼핑 공용 UI — 86400-app 디자인의 공통 컴포넌트 이식
// app-bar(메뉴·로고·장바구니) / tab-bar(SHOP·MY KEYRING) / page-head / 상품 카드 / 가격 / 직각 스위치
// 아이콘은 디자인의 스트로크 SVG를 View·글자로 재현한다 (외부 아이콘 라이브러리 없음).

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RELEASE_SCOPE } from '@/config/releaseScope';
import { useShop } from '@/state/ShopContext';
import { won, type Product } from '@/shop/catalog';
import { APP_LOGO } from '@/theme/icons';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

export type ShopNav = NativeStackNavigationProp<RootStackParamList>;

/** 아직 서버·정책이 없는 동작 — 디자인에도 없는 화면이라 안내만 한다 */
export function notReady(what: string = '이 기능') {
  Alert.alert('준비 중', `${what}은 준비 중입니다.`);
}

/** ≡ 메뉴 아이콘 (디자인: 3줄, 마지막 줄 짧게) */
function MenuGlyph() {
  return (
    <View style={{ width: 24, gap: 5 }}>
      <View style={glyph.bar} />
      <View style={glyph.bar} />
      <View style={[glyph.bar, { width: 14 }]} />
    </View>
  );
}

/** 장바구니 아이콘 — 직각 가방 */
function BagGlyph() {
  return (
    <View style={{ width: 20, height: 21 }}>
      <View style={glyph.bagHandle} />
      <View style={glyph.bagBody} />
    </View>
  );
}

const glyph = StyleSheet.create({
  bar: { height: 1.5, width: 24, backgroundColor: AppColors.textPrimary },
  bagHandle: {
    position: 'absolute',
    top: 0,
    left: 4,
    width: 12,
    height: 9,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: AppColors.textPrimary,
  },
  bagBody: {
    position: 'absolute',
    top: 6,
    left: 0,
    width: 20,
    height: 15,
    borderWidth: 1.5,
    borderColor: AppColors.textPrimary,
    backgroundColor: AppColors.background,
  },
});

interface AppBarProps {
  /** 'menu' = 메뉴 열기(기본), 'back' = 뒤로, 'close' = 닫기(뒤로) */
  left?: 'menu' | 'back' | 'close';
  /** 투명 배경 위(홈 히어로)에서는 bottom border를 끄기 위함 */
  transparent?: boolean;
}

/** 디자인 app-bar — 좌: 메뉴/뒤로, 중앙: 가로형 로고, 우: 장바구니+개수 */
export function ShopAppBar({ left = 'menu', transparent }: AppBarProps) {
  const navigation = useNavigation<ShopNav>();
  const { cartCount } = useShop();

  const onLeft = () => {
    if (left === 'menu') navigation.navigate('Menu');
    else navigation.goBack();
  };

  return (
    <View style={[bar.root, transparent && { backgroundColor: 'transparent' }]}>
      <Pressable
        onPress={onLeft}
        accessibilityLabel={left === 'menu' ? '메뉴' : left === 'close' ? '닫기' : '뒤로'}
        style={({ pressed }) => [bar.iconBtn, pressed && { opacity: AppOpacity.pressed }]}
      >
        {left === 'menu' ? (
          <MenuGlyph />
        ) : (
          <Text style={bar.leftGlyph}>{left === 'close' ? '✕' : '←'}</Text>
        )}
      </Pressable>
      <Image source={APP_LOGO.wordmarkWhite} style={bar.logo} resizeMode="contain" />
      {RELEASE_SCOPE.shop ? (
        <Pressable
          onPress={() => navigation.navigate('Cart')}
          accessibilityLabel={`장바구니, ${cartCount}개`}
          style={({ pressed }) => [bar.iconBtn, bar.bagBtn, pressed && { opacity: AppOpacity.pressed }]}
        >
          <BagGlyph />
          <Text style={bar.bagCount}>{cartCount}</Text>
        </Pressable>
      ) : (
        // 쇼핑을 꺼 둔 동안은 장바구니 자리를 비워 로고를 가운데에 둔다
        <View style={bar.iconBtn} />
      )}
    </View>
  );
}

const bar = StyleSheet.create({
  root: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    backgroundColor: AppColors.background,
  },
  iconBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  bagBtn: { flexDirection: 'row', gap: 3 },
  leftGlyph: { fontSize: 22, color: AppColors.textPrimary, fontFamily: AppFonts.regular },
  logo: { width: 132, height: 18 },
  bagCount: { fontSize: 12, fontFamily: AppFonts.semiBold, color: AppColors.textPrimary },
});

/** 디자인 tab-bar — SHOP | MY KEYRING. 탭 전환은 루트 교체(reset)로 처리.
 *  쇼핑을 꺼 둔 출시 범위에서는 첫 탭이 ARTIST(작가 목록)가 된다. */
export function ShopTabBar({ active }: { active: 'shop' | 'keyring' }) {
  const navigation = useNavigation<ShopNav>();
  // 엣지 투 엣지에서 안드로이드 시스템 내비게이션(3버튼/제스처 바)이 탭 바를 덮는다 —
  // 시스템 바 높이만큼 아래 여백을 줘서 탭이 항상 그 위에 보이고 눌리게 한다.
  const insets = useSafeAreaInsets();
  const firstTab = RELEASE_SCOPE.shop ? 'ShopHome' : 'ArtistList';
  const go = (target: 'ShopHome' | 'ArtistList' | 'Home') => {
    navigation.reset({ index: 0, routes: [{ name: target }] });
  };
  return (
    <View style={[tab.root, { paddingBottom: insets.bottom }]}>
      <Pressable
        onPress={active === 'shop' ? undefined : () => go(firstTab)}
        style={({ pressed }) => [tab.link, pressed && { opacity: AppOpacity.pressed }]}
      >
        <Text style={[tab.label, active === 'shop' && tab.active]}>{RELEASE_SCOPE.shop ? 'SHOP' : 'ARTIST'}</Text>
      </Pressable>
      <Pressable
        onPress={active === 'keyring' ? undefined : () => go('Home')}
        style={({ pressed }) => [tab.link, pressed && { opacity: AppOpacity.pressed }]}
      >
        <Text style={[tab.label, active === 'keyring' && tab.active]}>MY KEYRING</Text>
      </Pressable>
    </View>
  );
}

const tab = StyleSheet.create({
  root: {
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    flexDirection: 'row',
    backgroundColor: AppColors.background,
  },
  link: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, fontFamily: AppFonts.regular, letterSpacing: 1, color: AppColors.textPrimary },
  active: {
    fontFamily: AppFonts.bold,
    textDecorationLine: 'underline',
  },
});

/** 디자인 page-head — 큰 코발트 제목 + 보조 한 줄 */
export function PageHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={head.root}>
      <Text style={AppText.displaySmall}>{title}</Text>
      {sub ? <Text style={head.sub}>{sub}</Text> : null}
    </View>
  );
}

const head = StyleSheet.create({
  root: { paddingVertical: 20, alignItems: 'center', gap: 8 },
  sub: { ...AppText.bodyMedium },
});

/** 공지 한 줄 (디자인 shared-div-1) */
export function NoticeBar({ text }: { text: string }) {
  return (
    <View style={notice.root}>
      <Text style={notice.text}>{text}</Text>
    </View>
  );
}

const notice = StyleSheet.create({
  root: {
    height: 36,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { ...AppText.bodySmall, fontSize: 12 },
});

/** 정가(줄 긋기) + 할인가 */
export function PriceBlock({ list, sale, align = 'center' }: { list: number; sale: number; align?: 'center' | 'flex-start' }) {
  return (
    <View style={{ alignItems: align, gap: 3 }}>
      <Text style={price.list}>{won(list)}</Text>
      <Text style={price.sale}>{won(sale)}</Text>
    </View>
  );
}

const price = StyleSheet.create({
  list: {
    fontSize: 12,
    fontFamily: AppFonts.regular,
    letterSpacing: 0.7,
    color: AppColors.textPrimary,
    textDecorationLine: 'line-through',
  },
  sale: { fontSize: 13, fontFamily: AppFonts.regular, letterSpacing: 0.8, color: AppColors.textPrimary },
});

/** 2열 상품 카드 (디자인 product-card) */
export function ProductGridCard({ product, onPress }: { product: Product; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [card.root, pressed && { opacity: AppOpacity.pressed }]}>
      <View style={card.imageBox}>
        <Image source={product.image} style={card.image} resizeMode={product.fit} />
        {product.label ? <Text style={card.label}>{product.label}</Text> : null}
      </View>
      <View style={card.info}>
        <Text style={card.name}>{product.name}</Text>
        <PriceBlock list={product.listPrice} sale={product.salePrice} />
      </View>
    </Pressable>
  );
}

const card = StyleSheet.create({
  root: { width: '50%', padding: 2 },
  imageBox: { height: 238, backgroundColor: AppColors.background },
  image: { width: '100%', height: '100%' },
  label: {
    position: 'absolute',
    left: 10,
    top: 10,
    fontSize: 9,
    fontFamily: AppFonts.regular,
    letterSpacing: 0.4,
    color: AppColors.textPrimary,
  },
  info: { height: 108, alignItems: 'center', justifyContent: 'center', gap: 8 },
  name: { fontSize: 13, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
});

/** 디자인 switch — 48x24 직사각형, 켜짐은 코발트 채움 + 흰 사각 노브 */
export function SquareSwitch({ value, onChange, label }: { value: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={sw.touch}
    >
      <View
        style={[
          sw.track,
          value ? sw.trackOn : null,
          { justifyContent: value ? 'flex-end' : 'flex-start' },
        ]}
      >
        <View style={sw.knob} />
      </View>
    </Pressable>
  );
}

const sw = StyleSheet.create({
  touch: { width: 48, height: 48, justifyContent: 'center' },
  track: {
    width: 48,
    height: 24,
    borderWidth: 1,
    borderColor: AppColors.textPrimary,
    backgroundColor: AppColors.background,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  trackOn: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  knob: { width: 16, height: 16, backgroundColor: AppColors.textPrimary },
});
