import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Settings,
  Calendar,
  LayoutGrid,
  ShoppingBag,
  MessageCircle,
  User,
  Pencil,
} from 'lucide-react-native';
import { doc, onSnapshot } from 'firebase/firestore';

import COLORS from '../../constants/COLORS';
import { auth, db } from '../../services/firebase';

const catImage =
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=500&auto=format&fit=crop';

const defaultProfile = {
  displayName: 'Dilan Demirkesen',
  university: 'Fırat Üniversitesi',
  department: 'Yapay Zeka ve Veri Mühendisliği',
  year: 2,
  bio: 'CampusConnect kullanıcısı.',
  followersCount: 0,
  followingCount: 0,
  eventCount: 0,
};

export default function ProfileScreen({
  onOpenSettings,
  onEditProfile,
  onGoDiscover,
  onGoGroups,
  onGoMarket,
  onGoMessages,
}) {
  const [tab, setTab] = useState('events');
  const [profile, setProfile] = useState(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = auth.currentUser;

    if (!currentUser?.uid) {
      setProfile(defaultProfile);
      setLoading(false);
      return;
    }

    const userRef = doc(db, 'users', currentUser.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();

          setProfile({
            displayName: data.displayName || defaultProfile.displayName,
            university: data.university || defaultProfile.university,
            department: data.department || defaultProfile.department,
            year: data.year || defaultProfile.year,
            bio: data.bio || defaultProfile.bio,
            followersCount:
              data.followersCount ?? defaultProfile.followersCount,
            followingCount:
              data.followingCount ?? defaultProfile.followingCount,
            eventCount: data.eventCount ?? defaultProfile.eventCount,
          });
        } else {
          setProfile(defaultProfile);
        }

        setLoading(false);
      },
      (error) => {
        console.log('Profile Firestore error:', error);
        setProfile(defaultProfile);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const renderTabContent = () => {
    if (tab === 'events') {
      return (
        <>
          <ProfileInfoRow
            title="Etkinlik geçmişi"
            description="Katıldığın ve oluşturduğun etkinlikler burada listelenecek."
            iconColor={COLORS.orange}
          />

          <ProfileInfoRow
            title="Aktif etkinlikler"
            description="Firebase events ve attendees verileriyle daha sonra genişletilebilir."
            iconColor={COLORS.orange}
          />
        </>
      );
    }

    if (tab === 'joined') {
      return (
        <>
          <ProfileInfoRow
            title="Katıldığın topluluklar"
            description="Groups modülünde katıldığın topluluklar burada gösterilecek."
            iconColor="#8B5CF6"
          />

          <ProfileInfoRow
            title="Topluluk paylaşımları"
            description="Community posts verileriyle profil akışı hazırlanabilir."
            iconColor="#8B5CF6"
          />
        </>
      );
    }

    return (
      <>
        <ProfileInfoRow
          title="Market ilanların"
          description="Oluşturduğun ikinci el ilanlar burada listelenecek."
          iconColor={COLORS.orange}
        />

        <ProfileInfoRow
          title="Satış geçmişi"
          description="Market chats ve listings verileriyle daha sonra detaylandırılabilir."
          iconColor={COLORS.orange}
        />
      </>
    );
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
            <Text style={styles.title}>Profil</Text>

            <View style={styles.headerActions}>
              <Pressable style={styles.circleButton}>
                <Bell size={18} color={COLORS.textSoft} strokeWidth={2.4} />
              </Pressable>

              <Pressable onPress={onOpenSettings} style={styles.circleButton}>
                <Settings size={18} color={COLORS.textSoft} strokeWidth={2.4} />
              </Pressable>
            </View>
          </View>

          <View style={styles.profileCard}>
            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={COLORS.orange} />
                <Text style={styles.loadingText}>Profil yükleniyor...</Text>
              </View>
            ) : (
              <>
                <View style={styles.profileTop}>
                  <Image source={{ uri: catImage }} style={styles.avatarImage} />

                  <View style={styles.profileInfo}>
                    <Text style={styles.name}>{profile.displayName}</Text>
                    <Text style={styles.school}>{profile.university}</Text>
                    <Text style={styles.department}>{profile.department}</Text>

                    <Text style={styles.yearText}>
                      {profile.year}. sınıf öğrencisi
                    </Text>
                  </View>
                </View>

                <Text style={styles.bioText}>{profile.bio}</Text>

                <View style={styles.divider} />

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {profile.followersCount}
                    </Text>
                    <Text style={styles.statLabel}>Takipçi</Text>
                  </View>

                  <View style={styles.statLine} />

                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {profile.followingCount}
                    </Text>
                    <Text style={styles.statLabel}>Takip</Text>
                  </View>

                  <View style={styles.statLine} />

                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{profile.eventCount}</Text>
                    <Text style={styles.statLabel}>Etkinlik</Text>
                  </View>
                </View>

                <Pressable
                  onPress={onEditProfile}
                  style={styles.editProfileButton}
                >
                  <Pencil size={15} color={COLORS.textSoft} strokeWidth={2.3} />
                  <Text style={styles.editProfileText}>Profili Düzenle</Text>
                </Pressable>
              </>
            )}
          </View>

          <View style={styles.segment}>
            <Pressable
              onPress={() => setTab('events')}
              style={styles.segmentItem}
            >
              {tab === 'events' ? (
                <LinearGradient
                  colors={['#FF8A00', '#FF6B1A', '#C2410C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.segmentActive}
                >
                  <Text style={styles.segmentActiveText}>Etkinlikler</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.segmentText}>Etkinlikler</Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => setTab('joined')}
              style={styles.segmentItem}
            >
              {tab === 'joined' ? (
                <LinearGradient
                  colors={['#6D28D9', '#8B5CF6', '#A855F7']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.segmentActive}
                >
                  <Text style={styles.segmentActiveText}>Katıldıklarım</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.segmentText}>Katıldıklarım</Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => setTab('posts')}
              style={styles.segmentItem}
            >
              {tab === 'posts' ? (
                <LinearGradient
                  colors={['#FF8A00', '#FF6B1A', '#C2410C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.segmentActive}
                >
                  <Text style={styles.segmentActiveText}>İlanlar</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.segmentText}>İlanlar</Text>
              )}
            </Pressable>
          </View>

          {renderTabContent()}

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
            icon={
              <MessageCircle
                size={22}
                color={COLORS.tabInactive}
                strokeWidth={2.3}
              />
            }
            label="Messages"
            onPress={onGoMessages}
          />

          <TabItem
            active
            icon={<User size={22} color={COLORS.orange} strokeWidth={2.3} />}
            label="Profile"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function ProfileInfoRow({ title, description, iconColor }) {
  return (
    <View style={styles.eventRow}>
      <View
        style={[
          styles.eventIconCircle,
          { backgroundColor: `${iconColor}22` },
        ]}
      >
        <Calendar size={20} color={iconColor} strokeWidth={2.4} />
      </View>

      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{title}</Text>
        <Text style={styles.eventMeta}>{description}</Text>
      </View>

      <View style={styles.activeBadge}>
        <Text style={styles.activeText}>Aktif</Text>
      </View>
    </View>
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
    paddingTop: 34,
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
    fontSize: 27,
    fontWeight: '900',
  },

  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },

  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },

  loadingBox: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  loadingText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '800',
  },

  profileTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  avatarImage: {
    width: 70,
    height: 70,
    borderRadius: 18,
    marginRight: 16,
  },

  profileInfo: {
    flex: 1,
  },

  name: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 5,
  },

  school: {
    color: COLORS.textSoft,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },

  department: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },

  yearText: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: '900',
    marginTop: 5,
  },

  bioText: {
    color: COLORS.textSoft,
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: 14,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 15,
  },

  statItem: {
    alignItems: 'center',
    flex: 1,
  },

  statNumber: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
  },

  statLabel: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },

  statLine: {
    width: 1,
    height: 35,
    backgroundColor: COLORS.border,
  },

  editProfileButton: {
    height: 43,
    borderRadius: 22,
    backgroundColor: COLORS.input,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  editProfileText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
  },

  segment: {
    height: 43,
    borderRadius: 22,
    backgroundColor: COLORS.input,
    flexDirection: 'row',
    padding: 4,
    marginBottom: 14,
  },

  segmentItem: {
    flex: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  segmentActive: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  segmentText: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '900',
  },

  segmentActiveText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '900',
  },

  eventRow: {
    minHeight: 78,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  eventIconCircle: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  eventInfo: {
    flex: 1,
    paddingRight: 8,
  },

  eventTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 3,
  },

  eventMeta: {
    color: COLORS.textSoft,
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 17,
  },

  activeBadge: {
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },

  activeText: {
    color: COLORS.green,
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