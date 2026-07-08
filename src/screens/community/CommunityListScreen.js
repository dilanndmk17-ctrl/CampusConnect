import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Calendar,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  User,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import {
  joinCommunity,
  listenCommunities,
  listenCommunityMembers,
} from '../../services/communityService';

const fallbackCommunities = [
  {
    id: 'music',
    name: 'Müzik Topluluğu',
    category: 'Sanat',
    memberCount: 1240,
    joined: true,
    description:
      'Kampüsün en büyük müzik topluluğu. Konserler, atölyeler ve daha fazlası.',
    image:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop',
    avatarImage:
      'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'software',
    name: 'Yazılım Kulübü',
    category: 'Teknoloji',
    memberCount: 890,
    joined: true,
    description:
      'Yazılım, mobil uygulama, yapay zeka ve teknoloji projeleri üzerine çalışan öğrenci kulübü.',
    image:
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1000&auto=format&fit=crop',
    avatarImage:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'sport',
    name: 'Spor Birliği',
    category: 'Spor',
    memberCount: 567,
    joined: false,
    description:
      'Futbol, basketbol, voleybol ve kampüs spor etkinliklerini takip edebileceğin topluluk.',
    image:
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop',
    avatarImage:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 'cinema',
    name: 'Sinema Kulübü',
    category: 'Eğlence',
    memberCount: 432,
    joined: false,
    description:
      'Film gösterimleri, sinema sohbetleri ve kampüs içi kısa film etkinlikleri burada.',
    image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000&auto=format&fit=crop',
    avatarImage:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=500&auto=format&fit=crop',
  },
];

function formatMemberCount(count) {
  const number = Number(count) || 0;

  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)} bin üye`;
  }

  return `${number} üye`;
}

function normalizeCommunity(item) {
  return {
    id: item.id,
    name: item.name || 'Topluluk',
    category: item.category || 'Sosyal',
    members: formatMemberCount(item.memberCount || 0),
    memberCount: item.memberCount || 0,
    joined: item.joined || false,
    description: item.description || '',
    image:
      item.coverURL ||
      item.image ||
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop',
    avatarImage:
      item.iconURL ||
      item.avatarImage ||
      'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=500&auto=format&fit=crop',
    raw: item,
  };
}

export default function CommunityListScreen({
  onGoDiscover,
  onGoMarket,
  onGoMessages,
  onGoProfile,
  onOpenCommunity,
}) {
  const [tab, setTab] = useState('joined');
  const [communities, setCommunities] = useState(
    fallbackCommunities.map(normalizeCommunity)
  );
  const [joinedIds, setJoinedIds] = useState(['music', 'software']);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  const currentUser = auth.currentUser;

  useEffect(() => {
    const unsubscribe = listenCommunities(
      (firebaseCommunities) => {
        if (firebaseCommunities.length > 0) {
          const mapped = firebaseCommunities.map(normalizeCommunity);
          setCommunities(mapped);
        }

        setLoading(false);
      },
      (error) => {
        console.log('Communities Firestore error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser?.uid || communities.length === 0) return;

    const unsubscribers = communities.map((community) =>
      listenCommunityMembers(
        community.id,
        (members) => {
          const isJoined = members.some(
            (member) =>
              member.userId === currentUser.uid || member.id === currentUser.uid
          );

          setJoinedIds((prev) => {
            const hasId = prev.includes(community.id);

            if (isJoined && !hasId) {
              return [...prev, community.id];
            }

            if (!isJoined && hasId && !community.raw?.joined) {
              return prev.filter((id) => id !== community.id);
            }

            return prev;
          });
        },
        (error) => {
          console.log('Community members error:', error);
        }
      )
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [communities.length, currentUser?.uid]);

  const data = useMemo(() => {
    let list = communities
      .map((item) => ({
        ...item,
        joined: joinedIds.includes(item.id),
        members: formatMemberCount(item.memberCount || 0),
      }))
      .filter((item) =>
        tab === 'joined' ? item.joined : !item.joined
      );

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();

      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    return list;
  }, [communities, joinedIds, tab, searchText]);

  const handleJoinCommunity = async (community) => {
    if (!currentUser) {
      Alert.alert('Giriş gerekli', 'Topluluğa katılmak için giriş yapmalısın.');
      return;
    }

    setJoinedIds((prev) => {
      if (prev.includes(community.id)) return prev;
      return [...prev, community.id];
    });

    setCommunities((prev) =>
      prev.map((item) =>
        item.id === community.id
          ? {
              ...item,
              joined: true,
              memberCount: (item.memberCount || 0) + 1,
            }
          : item
      )
    );

    setTab('joined');

    try {
      await joinCommunity(community.id, currentUser);
    } catch (error) {
      console.log('Community join error:', error);
      Alert.alert('Hata', 'Topluluğa katılma işlemi tamamlanamadı.');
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
          <Text style={styles.title}>Topluluklar</Text>

          <View style={styles.searchBox}>
            <Search size={14} color={COLORS.textMuted} strokeWidth={2.4} />

            <TextInput
              placeholder="Topluluk ara..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          <View style={styles.switchBox}>
            <Pressable
              onPress={() => setTab('joined')}
              style={styles.switchItem}
            >
              {tab === 'joined' ? (
                <LinearGradient
                  colors={['#6D28D9', '#8B5CF6', '#A855F7']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.switchActive}
                >
                  <Text style={styles.switchActiveText}>Katıldıklarım</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.switchText}>Katıldıklarım</Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => setTab('discover')}
              style={styles.switchItem}
            >
              {tab === 'discover' ? (
                <LinearGradient
                  colors={['#FF8A00', '#FF6B1A', '#C2410C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.switchActive}
                >
                  <Text style={styles.switchActiveText}>Keşfet</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.switchText}>Keşfet</Text>
              )}
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.loadingText}>Topluluklar yükleniyor...</Text>
            </View>
          ) : data.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Topluluk bulunamadı</Text>
              <Text style={styles.emptyText}>
                Firebase communities koleksiyonuna topluluk ekleyince burada görünür.
              </Text>
            </View>
          ) : (
            data.map((item) => (
              <CommunityCard
                key={item.id}
                item={item}
                onPress={() => onOpenCommunity(item)}
                onJoin={() => handleJoinCommunity(item)}
              />
            ))
          )}

          <View style={{ height: 100 }} />
        </ScrollView>

        <View style={styles.tabBar}>
          <TabItem
            icon={
              <Calendar
                size={19}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Discover"
            onPress={onGoDiscover}
          />

          <TabItem
            active
            icon={
              <LayoutGrid
                size={19}
                color={COLORS.orange}
                strokeWidth={2.3}
              />
            }
            label="Groups"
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

function CommunityCard({ item, onPress, onJoin }) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <LinearGradient
        colors={['#39104D', '#271035', '#171020']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardCover}
      />

      <View style={styles.cardBottom}>
        <View style={styles.avatarWrapper}>
          <Image source={{ uri: item.avatarImage }} style={styles.avatarImage} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.communityName} numberOfLines={1}>
            {item.name}
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>

            <Text style={styles.memberText}>{item.members}</Text>
          </View>
        </View>

        {item.joined ? (
          <View style={styles.joinedBadge}>
            <Text style={styles.joinedText}>Katıldın</Text>
          </View>
        ) : (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onJoin();
            }}
            style={styles.joinButton}
          >
            <Text style={styles.joinText}>Katıl</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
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
    paddingBottom: 92,
  },

  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 14,
    letterSpacing: -0.3,
  },

  searchBox: {
    height: 38,
    borderRadius: 19,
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
    fontSize: 11,
    fontWeight: '700',
    paddingVertical: 0,
  },

  switchBox: {
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    flexDirection: 'row',
    padding: 3,
    marginBottom: 14,
  },

  switchItem: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  switchActive: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  switchText: {
    color: COLORS.textSoft,
    fontSize: 10,
    fontWeight: '900',
  },

  switchActiveText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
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
    padding: 16,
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

  card: {
    height: 120,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'visible',
    marginBottom: 12,
  },

  cardCover: {
    height: 48,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  cardBottom: {
    flex: 1,
    paddingHorizontal: 13,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    position: 'relative',
    overflow: 'visible',
  },

  avatarWrapper: {
    position: 'absolute',
    left: 13,
    top: -17,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.bg,
    overflow: 'hidden',
    backgroundColor: COLORS.input,
    zIndex: 5,
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  cardInfo: {
    flex: 1,
    paddingTop: 10,
    paddingLeft: 0,
    paddingRight: 90,
  },

  communityName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 7,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  categoryBadge: {
    backgroundColor: 'rgba(139,92,246,0.28)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  categoryBadgeText: {
    color: COLORS.purpleSoft,
    fontSize: 8.5,
    fontWeight: '900',
  },

  memberText: {
    color: COLORS.textSoft,
    fontSize: 10,
    fontWeight: '800',
  },

  joinedBadge: {
    position: 'absolute',
    right: 13,
    top: 13,
    backgroundColor: 'rgba(16,185,129,0.18)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },

  joinedText: {
    color: COLORS.green,
    fontSize: 8.5,
    fontWeight: '900',
  },

  joinButton: {
    position: 'absolute',
    right: 13,
    top: 13,
    borderWidth: 1,
    borderColor: COLORS.orange,
    backgroundColor: 'rgba(255,122,24,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },

  joinText: {
    color: COLORS.orange,
    fontSize: 8.5,
    fontWeight: '900',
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