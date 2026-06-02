import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useProducts } from '@/hooks/use-products';
import { Product } from '@/api/products';
import { useCart } from '@/context/cart-context';

function ShopCard({ product }: { product: Product }) {
  const theme = useTheme();
  const { addToCart } = useCart();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.7 : 1 },
      ]}>
      <ThemedText type="smallBold">{product.name}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        ฿{product.price}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        In stock: {product.stock}
      </ThemedText>
      <TouchableOpacity style={styles.addButton} onPress={() => addToCart(product)}>
        <ThemedText type="small" style={styles.addButtonText}>+ Add to Cart</ThemedText>
      </TouchableOpacity>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { products, loading, error } = useProducts();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="subtitle" style={styles.heading}>
          Shop
        </ThemedText>
        {loading && <ActivityIndicator style={styles.centered} />}
        {error && (
          <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
            {error}
          </ThemedText>
        )}
        {!loading && !error && (
          <FlatList
            data={products}
            keyExtractor={(item: Product) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => (
              <ShopCard product={item} />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}
        {Platform.OS === 'web' && <ThemedText type="small">web</ThemedText>}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  heading: {
    paddingVertical: Spacing.three,
  },
  centered: {
    marginTop: Spacing.four,
    alignSelf: 'center',
  },
  grid: {
    gap: Spacing.two,
    paddingBottom: Spacing.three,
  },
  row: {
    gap: Spacing.two,
  },
  card: {
    flex: 1,
    borderRadius: Spacing.three,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
  },
  addButton: {
    backgroundColor: '#10B981',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one,
  },
  addButtonText: {
    color: '#FFFFFF',
  },
});
