import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Filter,
  BookOpen,
  Cpu,
  Shirt,
  Bookmark,
  Plus,
  Calendar,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  User,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import COLORS from '../../constants/COLORS';
import { listenListings } from '../../services/marketService';

const categories = [
  { id: 'all', label: 'Tümü', icon: null },
  { id: 'book', label: 'Kitap', icon: BookOpen },
  { id: 'electronic', label: 'Elektronik', icon: Cpu },
  { id: 'clothes', label: 'Giyim', icon: Shirt },
];

const fallbackImage =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop';

function getCategoryId(category) {
  if (!category) return 'book';

  const value = category.toLowerCase();

  if (value.includes('kitap')) return 'book';
  if (value.includes('elektronik')) return 'electronic';
  if (value.includes('giyim')) return 'clothes';

  return 'book';
}

function getConditionText(condition, conditionLabel) {
  if (conditionLabel) return conditionLabel;

  if (!condition) return 'İyi';

  const value = condition.toLowerCase();

  if (value === 'new') return 'Yeni';
  if (value === 'like-new') return 'Sıfır Gibi';
  if (value === 'good') return 'İyi Durumda';
  if (value === 'fair') return 'Kullanılmış';
  if (value === 'needs-repair') return 'Tamir gerekebilir';

  return condition;
}

function getSellerShort(name) {
  if (!name) return 'CC';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function normalizeListing(item) {
  const sellerName =
    item.seller?.displayName || item.sellerName || 'CampusConnect Kullanıcısı';

  return {
    id: item.id,
    raw: item,

    category: getCategoryId(item.category),
    title: item.title || 'İlan',
    price: `${item.price || 0}₺`,
    priceNumber: item.price || 0,

    condition: getConditionText(item.condition, item.conditionLabel),
    seller: sellerName,
    sellerShort: getSellerShort(sellerName),
    sellerRating: '5.0 puan',
    sellerSales: 'Yeni satıcı',

    views: `${item.viewCount || 0} görüntüleme`,
    badge: item.category || 'Diğer',
    description: item.description || '',

    image: item.imageURL || item.imageURLs?.[0] || fallbackImage,
    saved: false,
  };
}

export default function MarketHomeScreen({
  onGoDiscover,
  onGoGroups,
  onGoMessages,
  onGoProfile,
  onOpenProduct,
  onCreateListing,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [items, setItems] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = listenListings(
      (firebaseListings) => {
        const mapped = firebaseListings.map(normalizeListing);
        setItems(mapped);
        setLoading(false);
      },
      (error) => {
        console.log('Market listings error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredItems = useMemo(() => {
    let list = items;

    if (selectedCategory !== 'all') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();

      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          item.condition.toLowerCase().includes(q) ||
          item.seller.toLowerCase().includes(q)
      );
    }

    return list;
  }, [selectedCategory, items, searchText]);

  const toggleSave = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item
      )
    );
  };

  const handleOpenProduct = (item) => {
    if (onOpenProduct) {
      onOpenProduct({
        ...item,
        ...item.raw,
        image: item.image,
        priceText: item.price,
        conditionText: item.condition,
        sellerName: item.seller,
        sellerShort: item.sellerShort,
        badge: item.badge,
        views: item.views,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>İkinci El Market</Text>

            <Pressable style={styles.filterButton}>
              <Filter size={22} color={COLORS.textSoft} strokeWidth={2.4} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Search size={18} color={COLORS.textMuted} strokeWidth={2.4} />

            <TextInput
              placeholder="Ürün, kitap, eşya ara..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {categories.map((category) => {
              const active = selectedCategory === category.id;
              const Icon = category.icon;

              return (
                <Pressable
                  key={category.id}
                  onPress={() => setSelectedCategory(category.id)}
                  style={[
                    styles.categoryChip,
                    active && styles.categoryChipActive,
                  ]}
                >
                  {Icon && (
                    <Icon
                      size={14}
                      color={active ? COLORS.orange : COLORS.textSoft}
                      strokeWidth={2.3}
                    />
                  )}

                  <Text
                    style={[
                      styles.categoryText,
                      active && styles.categoryTextActive,
                    ]}
                  >
                    {category.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.loadingText}>İlanlar yükleniyor...</Text>
            </View>
          ) : filteredItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Henüz ilan yok</Text>
              <Text style={styles.emptyText}>
                Firebase listings koleksiyonuna ilan ekleyince burada görünecek.
              </Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filteredItems.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenProduct(item)}
                  style={styles.productCard}
                >
                  <ImageBackground
                    source={{ uri: item.image }}
                    style={styles.productImage}
                    imageStyle={styles.productImageStyle}
                  >
                    <LinearGradient
                      colors={['rgba(5,2,13,0.02)', 'rgba(5,2,13,0.42)']}
                      style={styles.imageOverlay}
                    />

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleSave(item.id);
                      }}
                      style={styles.saveButton}
                    >
                      <Bookmark
                        size={15}
                        color={item.saved ? COLORS.orange : COLORS.textSoft}
                        fill={item.saved ? COLORS.orange : 'transparent'}
                        strokeWidth={2.4}
                      />
                    </Pressable>
                  </ImageBackground>

                  <View style={styles.productBody}>
                    <Text style={styles.productTitle} numberOfLines={1}>
                      {item.title}
                    </Text>

                    <Text style={styles.price}>{item.price}</Text>

                    <View style={styles.productBottom}>
                      <View style={styles.conditionBadge}>
                        <Text style={styles.conditionText} numberOfLines={1}>
                          {item.condition}
                        </Text>
                      </View>

                      <View style={styles.sellerCircle}>
                        <Text style={styles.sellerText}>
                          {item.sellerShort}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>

        <Pressable onPress={onCreateListing} style={styles.fab}>
          <LinearGradient
            colors={[COLORS.orange, COLORS.red]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <Plus size={28} color={COLORS.text} strokeWidth={2.7} />
          </LinearGradient>
        </Pressable>

        <View style={styles.tabBar}>
          <TabItem
            icon={
              <Calendar
                size={21}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Discover"
            onPress={onGoDiscover}
          />

          <TabItem
            icon={
              <LayoutGrid
                size={21}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Groups"
            onPress={onGoGroups}
          />

          <TabItem
            active
            icon={
              <ShoppingBag
                size={21}
                color={COLORS.orange}
                strokeWidth={2.3}
              />
            }
            label="Market"
          />

          <TabItem
            icon={
              <MessageCircle
                size={21}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Messages"
            onPress={onGoMessages}
          />

          <TabItem
            icon={
              <User size={21} color={COLORS.tabInactive} strokeWidth={2.3} />
            }
            label="Profile"
            onPress={onGoProfile}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function TabItem({ icon, label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      {icon}

      <Text style={[styles.tabText, active && styles.tabTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  scroll: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 44,
    paddingBottom: 95,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  title: {
    color: COLORS.text,
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: -0.6,
  },

  filterButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchBox: {
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 15,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 0,
  },

  categoryRow: {
    gap: 9,
    paddingBottom: 18,
  },

  categoryChip: {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  categoryChipActive: {
    borderColor: COLORS.orange,
    backgroundColor: 'rgba(255,122,24,0.09)',
  },

  categoryText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '900',
  },

  categoryTextActive: {
    color: COLORS.orange,
  },

  loadingBox: {
    minHeight: 240,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  loadingText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '800',
  },

  emptyBox: {
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 6,
  },

  emptyText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 18,
  },

  productCard: {
    width: '48%',
    height: 198,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  productImage: {
    height: 98,
    justifyContent: 'flex-end',
  },

  productImageStyle: {
    resizeMode: 'cover',
  },

  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  saveButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: 'rgba(20,13,30,0.70)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  productBody: {
    flex: 1,
    paddingHorizontal: 11,
    paddingTop: 10,
    paddingBottom: 10,
  },

  productTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 4,
  },

  price: {
    color: COLORS.orange,
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 9,
  },

  productBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  conditionBadge: {
    backgroundColor: 'rgba(16,185,129,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    maxWidth: 90,
  },

  conditionText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '900',
  },

  sellerCircle: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sellerText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '900',
  },

  fab: {
    position: 'absolute',
    right: 22,
    bottom: 88,
    zIndex: 20,
  },

  fabGradient: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: '#130D1D',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 16,
    paddingHorizontal: 10,
    zIndex: 10,
  },

  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 58,
  },

  tabText: {
    color: COLORS.tabInactive,
    fontSize: 11,
    fontWeight: '800',
  },

  tabTextActive: {
    color: COLORS.orange,
  },
});