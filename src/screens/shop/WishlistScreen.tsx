// 관심 상품 — 86400-app 디자인 (#wishlist)

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHead, PriceBlock, ShopAppBar } from '@/components/shop/ShopUI';
import { useShop } from '@/state/ShopContext';
import { productById } from '@/shop/catalog';
import { AppColors, AppFonts, AppOpacity, AppText } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Wishlist'>;

export function WishlistScreen({ navigation }: Props) {
  const { wishlist, removeFromWishlist, addToCart } = useShop();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ShopAppBar left="back" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <PageHead title="WISHLIST" sub={`관심 상품 ${wishlist.length}개`} />

        {wishlist.length === 0 ? (
          <View style={styles.empty}>
            <Text style={AppText.bodyMedium}>관심 상품이 없습니다.</Text>
          </View>
        ) : null}

        <View style={styles.grid}>
          {wishlist.map((id) => {
            const product = productById(id);
            return (
              <View key={id} style={styles.cell}>
                <Pressable
                  onPress={() => navigation.navigate('Product', { id })}
                  style={({ pressed }) => [styles.imageBox, pressed && { opacity: AppOpacity.pressed }]}
                >
                  <Image source={product.image} style={styles.image} resizeMode={product.fit} />
                </Pressable>
                <View style={styles.info}>
                  <Text style={styles.name}>{product.name}</Text>
                  <PriceBlock list={product.listPrice} sale={product.salePrice} />
                  <View style={styles.actions}>
                    <Pressable onPress={() => addToCart(id)} style={styles.actionBtn}>
                      <Text style={styles.addText}>담기</Text>
                    </Pressable>
                    <Pressable onPress={() => removeFromWishlist(id)} style={styles.actionBtn}>
                      <Text style={styles.removeText}>삭제</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background },
  empty: { alignItems: 'center', paddingVertical: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  cell: { width: '50%', padding: 2 },
  imageBox: { height: 180 },
  image: { width: '100%', height: '100%' },
  info: { paddingTop: 10, alignItems: 'center', gap: 3 },
  name: { fontSize: 13, fontFamily: AppFonts.regular, letterSpacing: 0.5, color: AppColors.textPrimary },
  actions: { flexDirection: 'row', gap: 20 },
  actionBtn: { height: 48, justifyContent: 'center' },
  addText: { fontSize: 13, fontFamily: AppFonts.extraBold, color: AppColors.primary },
  removeText: { fontSize: 12, fontFamily: AppFonts.regular, color: AppColors.textPrimary },
});
