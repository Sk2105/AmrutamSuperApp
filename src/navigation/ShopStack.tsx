import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProductListScreen } from '@/modules/shop/screens/ProductListScreen';
import { ProductDetailScreen } from '@/modules/shop/screens/ProductDetailScreen';
import { CartScreen } from '@/modules/shop/screens/CartScreen';
import { CheckoutScreen } from '@/modules/shop/screens/CheckoutScreen';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type ShopStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
};

export type ShopScreenProps<T extends keyof ShopStackParamList> =
  NativeStackScreenProps<ShopStackParamList, T>;

const Stack = createNativeStackNavigator<ShopStackParamList>();

export function ShopStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={{ title: 'Shop' }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: 'Product' }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Cart' }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: 'Checkout' }}
      />
    </Stack.Navigator>
  );
}
