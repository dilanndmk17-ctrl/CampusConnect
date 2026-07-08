import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
  Edit3,
  Calendar,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  User,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import { listenChats } from '../../services/chatService';

function getInitials(name) {
  if (!name) return 'CC';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatChatTime(value) {
  if (!value || !value.toDate) return 'Şimdi';

  const date = value.toDate();
  const now = new Date();

  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return 'Şimdi';
  if (diffMinutes < 60) return `${diffMinutes} dk`;
  if (diffHours < 24) return `${diffHours} sa`;
  if (diffDays === 1) return 'Dün';

  return `${diffDays} gün`;
}

function getLastMessageText(lastMessage) {
  if (!lastMessage) return 'Yeni sohbet';

  if (typeof lastMessage === 'string') {
    return lastMessage;
  }

  if (typeof lastMessage === 'object') {
    return lastMessage.text || 'Yeni sohbet';
  }

  return 'Yeni sohbet';
}

function normalizeChat(chat, currentUserId) {
  const sellerName =
    chat.sellerName ||
    chat.seller?.displayName ||
    chat.user ||
    'Satıcı';

  const buyerName =
    chat.buyerName ||
    chat.buyer?.displayName ||
    'Alıcı';

  const isCurrentUserSeller = chat.sellerId === currentUserId;
  const displayName = isCurrentUserSeller ? buyerName : sellerName;

  return {
    id: chat.id,
    user: displayName,
    avatar: getInitials(displayName),
    product: chat.listingTitle || chat.product || 'CampusConnect',
    price: chat.listingPrice ? `${chat.listingPrice}₺` : chat.price || '',
    preview: getLastMessageText(chat.lastMessage),
    time: formatChatTime(chat.updatedAt || chat.lastMessageAt),
    unread: 0,
    raw: chat,
  };
}

export default function ChatListScreen({
  onGoDiscover,
  onGoGroups,
  onGoMarket,
  onGoProfile,
  onOpenChat,
}) {
  const [chats, setChats] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = listenChats(
      currentUser.uid,
      (firebaseChats) => {
        const mappedChats = firebaseChats.map((item) =>
          normalizeChat(item, currentUser.uid)
        );

        setChats(mappedChats);
        setLoading(false);
      },
      (error) => {
        console.log('Chats Firestore error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid]);

  const filteredChats = useMemo(() => {
    if (!searchText.trim()) return chats;

    const q = searchText.trim().toLowerCase();

    return chats.filter(
      (chat) =>
        chat.user.toLowerCase().includes(q) ||
        chat.product.toLowerCase().includes(q) ||
        chat.preview.toLowerCase().includes(q)
    );
  }, [chats, searchText]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Mesajlar</Text>

            <Pressable style={styles.editButton}>
              <Edit3 size={20} color={COLORS.textSoft} strokeWidth={2.4} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Search size={17} color={COLORS.textMuted} strokeWidth={2.4} />

            <TextInput
              placeholder="Konuşma ara..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.loadingText}>Mesajlar yükleniyor...</Text>
            </View>
          ) : filteredChats.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Henüz mesaj yok</Text>
              <Text style={styles.emptyText}>
                Marketten satıcıyla iletişime geçince sohbet burada görünür.
              </Text>
            </View>
          ) : (
            filteredChats.map((chat) => (
              <Pressable
                key={chat.id}
                onPress={() => onOpenChat(chat)}
                style={styles.chatRow}
              >
                <LinearGradient
                  colors={[COLORS.orange, COLORS.red]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>{chat.avatar}</Text>
                </LinearGradient>

                <View style={styles.onlineDot} />

                <View style={styles.chatInfo}>
                  <Text style={styles.chatName}>{chat.user}</Text>

                  <Text style={styles.productText} numberOfLines={1}>
                    {chat.product}
                  </Text>

                  <Text style={styles.chatPreview} numberOfLines={1}>
                    {chat.preview}
                  </Text>
                </View>

                <View style={styles.rightSide}>
                  <Text style={styles.time}>{chat.time}</Text>

                  {chat.unread > 0 && (
                    <LinearGradient
                      colors={[COLORS.orange, COLORS.red]}
                      style={styles.unreadBadge}
                    >
                      <Text style={styles.unreadText}>{chat.unread}</Text>
                    </LinearGradient>
                  )}
                </View>
              </Pressable>
            ))
          )}

          <View style={{ height: 110 }} />
        </ScrollView>

        <View style={styles.tabBar}>
          <TabItem
            icon={
              <Calendar
                size={22}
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
                size={22}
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
                size={22}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Market"
            onPress={onGoMarket}
          />

          <TabItem
            active
            icon={
              <MessageCircle
                size={22}
                color={COLORS.orange}
                strokeWidth={2.3}
              />
            }
            label="Messages"
          />

          <TabItem
            icon={
              <User
                size={22}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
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
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 46,
    paddingBottom: 95,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  editButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchBox: {
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 0,
  },

  loadingBox: {
    minHeight: 220,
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

  chatRow: {
    minHeight: 84,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  avatarText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
  },

  onlineDot: {
    position: 'absolute',
    left: 34,
    bottom: 19,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.green,
    borderWidth: 1.5,
    borderColor: COLORS.bg,
  },

  chatInfo: {
    flex: 1,
    paddingRight: 10,
  },

  chatName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 2,
  },

  productText: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 3,
  },

  chatPreview: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '700',
  },

  rightSide: {
    alignItems: 'flex-end',
    gap: 8,
  },

  time: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
  },

  unreadBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  unreadText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '900',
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