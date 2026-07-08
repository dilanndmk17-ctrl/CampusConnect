import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  MessageCircle,
  Send,
  Check,
} from 'lucide-react-native';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import {
  addEventComment,
  joinEvent,
  leaveEvent,
  listenEventAttendees,
  listenEventComments,
} from '../../services/eventService';

function formatDate(value) {
  if (!value || !value.toDate) return 'Tarih yok';

  const date = value.toDate();

  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}

function formatTime(value) {
  if (!value || !value.toDate) return '';

  const date = value.toDate();

  return date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EventDetailScreen({ event, onBack }) {
  const [comments, setComments] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  const user = auth.currentUser;

  useEffect(() => {
    if (!event?.id) return;

    const unsubscribeComments = listenEventComments(event.id, setComments);
    const unsubscribeAttendees = listenEventAttendees(event.id, setAttendees);

    return () => {
      unsubscribeComments();
      unsubscribeAttendees();
    };
  }, [event?.id]);

  const isJoined = useMemo(() => {
    if (!user) return false;

    return attendees.some(
      (item) => item.userId === user.uid || item.id === user.uid
    );
  }, [attendees, user]);

  const attendeeCount = attendees.length || event?.attendeeCount || 0;

  const handleJoinToggle = async () => {
    if (!user) {
      Alert.alert('Giriş gerekli', 'Etkinliğe katılmak için giriş yapmalısın.');
      return;
    }

    try {
      setJoinLoading(true);

      if (isJoined) {
        await leaveEvent(event.id, user.uid);
      } else {
        await joinEvent(event.id, user);
      }
    } catch (error) {
      console.log('join error:', error);
      Alert.alert('Hata', 'İşlem tamamlanamadı.');
    } finally {
      setJoinLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!user) {
      Alert.alert('Giriş gerekli', 'Yorum yapmak için giriş yapmalısın.');
      return;
    }

    if (!commentText.trim()) return;

    try {
      setCommentLoading(true);
      await addEventComment(event.id, user, commentText);
      setCommentText('');
    } catch (error) {
      console.log('comment error:', error);
      Alert.alert('Hata', 'Yorum eklenemedi.');
    } finally {
      setCommentLoading(false);
    }
  };

  if (!event) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Etkinlik bulunamadı.</Text>

          <Pressable style={styles.backMiniButton} onPress={onBack}>
            <Text style={styles.backMiniText}>Geri dön</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.header}>
            <Pressable style={styles.backButton} onPress={onBack}>
              <ArrowLeft size={22} color={COLORS.text} strokeWidth={2.6} />
            </Pressable>

            <View style={styles.headerTextArea}>
              <Text style={styles.pageTitle}>Etkinlik Detayı</Text>
              <Text style={styles.pageSubtitle}>CampusConnect</Text>
            </View>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                {event.category || 'Sosyal'}
              </Text>
            </View>

            <Text style={styles.eventTitle}>{event.title || 'Etkinlik'}</Text>

            <Text style={styles.organizerText}>
              {event.organizer?.displayName
                ? `${event.organizer.displayName} tarafından`
                : 'CampusConnect etkinliği'}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Calendar size={18} color="#C084FC" strokeWidth={2.4} />
              <View style={styles.infoTextArea}>
                <Text style={styles.infoLabel}>Tarih</Text>
                <Text style={styles.infoValue}>
                  {formatDate(event.startDate)}
                </Text>
                <Text style={styles.infoSub}>
                  {formatTime(event.startDate)}
                  {formatTime(event.endDate)
                    ? ` - ${formatTime(event.endDate)}`
                    : ''}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <MapPin size={18} color="#C084FC" strokeWidth={2.4} />
              <View style={styles.infoTextArea}>
                <Text style={styles.infoLabel}>Konum</Text>
                <Text style={styles.infoValue}>
                  {event.location || 'Konum yok'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Users size={18} color="#C084FC" strokeWidth={2.4} />
              <View style={styles.infoTextArea}>
                <Text style={styles.infoLabel}>Katılım</Text>
                <Text style={styles.infoValue}>
                  {attendeeCount}
                  {event.capacity ? ` / ${event.capacity}` : ''} katılımcı
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Açıklama</Text>
            <Text style={styles.description}>
              {event.description || 'Bu etkinlik için açıklama girilmemiş.'}
            </Text>
          </View>

          <Pressable
            style={[styles.joinButton, isJoined && styles.joinedButton]}
            onPress={handleJoinToggle}
            disabled={joinLoading}
          >
            {joinLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                {isJoined && (
                  <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                )}

                <Text style={styles.joinButtonText}>
                  {isJoined ? 'Katıldın' : 'Etkinliğe Katıl'}
                </Text>
              </>
            )}
          </Pressable>

          <View style={styles.sectionCard}>
            <View style={styles.commentHeader}>
              <View style={styles.commentHeaderLeft}>
                <MessageCircle size={18} color="#C084FC" strokeWidth={2.4} />
                <Text style={styles.sectionTitle}>Yorumlar</Text>
              </View>

              <Text style={styles.commentCount}>{comments.length}</Text>
            </View>

            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="Yorum yaz..."
                placeholderTextColor="#897A9E"
                value={commentText}
                onChangeText={setCommentText}
              />

              <Pressable
                style={styles.sendButton}
                onPress={handleAddComment}
                disabled={commentLoading}
              >
                {commentLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Send size={17} color="#FFFFFF" strokeWidth={2.5} />
                )}
              </Pressable>
            </View>

            {comments.length === 0 ? (
              <Text style={styles.noCommentText}>Henüz yorum yok.</Text>
            ) : (
              comments.map((comment) => (
                <View key={comment.id} style={styles.commentItem}>
                  <View style={styles.commentAvatar}>
                    <Text style={styles.commentAvatarText}>
                      {(comment.displayName || 'U').charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.commentBody}>
                    <Text style={styles.commentName}>
                      {comment.displayName || 'Kullanıcı'}
                    </Text>

                    <Text style={styles.commentText}>{comment.text}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={{ height: 36 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: COLORS.textSoft,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 14,
  },
  backMiniButton: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backMiniText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTextArea: { flex: 1 },
  pageTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
  },
  pageSubtitle: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  heroCard: {
    borderRadius: 24,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 12,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(124,58,237,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(192,132,252,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '900',
  },
  eventTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
    marginBottom: 8,
  },
  organizerText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  infoCard: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  infoTextArea: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    color: COLORS.textSoft,
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 3,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 18,
  },
  infoSub: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionCard: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },
  description: {
    color: COLORS.textSoft,
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 20,
    marginTop: 10,
  },
  joinButton: {
    height: 54,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    flexDirection: 'row',
    gap: 8,
  },
  joinedButton: { backgroundColor: '#10B981' },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  commentHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentCount: {
    color: '#C084FC',
    fontSize: 13,
    fontWeight: '900',
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 14,
  },
  commentInput: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    color: COLORS.text,
    fontSize: 12.5,
    fontWeight: '700',
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCommentText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 8,
  },
  commentItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 13,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentAvatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  commentBody: { flex: 1 },
  commentName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 3,
  },
  commentText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
});