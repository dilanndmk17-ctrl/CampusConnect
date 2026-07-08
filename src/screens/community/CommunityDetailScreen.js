import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Send,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Users,
  Check,
} from 'lucide-react-native';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import {
  addPostComment,
  createCommunityPost,
  joinCommunity,
  leaveCommunity,
  likeCommunityPost,
  listenCommunityMembers,
  listenCommunityPosts,
  listenPostComments,
} from '../../services/communityService';

const defaultMusicImage =
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop';

const defaultCommunity = {
  id: 'music',
  name: 'Müzik Topluluğu',
  category: 'Sanat',
  members: '1.240 üye',
  memberCount: 1240,
  joined: true,
  description:
    'Kampüsün en büyük müzik topluluğu. Konserler, atölyeler ve daha fazlası.',
  image: defaultMusicImage,
};

const fallbackPosts = [
  {
    id: 'demo_post_1',
    displayName: 'Ayşe Y.',
    avatar: 'AY',
    department: 'Müzik Bölümü',
    university: 'Fırat Üniversitesi',
    text: 'Bu haftaki prova saat 17:00’de! 🎸',
    likeCount: 12,
    liked: false,
    isDemo: true,
  },
  {
    id: 'demo_post_2',
    displayName: 'Burak K.',
    avatar: 'BK',
    department: 'Bilgisayar Mühendisliği',
    university: 'Fırat Üniversitesi',
    text: 'Yeni parçayı dinlediniz mi? Muhteşem çıktı.',
    likeCount: 8,
    liked: false,
    isDemo: true,
  },
];

function getInitials(name) {
  if (!name) return 'CC';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatTime(value) {
  if (!value || !value.toDate) return 'Şimdi';

  const date = value.toDate();
  const now = new Date();

  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return 'Şimdi';
  if (diffMinutes < 60) return `${diffMinutes} dk önce`;
  if (diffHours < 24) return `${diffHours} sa önce`;
  if (diffDays === 1) return 'Dün';

  return `${diffDays} gün önce`;
}

function formatMemberCount(count) {
  const number = Number(count) || 0;

  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)} bin üye`;
  }

  return `${number} üye`;
}

function normalizePost(item) {
  const name = item.displayName || 'CampusConnect Kullanıcısı';

  return {
    id: item.id,
    displayName: name,
    avatar: getInitials(name),
    department: item.department || 'Yapay Zeka ve Veri Mühendisliği',
    university: item.university || 'Fırat Üniversitesi',
    text: item.text || '',
    likeCount: item.likeCount || 0,
    liked: false,
    time: formatTime(item.createdAt),
    isDemo: item.isDemo || false,
    raw: item,
  };
}

export default function CommunityDetailScreen({ onBack, community }) {
  const currentCommunity = community || defaultCommunity;
  const user = auth.currentUser;

  const [joined, setJoined] = useState(currentCommunity.joined || false);
  const [members, setMembers] = useState([]);
  const [posts, setPosts] = useState(fallbackPosts.map(normalizePost));
  const [postText, setPostText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postLoading, setPostLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);

  useEffect(() => {
    if (!currentCommunity?.id) return;

    const unsubscribeMembers = listenCommunityMembers(
      currentCommunity.id,
      (firebaseMembers) => {
        setMembers(firebaseMembers);

        if (user?.uid) {
          const isJoined = firebaseMembers.some(
            (member) => member.userId === user.uid || member.id === user.uid
          );

          if (isJoined) {
            setJoined(true);
          }
        }
      },
      (error) => {
        console.log('Community members detail error:', error);
      }
    );

    const unsubscribePosts = listenCommunityPosts(
      currentCommunity.id,
      (firebasePosts) => {
        if (firebasePosts.length > 0) {
          setPosts(firebasePosts.map(normalizePost));
        } else {
          setPosts(fallbackPosts.map(normalizePost));
        }

        setLoadingPosts(false);
      },
      (error) => {
        console.log('Community posts error:', error);
        setLoadingPosts(false);
      }
    );

    return () => {
      unsubscribeMembers();
      unsubscribePosts();
    };
  }, [currentCommunity?.id, user?.uid]);

  const memberCountText = useMemo(() => {
    if (members.length > 0) {
      return formatMemberCount(members.length);
    }

    return (
      currentCommunity.members ||
      formatMemberCount(currentCommunity.memberCount || 0)
    );
  }, [members.length, currentCommunity.members, currentCommunity.memberCount]);

  const showProfile = (person) => {
    Alert.alert(
      person.displayName || 'Kullanıcı',
      `${person.department || 'Bölüm bilgisi yok'}\n${
        person.university || 'Üniversite bilgisi yok'
      }`
    );
  };

  const showCurrentUserProfile = () => {
    Alert.alert(
      user?.displayName || 'Dilan Demirkesen',
      'Fırat Üniversitesi\nYapay Zeka ve Veri Mühendisliği\nMobil uygulama geliştirme ile ilgileniyor.'
    );
  };

  const toggleJoin = async () => {
    if (!user) {
      Alert.alert('Giriş gerekli', 'Topluluğa katılmak için giriş yapmalısın.');
      return;
    }

    try {
      setJoinLoading(true);

      if (joined) {
        await leaveCommunity(currentCommunity.id, user.uid);
        setJoined(false);
      } else {
        await joinCommunity(currentCommunity.id, user);
        setJoined(true);
      }
    } catch (error) {
      console.log('Community join detail error:', error);
      Alert.alert('Hata', 'İşlem tamamlanamadı.');
    } finally {
      setJoinLoading(false);
    }
  };

  const toggleLike = async (post) => {
    if (post.isDemo) {
      setPosts((prevPosts) =>
        prevPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                liked: !item.liked,
                likeCount: item.liked
                  ? Math.max((item.likeCount || 0) - 1, 0)
                  : (item.likeCount || 0) + 1,
              }
            : item
        )
      );

      return;
    }

    setPosts((prevPosts) =>
      prevPosts.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked: !item.liked,
              likeCount: item.liked
                ? Math.max((item.likeCount || 0) - 1, 0)
                : (item.likeCount || 0) + 1,
            }
          : item
      )
    );

    try {
      await likeCommunityPost(currentCommunity.id, post.id);
    } catch (error) {
      console.log('Like community post error:', error);
    }
  };

  const openReply = (postId) => {
    setActiveReplyId(postId);
    setReplyText('');
  };

  const sendReply = async (post) => {
    if (!replyText.trim()) {
      Alert.alert('Boş yanıt', 'Yanıt yazmadan gönderemezsin.');
      return;
    }

    if (post.isDemo) {
      Alert.alert('Demo paylaşım', 'Bu örnek paylaşıma Firebase yorumu eklenmez.');
      return;
    }

    if (!user) {
      Alert.alert('Giriş gerekli', 'Yanıt yazmak için giriş yapmalısın.');
      return;
    }

    try {
      await addPostComment(currentCommunity.id, post.id, user, replyText);
      setReplyText('');
      setActiveReplyId(null);
    } catch (error) {
      console.log('Add post comment error:', error);
      Alert.alert('Hata', 'Yanıt eklenemedi.');
    }
  };

  const handleSendPost = async () => {
    if (!postText.trim()) {
      Alert.alert('Boş paylaşım', 'Paylaşım yazısı boş olamaz.');
      return;
    }

    if (!user) {
      Alert.alert('Giriş gerekli', 'Paylaşım yapmak için giriş yapmalısın.');
      return;
    }

    try {
      setPostLoading(true);

      await createCommunityPost(currentCommunity.id, user, postText);
      setPostText('');
    } catch (error) {
      console.log('Create community post error:', error);
      Alert.alert('Hata', 'Paylaşım eklenemedi.');
    } finally {
      setPostLoading(false);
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
          source={{ uri: currentCommunity.image || defaultMusicImage }}
          style={styles.cover}
          imageStyle={styles.coverImage}
        >
          <LinearGradient
            colors={['rgba(5,2,13,0.02)', 'rgba(5,2,13,0.88)']}
            style={styles.coverOverlay}
          />

          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={16} color={COLORS.text} strokeWidth={2.5} />
          </Pressable>
        </ImageBackground>

        <View style={styles.infoArea}>
          <Pressable
            onPress={toggleJoin}
            disabled={joinLoading}
            style={[styles.joinedBadge, !joined && styles.joinButton]}
          >
            {joinLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <View style={styles.joinInner}>
                {joined && <Check size={12} color={COLORS.text} />}
                <Text
                  style={[styles.joinedText, !joined && styles.joinButtonText]}
                >
                  {joined ? 'Katıldın' : 'Katıl'}
                </Text>
              </View>
            )}
          </Pressable>

          <Text style={styles.title}>{currentCommunity.name}</Text>

          <Text style={styles.description}>
            {currentCommunity.description || 'Topluluk açıklaması bulunmuyor.'}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                {currentCommunity.category || 'Sosyal'}
              </Text>
            </View>

            <View style={styles.memberRow}>
              <Users size={11} color={COLORS.textSoft} strokeWidth={2.2} />
              <Text style={styles.memberText}>{memberCountText}</Text>
            </View>

            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>● LIVE</Text>
            </View>
          </View>
        </View>

        <View style={styles.shareBox}>
          <Pressable
            onPress={showCurrentUserProfile}
            style={styles.currentUserAvatar}
          >
            <Text style={styles.currentUserAvatarText}>
              {getInitials(user?.displayName || 'Dilan')}
            </Text>
          </Pressable>

          <TextInput
            value={postText}
            onChangeText={setPostText}
            placeholder="Bir şey paylaş..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.shareInput}
          />

          <Pressable
            onPress={handleSendPost}
            disabled={postLoading}
            style={styles.sendButton}
          >
            {postLoading ? (
              <ActivityIndicator size="small" color={COLORS.orange} />
            ) : (
              <Send size={16} color={COLORS.orange} strokeWidth={2.5} />
            )}
          </Pressable>
        </View>

        {loadingPosts ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={COLORS.orange} />
            <Text style={styles.loadingText}>Paylaşımlar yükleniyor...</Text>
          </View>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              activeReplyId={activeReplyId}
              replyText={replyText}
              setReplyText={setReplyText}
              showProfile={showProfile}
              toggleLike={toggleLike}
              openReply={openReply}
              sendReply={sendReply}
              communityId={currentCommunity.id}
            />
          ))
        )}

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function PostCard({
  post,
  activeReplyId,
  replyText,
  setReplyText,
  showProfile,
  toggleLike,
  openReply,
  sendReply,
  communityId,
}) {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (post.isDemo || !communityId || !post.id) return;

    const unsubscribe = listenPostComments(
      communityId,
      post.id,
      setComments,
      (error) => {
        console.log('Post comments error:', error);
      }
    );

    return () => unsubscribe();
  }, [communityId, post.id, post.isDemo]);

  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Pressable onPress={() => showProfile(post)}>
          <LinearGradient
            colors={[COLORS.orange, COLORS.red]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.postAvatar}
          >
            <Text style={styles.postAvatarText}>{post.avatar}</Text>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => showProfile(post)} style={styles.postUserInfo}>
          <Text style={styles.postUser}>{post.displayName}</Text>
          <Text style={styles.postDepartment}>{post.department}</Text>
          <Text style={styles.postTime}>{post.time}</Text>
        </Pressable>

        <Pressable>
          <MoreHorizontal size={16} color={COLORS.textSoft} />
        </Pressable>
      </View>

      <Text style={styles.postText}>{post.text}</Text>

      <View style={styles.postActions}>
        <Pressable
          onPress={() => toggleLike(post)}
          style={styles.postActionButton}
        >
          <Heart
            size={15}
            color={post.liked ? COLORS.red : COLORS.textSoft}
            fill={post.liked ? COLORS.red : 'transparent'}
            strokeWidth={2.4}
          />

          <Text
            style={[
              styles.postActionText,
              post.liked && styles.postActionLikedText,
            ]}
          >
            {post.likeCount || 0}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => openReply(post.id)}
          style={styles.postActionButton}
        >
          <MessageCircle size={15} color={COLORS.textSoft} strokeWidth={2.4} />

          <Text style={styles.postActionText}>
            Yanıtla {comments.length > 0 ? `(${comments.length})` : ''}
          </Text>
        </Pressable>
      </View>

      {comments.length > 0 && (
        <View style={styles.repliesArea}>
          {comments.map((reply) => (
            <Pressable
              key={reply.id}
              onPress={() =>
                showProfile({
                  displayName: reply.displayName,
                  department: 'Yorum',
                  university: 'CampusConnect',
                })
              }
              style={styles.replyItem}
            >
              <LinearGradient
                colors={[COLORS.orange, COLORS.red, COLORS.purple]}
                style={styles.replyAvatar}
              >
                <Text style={styles.replyAvatarText}>
                  {getInitials(reply.displayName)}
                </Text>
              </LinearGradient>

              <View style={styles.replyTextBox}>
                <Text style={styles.replyUser}>
                  {reply.displayName || 'Kullanıcı'}
                </Text>

                <Text style={styles.replyDepartment}>CampusConnect</Text>
                <Text style={styles.replyText}>{reply.text}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      {activeReplyId === post.id && (
        <View style={styles.replyInputBox}>
          <TextInput
            value={replyText}
            onChangeText={setReplyText}
            placeholder="Yanıt yaz..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.replyInput}
          />

          <Pressable onPress={() => sendReply(post)} style={styles.replySendButton}>
            <Text style={styles.replySendText}>Gönder</Text>
          </Pressable>
        </View>
      )}
    </View>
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
    paddingBottom: 22,
  },

  cover: {
    height: 122,
    justifyContent: 'flex-start',
  },

  coverImage: {
    resizeMode: 'cover',
  },

  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
  },

  backButton: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: 'rgba(32,22,44,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    marginLeft: 18,
  },

  infoArea: {
    paddingHorizontal: 18,
    marginTop: 14,
    position: 'relative',
  },

  joinedBadge: {
    position: 'absolute',
    right: 18,
    top: 0,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'transparent',
    minHeight: 28,
    justifyContent: 'center',
  },

  joinInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  joinedText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
  },

  joinButton: {
    backgroundColor: 'rgba(255,122,24,0.10)',
    borderColor: COLORS.orange,
  },

  joinButtonText: {
    color: COLORS.orange,
  },

  title: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.3,
    paddingRight: 100,
  },

  description: {
    color: COLORS.textSoft,
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 16,
    marginBottom: 10,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 14,
  },

  categoryBadge: {
    backgroundColor: 'rgba(139,92,246,0.30)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
  },

  categoryText: {
    color: COLORS.purpleSoft,
    fontSize: 9,
    fontWeight: '900',
  },

  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  memberText: {
    color: COLORS.textSoft,
    fontSize: 10.5,
    fontWeight: '900',
  },

  liveBadge: {
    backgroundColor: 'rgba(16,185,129,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
  },

  liveText: {
    color: COLORS.green,
    fontSize: 8.5,
    fontWeight: '900',
  },

  shareBox: {
    marginHorizontal: 18,
    height: 45,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginBottom: 10,
  },

  currentUserAvatar: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  currentUserAvatarText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
  },

  shareInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11.5,
    fontWeight: '700',
    paddingVertical: 0,
  },

  sendButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingBox: {
    marginHorizontal: 18,
    height: 120,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  loadingText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '800',
  },

  postCard: {
    marginHorizontal: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 10,
    marginBottom: 9,
  },

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  postAvatar: {
    width: 31,
    height: 31,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  postAvatarText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
  },

  postUserInfo: {
    flex: 1,
  },

  postUser: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '900',
  },

  postDepartment: {
    color: COLORS.textSoft,
    fontSize: 8.5,
    fontWeight: '700',
    marginTop: 1,
  },

  postTime: {
    color: COLORS.textMuted,
    fontSize: 8.5,
    fontWeight: '700',
    marginTop: 1,
  },

  postText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 16,
    marginBottom: 9,
  },

  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  postActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  postActionText: {
    color: COLORS.textSoft,
    fontSize: 10.5,
    fontWeight: '900',
  },

  postActionLikedText: {
    color: COLORS.red,
  },

  repliesArea: {
    marginTop: 9,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.border,
    gap: 7,
  },

  replyItem: {
    backgroundColor: COLORS.input,
    borderRadius: 11,
    paddingHorizontal: 8,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  replyAvatar: {
    width: 23,
    height: 23,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },

  replyAvatarText: {
    color: COLORS.text,
    fontSize: 8.5,
    fontWeight: '900',
  },

  replyTextBox: {
    flex: 1,
  },

  replyUser: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 1,
  },

  replyDepartment: {
    color: COLORS.textSoft,
    fontSize: 8,
    fontWeight: '700',
    marginBottom: 2,
  },

  replyText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
  },

  replyInputBox: {
    marginTop: 9,
    height: 38,
    borderRadius: 13,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 11,
    paddingRight: 5,
  },

  replyInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
    paddingVertical: 0,
  },

  replySendButton: {
    height: 29,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },

  replySendText: {
    color: COLORS.text,
    fontSize: 9.5,
    fontWeight: '900',
  },
});