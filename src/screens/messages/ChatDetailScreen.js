import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Phone, Video, Image, Send } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import {
  listenMessages,
  sendChatMessage,
} from '../../services/chatService';

const defaultChat = {
  id: '',
  user: 'CampusConnect',
  avatar: 'CC',
  product: 'Sohbet',
  price: '',
};

function formatMessageTime(value) {
  if (!value || !value.toDate) return 'Şimdi';

  const date = value.toDate();

  return date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChatDetailScreen({ chat, onBack }) {
  const currentChat = chat || defaultChat;
  const currentUser = auth.currentUser;

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendLoading, setSendLoading] = useState(false);

  useEffect(() => {
    if (!currentChat?.id) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const unsubscribe = listenMessages(
      currentChat.id,
      (firebaseMessages) => {
        const mappedMessages = firebaseMessages.map((item) => ({
          id: item.id,
          fromMe: item.senderId === currentUser?.uid,
          text: item.text || '',
          time: formatMessageTime(item.createdAt),
        }));

        setMessages(mappedMessages);
        setLoading(false);
      },
      (error) => {
        console.log('Chat messages Firestore error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentChat?.id, currentUser?.uid]);

  const sendMessage = async () => {
    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    if (!currentUser) {
      Alert.alert('Giriş gerekli', 'Mesaj göndermek için giriş yapmalısın.');
      return;
    }

    if (!currentChat?.id) {
      Alert.alert('Hata', 'Sohbet bulunamadı.');
      return;
    }

    try {
      setSendLoading(true);
      setMessage('');

      await sendChatMessage(currentChat.id, currentUser, cleanMessage);
    } catch (error) {
      console.log('Send message error:', error);
      Alert.alert('Hata', 'Mesaj gönderilemedi.');
    } finally {
      setSendLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={20} color={COLORS.text} strokeWidth={2.5} />
          </Pressable>

          <LinearGradient
            colors={[COLORS.orange, COLORS.red]}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{currentChat.avatar || 'CC'}</Text>
          </LinearGradient>

          <View style={styles.userInfo}>
            <Text style={styles.name}>{currentChat.user}</Text>

            <Text style={styles.online} numberOfLines={1}>
              {currentChat.product || 'CampusConnect'}
              {currentChat.price ? ` · ${currentChat.price}` : ''}
            </Text>
          </View>

          <Pressable style={styles.iconButton}>
            <Phone size={18} color={COLORS.textSoft} strokeWidth={2.4} />
          </Pressable>

          <Pressable style={styles.iconButton}>
            <Video size={18} color={COLORS.textSoft} strokeWidth={2.4} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.messagesArea}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={COLORS.orange} />
              <Text style={styles.loadingText}>Mesajlar yükleniyor...</Text>
            </View>
          ) : messages.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Henüz mesaj yok</Text>
              <Text style={styles.emptyText}>
                İlk mesajı yazarak konuşmayı başlatabilirsin.
              </Text>
            </View>
          ) : (
            messages.map((item) =>
              item.fromMe ? (
                <View key={item.id} style={styles.myMessageWrapper}>
                  <LinearGradient
                    colors={[COLORS.orange, COLORS.red]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.myBubble}
                  >
                    <Text style={styles.myMessageText}>{item.text}</Text>
                    <Text style={styles.myTime}>{item.time}</Text>
                  </LinearGradient>
                </View>
              ) : (
                <View key={item.id} style={styles.otherMessageWrapper}>
                  <View style={styles.otherBubble}>
                    <Text style={styles.otherMessageText}>{item.text}</Text>
                    <Text style={styles.otherTime}>{item.time}</Text>
                  </View>
                </View>
              )
            )
          )}
        </ScrollView>

        <View style={styles.inputBar}>
          <Pressable style={styles.imageButton}>
            <Image size={19} color={COLORS.textSoft} strokeWidth={2.4} />
          </Pressable>

          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Mesaj yaz..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />

          <Pressable onPress={sendMessage} disabled={sendLoading}>
            <LinearGradient
              colors={[COLORS.orange, COLORS.red]}
              style={styles.sendButton}
            >
              {sendLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Send size={18} color={COLORS.text} strokeWidth={2.5} />
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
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

  header: {
    height: 76,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  avatarText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
  },

  userInfo: {
    flex: 1,
  },

  name: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
  },

  online: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },

  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  messagesArea: {
    flex: 1,
  },

  messagesContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 22,
  },

  loadingBox: {
    minHeight: 260,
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
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 6,
  },

  emptyText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },

  otherMessageWrapper: {
    alignItems: 'flex-start',
    marginBottom: 14,
  },

  myMessageWrapper: {
    alignItems: 'flex-end',
    marginBottom: 14,
  },

  otherBubble: {
    maxWidth: '78%',
    backgroundColor: COLORS.input,
    borderRadius: 18,
    borderTopLeftRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  myBubble: {
    maxWidth: '78%',
    borderRadius: 18,
    borderTopRightRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  otherMessageText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },

  myMessageText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },

  otherTime: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    alignSelf: 'flex-end',
    marginTop: 5,
  },

  myTime: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 10,
    fontWeight: '700',
    alignSelf: 'flex-end',
    marginTop: 5,
  },

  inputBar: {
    height: 72,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  imageButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },

  input: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.input,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    paddingHorizontal: 16,
  },

  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});