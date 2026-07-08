import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Bookmark,
  Share2,
  Star,
  Eye,
  ChevronRight,
} from 'lucide-react-native';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import {
  createMarketChat,
  increaseListingView,
} from '../../services/marketService';

const fallbackProduct = {
  id: 'fallback',
  title: 'Calculus Kitabı',
  price: 85,
  priceText: '85₺',
  conditionText: 'İyi Durumda',
  sellerName: 'Ayşe Yılmaz',
  sellerShort: 'AY',
  sellerRating: '4.8 puan',
  sellerSales: '23 satış',
  views: '148 görüntüleme',
  badge: 'Kitap',
  description:
    'Calculus: Early Transcendentals, 8. baskı. Temiz, üzerinde not yok. Sadece ilk 3 bölüm kullanıldı.',
  image:
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
  seller: {
    displayName: 'Ayşe Yılmaz',
  },
};

function getPriceText(item) {
  if (item.priceText) return item.priceText;
  if (typeof item.price === 'number') return `${item.price}₺`;
  return item.price || '0₺';
}

function getSellerName(item) {
  return (
    item.sellerName ||
    item.seller?.displayName ||
    item.seller ||
    'CampusConnect Kullanıcısı'
  );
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

export default function ListingDetailScreen({
  product,
  onBack,
  onContactSeller,
}) {
  const item = product || fallbackProduct;
  const [saved, setSaved] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const sellerName = getSellerName(item);
  const sellerShort = item.sellerShort || getSellerShort(sellerName);
  const priceText = getPriceText(item);

  useEffect(() => {
    if (!item?.id || item.id === 'fallback') return;

    increaseListingView(item.id).catch((error) => {
      console.log('increase listing view error:', error);
    });
  }, [item?.id]);

  const handleContactSeller = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Giriş gerekli', 'Satıcıyla iletişime geçmek için giriş yapmalısın.');
      return;
    }

    try {
      setChatLoading(true);

      const chatInfo = await createMarketChat({
        currentUser: user,
        listing: {
          ...item,
          seller: {
            ...(typeof item.seller === 'object' ? item.seller : {}),
            displayName: sellerName,
          },
        },
      });

      if (onContactSeller) {
        onContactSeller(chatInfo);
      }
    } catch (error) {
      console.log('create market chat error:', error);
      Alert.alert('Hata', 'Satıcıyla sohbet başlatılamadı.');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={{ uri: item.image || item.imageURL }}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <LinearGradient
            colors={['rgba(5,2,13,0.05)', 'rgba(5,2,13,0.72)']}
            style={styles.heroOverlay}
          />

          <View style={styles.heroActions}>
            <Pressable onPress={onBack} style={styles.circleButton}>
              <ArrowLeft size={19} color={COLORS.text} strokeWidth={2.5} />
            </Pressable>

            <View style={styles.rightActions}>
              <Pressable style={styles.circleButton}>
                <Share2 size={18} color={COLORS.text} strokeWidth={2.4} />
              </Pressable>

              <Pressable
                onPress={() => setSaved((prev) => !prev)}
                style={styles.circleButton}
              >
                <Bookmark
                  size={18}
                  color={saved ? COLORS.orange : COLORS.text}
                  fill={saved ? COLORS.orange : 'transparent'}
                  strokeWidth={2.4}
                />
              </Pressable>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.infoArea}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.price}>{priceText}</Text>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.purpleBadge}>
              <Text style={styles.purpleBadgeText}>
                {item.badge || item.category || 'İlan'}
              </Text>
            </View>

            <View style={styles.greenBadge}>
              <Text style={styles.greenBadgeText}>
                {item.conditionText || item.conditionLabel || 'İyi Durumda'}
              </Text>
            </View>

            <View style={styles.viewsRow}>
              <Eye size={14} color={COLORS.textSoft} strokeWidth={2.2} />
              <Text style={styles.viewsText}>
                {item.views || `${item.viewCount || 0} görüntüleme`}
              </Text>
            </View>
          </View>

          <Pressable style={styles.sellerCard}>
            <LinearGradient
              colors={[COLORS.orange, COLORS.red]}
              style={styles.sellerAvatar}
            >
              <Text style={styles.sellerAvatarText}>{sellerShort}</Text>
            </LinearGradient>

            <View style={styles.sellerInfo}>
              <Text style={styles.sellerLabel}>Satıcı</Text>
              <Text style={styles.sellerName}>{sellerName}</Text>

              <View style={styles.ratingRow}>
                <Star size={14} color="#FFB020" fill="#FFB020" />
                <Text style={styles.ratingText}>
                  {item.sellerRating || '5.0 puan'} ·{' '}
                  {item.sellerSales || 'Yeni satıcı'}
                </Text>
              </View>
            </View>

            <ChevronRight size={20} color={COLORS.textSoft} />
          </Pressable>

          <View style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>Açıklama</Text>
            <Text style={styles.description}>
              {item.description || 'Bu ilan için açıklama girilmemiş.'}
            </Text>
          </View>

          <Pressable onPress={handleContactSeller} disabled={chatLoading}>
            <LinearGradient
              colors={[COLORS.orange, COLORS.red, COLORS.purple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.contactButton, chatLoading && styles.disabledButton]}
            >
              {chatLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.contactText}>
                  Satıcıyla İletişime Geç
                </Text>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  content: {
    paddingBottom: 36,
  },

  hero: {
    height: 275,
  },

  heroImage: {
    resizeMode: 'cover',
  },

  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  heroActions: {
    paddingHorizontal: 18,
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  rightActions: {
    flexDirection: 'row',
    gap: 10,
  },

  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(25,17,35,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoArea: {
    paddingHorizontal: 22,
    paddingTop: 20,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 10,
  },

  title: {
    flex: 1,
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },

  price: {
    color: COLORS.orange,
    fontSize: 28,
    fontWeight: '900',
  },

  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 22,
    flexWrap: 'wrap',
  },

  purpleBadge: {
    backgroundColor: 'rgba(139,92,246,0.28)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },

  purpleBadgeText: {
    color: COLORS.purpleSoft,
    fontSize: 11,
    fontWeight: '900',
  },

  greenBadge: {
    backgroundColor: 'rgba(16,185,129,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },

  greenBadgeText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '900',
  },

  viewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  viewsText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
  },

  sellerCard: {
    minHeight: 82,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  sellerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  sellerAvatarText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },

  sellerInfo: {
    flex: 1,
  },

  sellerLabel: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },

  sellerName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 4,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  ratingText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
  },

  descriptionCard: {
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 20,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 10,
  },

  description: {
    color: COLORS.textSoft,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },

  contactButton: {
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  contactText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
  },
});