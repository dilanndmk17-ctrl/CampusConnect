import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Calendar,
  MessageCircle,
  Users,
  Zap,
  Bell,
  LogOut,
  Trash2,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { signOut } from 'firebase/auth';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';

export default function SettingsScreen({ onBack }) {
  const [eventNotifications, setEventNotifications] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [communityNotifications, setCommunityNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Hesabından çıkış yapmak istiyor musun?',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await signOut(auth);
            } catch (error) {
              console.log('Logout error:', error);
              Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Hesabı Sil',
      'Bu özellik şu an demo için kapalı. İstersen sonra Firebase Auth deleteUser ile bağlarız.'
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={17} color={COLORS.text} strokeWidth={2.5} />
          </Pressable>

          <Text style={styles.headerTitle}>Ayarlar & Bildirimler</Text>
        </View>

        <Text style={styles.sectionLabel}>BİLDİRİM TERCİHLERİ</Text>

        <View style={styles.settingsCard}>
          <SettingRow
            icon={<Calendar size={16} color={COLORS.orange} strokeWidth={2.4} />}
            title="Etkinlik Bildirimleri"
            active={eventNotifications}
            onPress={() => setEventNotifications(!eventNotifications)}
          />

          <SettingRow
            icon={<MessageCircle size={16} color={COLORS.purpleSoft} strokeWidth={2.4} />}
            title="Mesaj Bildirimleri"
            active={messageNotifications}
            onPress={() => setMessageNotifications(!messageNotifications)}
          />

          <SettingRow
            icon={<Users size={16} color={COLORS.red} strokeWidth={2.4} />}
            title="Topluluk Bildirimleri"
            active={communityNotifications}
            onPress={() => setCommunityNotifications(!communityNotifications)}
          />

          <SettingRow
            icon={<Zap size={16} color="#F59E0B" strokeWidth={2.4} />}
            title="FCM Push Bildirimleri"
            active={pushNotifications}
            onPress={() => setPushNotifications(!pushNotifications)}
            noBorder
          />
        </View>

        <Text style={styles.sectionLabel}>SON BİLDİRİMLER</Text>

        <NotificationRow
          icon={<Bell size={16} color={COLORS.orange} strokeWidth={2.4} />}
          title="Etkinlik hatırlatıcısı"
          text="İlkbahar Konseri yarın!"
          time="1 sa"
          active
        />

        <NotificationRow
          icon={<MessageCircle size={16} color={COLORS.orange} strokeWidth={2.4} />}
          title="Yeni mesaj"
          text="Ayşe Y. sana mesaj gönderdi."
          time="3 sa"
          active
        />

        <NotificationRow
          icon={<Users size={16} color={COLORS.textSoft} strokeWidth={2.4} />}
          title="Topluluk daveti"
          text="Yazılım Kulübü’ne davet edildin."
          time="Dün"
        />

        <Pressable
          onPress={handleLogout}
          disabled={loading}
          style={[styles.logoutButton, loading && styles.disabledButton]}
        >
          <LogOut size={16} color={COLORS.text} strokeWidth={2.5} />
          <Text style={styles.logoutText}>
            {loading ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
          </Text>
        </Pressable>

        <Pressable onPress={handleDeleteAccount} style={styles.deleteButton}>
          <Trash2 size={16} color={COLORS.red} strokeWidth={2.5} />
          <Text style={styles.deleteText}>Hesabı Sil</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({ icon, title, active, onPress, noBorder }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.settingRow, noBorder && styles.noBorder]}
    >
      <View style={styles.settingLeft}>
        {icon}
        <Text style={styles.settingTitle}>{title}</Text>
      </View>

      <Pressable onPress={onPress} style={styles.switchTouchable}>
        {active ? (
          <LinearGradient
            colors={['#FF7A18', '#EF4444', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.switchActive}
          >
            <View style={styles.switchDotActive} />
          </LinearGradient>
        ) : (
          <View style={styles.switchOff}>
            <View style={styles.switchDotOff} />
          </View>
        )}
      </Pressable>
    </Pressable>
  );
}

function NotificationRow({ icon, title, text, time, active }) {
  return (
    <View style={[styles.notificationRow, active && styles.notificationActive]}>
      <View style={styles.notificationIcon}>{icon}</View>

      <View style={styles.notificationInfo}>
        <View style={styles.notificationTitleRow}>
          <Text style={styles.notificationTitle}>{title}</Text>
          {active && <View style={styles.orangeDot} />}
        </View>

        <Text style={styles.notificationText}>{text}</Text>
      </View>

      <Text style={styles.notificationTime}>{time}</Text>
    </View>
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

  content: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 34,
  },

  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginHorizontal: -22,
    paddingHorizontal: 22,
    marginBottom: 16,
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
  },

  sectionLabel: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 10,
  },

  settingsCard: {
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 20,
  },

  settingRow: {
    height: 58,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  noBorder: {
    borderBottomWidth: 0,
  },

  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  settingTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
  },

  switchTouchable: {
    width: 42,
    height: 24,
    borderRadius: 12,
  },

  switchActive: {
    width: 42,
    height: 24,
    borderRadius: 12,
    padding: 3,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  switchOff: {
    width: 42,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2B2137',
    padding: 3,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  switchDotActive: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
  },

  switchDotOff: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
  },

  notificationRow: {
    minHeight: 60,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 9,
  },

  notificationActive: {
    borderColor: 'rgba(255,122,24,0.42)',
    backgroundColor: 'rgba(255,122,24,0.05)',
  },

  notificationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,122,24,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  notificationInfo: {
    flex: 1,
  },

  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },

  notificationTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
  },

  orangeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
  },

  notificationText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
  },

  notificationTime: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 8,
  },

  logoutButton: {
    height: 50,
    borderRadius: 15,
    backgroundColor: COLORS.input,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 14,
    marginBottom: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  logoutText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
  },

  deleteButton: {
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.42)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  deleteText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '900',
  },
});