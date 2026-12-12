// 앱 진입점 — Flutter app.dart + main.dart 이식본
// 네비게이션 스택 + 전역 상태 Provider 구성

import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LinkWriterProvider } from '@/state/LinkWriterContext';
import { ShopProvider } from '@/state/ShopContext';
import { CommunityProvider } from '@/state/CommunityContext';
import { SplashScreen } from '@/screens/SplashScreen';
import { ShopHomeScreen } from '@/screens/shop/ShopHomeScreen';
import { MenuScreen } from '@/screens/shop/MenuScreen';
import { ProductScreen } from '@/screens/shop/ProductScreen';
import { CartScreen } from '@/screens/shop/CartScreen';
import { OrderScreen } from '@/screens/shop/OrderScreen';
import { OrderedScreen } from '@/screens/shop/OrderedScreen';
import { ArtistListScreen } from '@/screens/shop/ArtistListScreen';
import { ArtistPageScreen } from '@/screens/shop/ArtistPageScreen';
import { ArtworkScreen } from '@/screens/shop/ArtworkScreen';
import { LikesScreen } from '@/screens/shop/LikesScreen';
import { FundingListScreen } from '@/screens/shop/FundingListScreen';
import { FundingScreen } from '@/screens/shop/FundingScreen';
import { AuctionListScreen } from '@/screens/shop/AuctionListScreen';
import { AuctionScreen } from '@/screens/shop/AuctionScreen';
import { LoginScreen } from '@/screens/shop/LoginScreen';
import { MyPageScreen } from '@/screens/shop/MyPageScreen';
import { QnaScreen } from '@/screens/shop/QnaScreen';
import { OrdersScreen } from '@/screens/shop/OrdersScreen';
import { WishlistScreen } from '@/screens/shop/WishlistScreen';
import { AddressScreen } from '@/screens/shop/AddressScreen';
import { MyQnaScreen } from '@/screens/shop/MyQnaScreen';
import { NotificationScreen } from '@/screens/shop/NotificationScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { LinkTypeSelectScreen } from '@/screens/LinkTypeSelectScreen';
import { InstagramInputScreen } from '@/screens/InstagramInputScreen';
import { CustomUrlInputScreen } from '@/screens/CustomUrlInputScreen';
import { LinkEditScreen } from '@/screens/LinkEditScreen';
import { TagReadScreen } from '@/screens/TagReadScreen';
import { TagInfoScreen } from '@/screens/TagInfoScreen';
import { WriteCompleteScreen } from '@/screens/WriteCompleteScreen';
import { AppColors, AppFonts } from '@/theme/tokens';
import type { RootStackParamList } from '@/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

// 86400-app 디자인 — 순수 블랙 배경, 흰 글자, 구분선 #2A2A2A
const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: AppColors.background,
    card: AppColors.background,
    text: AppColors.textPrimary,
    primary: AppColors.textPrimary,
    border: AppColors.border,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <LinkWriterProvider>
        <ShopProvider>
        <CommunityProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
          <Stack.Navigator
            initialRouteName="Splash"
            screenOptions={{
              headerShadowVisible: false,
              headerStyle: { backgroundColor: AppColors.background },
              headerTintColor: AppColors.textPrimary,
              // 디자인 app-bar 제목 — text-15-w600
              headerTitleStyle: { fontFamily: AppFonts.semiBold, fontSize: 15 },
              headerTitleAlign: 'center',
              contentStyle: { backgroundColor: AppColors.background },
            }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            {/* SHOP — 각 화면이 디자인 app-bar(로고·장바구니)를 직접 그린다 */}
            <Stack.Screen name="ShopHome" component={ShopHomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Menu" component={MenuScreen} options={{ headerShown: false, animation: 'fade' }} />
            <Stack.Screen name="Product" component={ProductScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Order" component={OrderScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Ordered" component={OrderedScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ArtistList" component={ArtistListScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ArtistPage" component={ArtistPageScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Artwork" component={ArtworkScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Likes" component={LikesScreen} options={{ headerShown: false }} />
            <Stack.Screen name="FundingList" component={FundingListScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Funding" component={FundingScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AuctionList" component={AuctionListScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Auction" component={AuctionScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="MyPage" component={MyPageScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Qna" component={QnaScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Orders" component={OrdersScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Wishlist" component={WishlistScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Address" component={AddressScreen} options={{ headerShown: false }} />
            <Stack.Screen name="MyQna" component={MyQnaScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Notification" component={NotificationScreen} options={{ headerShown: false }} />
            <Stack.Screen
              name="LinkTypeSelect"
              component={LinkTypeSelectScreen}
              options={{ title: '링크 추가' }}
            />
            <Stack.Screen name="InstagramInput" component={InstagramInputScreen} options={{ title: '링크 추가' }} />
            <Stack.Screen name="CustomUrlInput" component={CustomUrlInputScreen} options={{ title: '링크 추가' }} />
            <Stack.Screen name="LinkEdit" component={LinkEditScreen} options={{ title: '링크 편집' }} />
            <Stack.Screen name="TagRead" component={TagReadScreen} options={{ title: '링크 보기' }} />
            <Stack.Screen name="TagInfo" component={TagInfoScreen} options={{ title: '태그 상태 확인' }} />
            <Stack.Screen
              name="WriteComplete"
              component={WriteCompleteScreen}
              options={{ title: '', headerBackVisible: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
        </CommunityProvider>
        </ShopProvider>
      </LinkWriterProvider>
    </SafeAreaProvider>
  );
}
