import React, { useEffect, useMemo, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Search,
  Bell,
  Calendar,
  MapPin,
  Users,
  Heart,
  Bookmark,
  Plus,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  User,
} from 'lucide-react-native';

import COLORS from '../../constants/COLORS';
import { listenEvents } from '../../services/eventService';

const categories = ['Tümü', 'Konser', 'Seminer', 'Spor', 'Sosyal', 'Akademik'];

const fallbackImages = [
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=900&auto=format&fit=crop',
];

function formatFirebaseDate(value) {
  if (!value) return 'Tarih yok';

  let date;

  if (value.toDate) {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else {
    return 'Tarih yok';
  }

  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
  });
}

function normalizeEvent(item, index) {
  return {
    id: item.id,
    title: item.title || 'Etkinlik',
    type: item.category || 'Sosyal',
    date: formatFirebaseDate(item.startDate),
    place: item.location || 'Konum yok',
    participants: `${item.attendeeCount || 0} katılımcı`,
    liked: false,
    saved: false,
    image: item.coverURL || fallbackImages[index % fallbackImages.length],
    raw: item,
  };
}

export default function DiscoverScreen({
  onCreateEvent,
  onGoGroups,
  onGoMarket,
  onGoMessages,
  onGoProfile,
  onOpenEvent,
}) {
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [events, setEvents] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = listenEvents(
      (firebaseEvents) => {
        const mappedEvents = firebaseEvents.map((item, index) =>
          normalizeEvent(item, index)
        );

        setEvents(mappedEvents);
        setLoading(false);
      },
      (error) => {
        console.log('Discover events error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredEvents = useMemo(() => {
    let list = events;

    if (selectedCategory !== 'Tümü') {
      list = list.filter((item) => item.type === selectedCategory);
    }

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();

      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q) ||
          item.place.toLowerCase().includes(q)
      );
    }

    return list;
  }, [events, selectedCategory, searchText]);

  const featuredEvents = useMemo(() => {
    return filteredEvents.slice(0, 4);
  }, [filteredEvents]);

  const toggleLike = (id) => {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, liked: !item.liked } : item
      )
    );
  };

  const toggleSave = (id) => {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item
      )
    );
  };

  const handleOpenEvent = (event) => {
    if (onOpenEvent) {
      onOpenEvent(event.raw);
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
            <View style={styles.headerTextArea}>
              <Text style={styles.title}>Kampüste neler oluyor?</Text>
            </View>

            <Pressable style={styles.bellButton}>
              <Bell size={17} color={COLORS.text} strokeWidth={2.4} />

              <LinearGradient
                colors={[COLORS.red, COLORS.orange]}
                style={styles.bellBadge}
              >
                <Text style={styles.bellBadgeText}>3</Text>
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Search size={16} color={COLORS.textMuted} strokeWidth={2.4} />
            <TextInput
              placeholder="Etkinlik ara..."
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
              const active = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryChip,
                    active && styles.categoryChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      active && styles.categoryTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.loadingText}>Etkinlikler yükleniyor...</Text>
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Öne Çıkan</Text>

                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>

              {featuredEvents.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.featuredRow}
                >
                  {featuredEvents.map((item) => (
                    <Pressable
                      key={item.id}
                      style={styles.featuredCard}
                      onPress={() => handleOpenEvent(item)}
                    >
                      <ImageBackground
                        source={{ uri: item.image }}
                        style={styles.featuredImage}
                        imageStyle={styles.featuredImageStyle}
                      >
                        <LinearGradient
                          colors={[
                            'rgba(5,2,13,0.03)',
                            'rgba(5,2,13,0.72)',
                          ]}
                          style={styles.imageOverlay}
                        />
                      </ImageBackground>

                      <View style={styles.featuredBody}>
                        <View style={styles.featuredBadge}>
                          <Text style={styles.featuredBadgeText}>
                            {item.type}
                          </Text>
                        </View>

                        <Text style={styles.featuredTitle} numberOfLines={2}>
                          {item.title}
                        </Text>

                        <View style={styles.featuredDateRow}>
                          <Calendar
                            size={11}
                            color={COLORS.textSoft}
                            strokeWidth={2.2}
                          />
                          <Text style={styles.featuredDate}>{item.date}</Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyTitle}>Henüz etkinlik yok</Text>
                  <Text style={styles.emptyText}>
                    Firebase events koleksiyonuna etkinlik ekleyince burada
                    görünecek.
                  </Text>
                </View>
              )}

              <Text style={styles.allTitle}>Tüm Etkinlikler</Text>

              {filteredEvents.map((event) => (
                <Pressable
                  key={event.id}
                  style={styles.eventCard}
                  onPress={() => handleOpenEvent(event)}
                >
                  <View style={styles.eventIconCircle}>
                    <Calendar
                      size={18}
                      color={COLORS.orange}
                      strokeWidth={2.4}
                    />
                  </View>

                  <View style={styles.eventInfo}>
                    <Text style={styles.eventTitle} numberOfLines={1}>
                      {event.title}
                    </Text>

                    <View style={styles.eventMetaRow}>
                      <Calendar
                        size={12}
                        color={COLORS.textSoft}
                        strokeWidth={2.2}
                      />
                      <Text style={styles.eventMeta}>{event.date}</Text>

                      <MapPin
                        size={12}
                        color={COLORS.textSoft}
                        strokeWidth={2.2}
                      />
                      <Text style={styles.eventPlace} numberOfLines={1}>
                        {event.place}
                      </Text>
                    </View>

                    <View style={styles.eventMetaRow}>
                      <Users
                        size={12}
                        color={COLORS.textSoft}
                        strokeWidth={2.2}
                      />
                      <Text style={styles.eventMeta}>
                        {event.participants}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.eventRight}>
                    <View style={styles.eventTypeBadge}>
                      <Text style={styles.eventTypeText}>{event.type}</Text>
                    </View>

                    <View style={styles.eventActions}>
                      <Pressable onPress={() => toggleLike(event.id)}>
                        <Heart
                          size={18}
                          color={event.liked ? COLORS.red : COLORS.textSoft}
                          fill={event.liked ? COLORS.red : 'transparent'}
                          strokeWidth={2.4}
                        />
                      </Pressable>

                      <Pressable onPress={() => toggleSave(event.id)}>
                        <Bookmark
                          size={18}
                          color={
                            event.saved ? COLORS.orange : COLORS.textSoft
                          }
                          fill={event.saved ? COLORS.orange : 'transparent'}
                          strokeWidth={2.4}
                        />
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              ))}
            </>
          )}

          <View style={{ height: 110 }} />
        </ScrollView>

        <Pressable onPress={onCreateEvent} style={styles.fab}>
          <LinearGradient
            colors={[COLORS.orange, COLORS.red]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <Plus size={25} color={COLORS.text} strokeWidth={2.8} />
          </LinearGradient>
        </Pressable>

        <View style={styles.tabBar}>
          <TabItem
            active
            icon={
              <Calendar size={19} color={COLORS.orange} strokeWidth={2.3} />
            }
            label="Discover"
          />

          <TabItem
            icon={
              <LayoutGrid
                size={19}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Groups"
            onPress={onGoGroups}
          />

          <TabItem
            icon={
              <ShoppingBag
                size={19}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Market"
            onPress={onGoMarket}
          />

          <TabItem
            icon={
              <MessageCircle
                size={19}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Messages"
            onPress={onGoMessages}
          />

          <TabItem
            icon={
              <User size={19} color={COLORS.tabInactive} strokeWidth={2.3} />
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
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 100,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },

  headerTextArea: {
    flex: 1,
    paddingRight: 10,
  },

  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 22,
    letterSpacing: -0.3,
  },

  bellButton: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },

  bellBadge: {
    position: 'absolute',
    top: -6,
    right: -5,
    width: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bellBadgeText: {
    color: COLORS.text,
    fontSize: 9,
    fontWeight: '900',
  },

  searchBox: {
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11.5,
    fontWeight: '700',
    paddingVertical: 0,
  },

  categoryRow: {
    gap: 7,
    paddingBottom: 14,
  },

  categoryChip: {
    height: 27,
    borderRadius: 14,
    paddingHorizontal: 12,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryChipActive: {
    borderColor: COLORS.orange,
    backgroundColor: 'rgba(255,122,24,0.08)',
  },

  categoryText: {
    color: COLORS.textSoft,
    fontSize: 10,
    fontWeight: '900',
  },

  categoryTextActive: {
    color: COLORS.orange,
  },

  loadingBox: {
    minHeight: 180,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  loadingText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '800',
  },

  emptyBox: {
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 16,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 6,
  },

  emptyText: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 17,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 13.5,
    fontWeight: '900',
    marginRight: 8,
  },

  liveBadge: {
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(16,185,129,0.18)',
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
  },

  liveText: {
    color: COLORS.green,
    fontSize: 8.5,
    fontWeight: '900',
  },

  featuredRow: {
    gap: 10,
    paddingBottom: 16,
  },

  featuredCard: {
    width: 132,
    height: 140,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  featuredImage: {
    height: 72,
  },

  featuredImageStyle: {
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    resizeMode: 'cover',
  },

  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  featuredBody: {
    flex: 1,
    paddingHorizontal: 9,
    paddingTop: 7,
    paddingBottom: 7,
  },

  featuredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(139,92,246,0.32)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9,
    marginBottom: 5,
  },

  featuredBadgeText: {
    color: COLORS.purpleSoft,
    fontSize: 8.5,
    fontWeight: '900',
  },

  featuredTitle: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 13,
    marginBottom: 4,
  },

  featuredDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 'auto',
  },

  featuredDate: {
    color: COLORS.textSoft,
    fontSize: 8.5,
    fontWeight: '800',
  },

  allTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 10,
  },

  eventCard: {
    minHeight: 68,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },

  eventIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,122,24,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  eventInfo: {
    flex: 1,
    paddingRight: 6,
  },

  eventTitle: {
    color: COLORS.text,
    fontSize: 11.5,
    fontWeight: '900',
    marginBottom: 5,
  },

  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },

  eventMeta: {
    color: COLORS.textSoft,
    fontSize: 9.5,
    fontWeight: '700',
  },

  eventPlace: {
    color: COLORS.textSoft,
    fontSize: 9.5,
    fontWeight: '700',
    maxWidth: 112,
  },

  eventRight: {
    width: 60,
    alignItems: 'flex-end',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
  },

  eventTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255,122,24,0.13)',
  },

  eventTypeText: {
    color: COLORS.orange,
    fontSize: 8.5,
    fontWeight: '900',
  },

  eventActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  fab: {
    position: 'absolute',
    right: 22,
    bottom: 84,
    zIndex: 20,
  },

  fabGradient: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 76,
    backgroundColor: '#130D1D',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 14,
    paddingHorizontal: 8,
    zIndex: 10,
  },

  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 54,
  },

  tabText: {
    color: COLORS.tabInactive,
    fontSize: 9.5,
    fontWeight: '800',
  },

  tabTextActive: {
    color: COLORS.orange,
  },
});