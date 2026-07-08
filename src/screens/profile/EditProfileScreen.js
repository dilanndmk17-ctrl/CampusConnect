import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Save } from 'lucide-react-native';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';

import COLORS from '../../constants/COLORS';
import { auth, db } from '../../services/firebase';

const defaultProfile = {
  displayName: 'Dilan Demirkesen',
  university: 'Fırat Üniversitesi',
  department: 'Yapay Zeka ve Veri Mühendisliği',
  year: '2',
  bio: 'CampusConnect kullanıcısı.',
};

export default function EditProfileScreen({ onBack }) {
  const [displayName, setDisplayName] = useState(defaultProfile.displayName);
  const [university, setUniversity] = useState(defaultProfile.university);
  const [department, setDepartment] = useState(defaultProfile.department);
  const [year, setYear] = useState(defaultProfile.year);
  const [bio, setBio] = useState(defaultProfile.bio);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    const userId = currentUser?.uid || 'dilan_demo';

    const userRef = doc(db, 'users', userId);

    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();

          setDisplayName(data.displayName || defaultProfile.displayName);
          setUniversity(data.university || defaultProfile.university);
          setDepartment(data.department || defaultProfile.department);
          setYear(data.year || defaultProfile.year);
          setBio(data.bio || defaultProfile.bio);
        }
      },
      (error) => {
        console.log('Edit profile Firestore error:', error);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!displayName || !university || !department || !year) {
      Alert.alert('Eksik bilgi', 'Lütfen isim, üniversite, bölüm ve sınıf alanlarını doldur.');
      return;
    }

    try {
      setLoading(true);

      const currentUser = auth.currentUser;
      const userId = currentUser?.uid || 'dilan_demo';

      const userRef = doc(db, 'users', userId);

      await updateDoc(userRef, {
        displayName: displayName.trim(),
        university: university.trim(),
        department: department.trim(),
        year: year.trim(),
        bio: bio.trim(),
        updatedAt: serverTimestamp(),
      });

      Alert.alert('Başarılı', 'Profil bilgilerin güncellendi.');

      if (onBack) {
        onBack();
      }
    } catch (error) {
      console.log('Update profile error:', error);
      Alert.alert('Hata', 'Profil güncellenirken bir sorun oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable onPress={onBack} style={styles.backButton}>
              <ArrowLeft size={19} color={COLORS.text} strokeWidth={2.5} />
            </Pressable>

            <Text style={styles.headerTitle}>Profili Düzenle</Text>
          </View>

          <Text style={styles.sectionLabel}>KİŞİSEL BİLGİLER</Text>

          <View style={styles.card}>
            <Text style={styles.inputLabel}>Ad Soyad</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Ad Soyad"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Üniversite</Text>
            <TextInput
              value={university}
              onChangeText={setUniversity}
              placeholder="Üniversite"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Bölüm</Text>
            <TextInput
              value={department}
              onChangeText={setDepartment}
              placeholder="Bölüm"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Sınıf</Text>
            <TextInput
              value={year}
              onChangeText={setYear}
              placeholder="Sınıf"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              style={styles.input}
            />

            <Text style={styles.inputLabel}>Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Kendinden kısa bahset..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              textAlignVertical="top"
              style={styles.textArea}
            />
          </View>

          <Pressable onPress={handleSave} disabled={loading}>
            <LinearGradient
              colors={['#4C1D95', '#7C3AED', '#A855F7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.saveButton, loading && styles.disabledButton]}
            >
              <Save size={18} color={COLORS.text} strokeWidth={2.5} />
              <Text style={styles.saveText}>
                {loading ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
              </Text>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  keyboard: {
    flex: 1,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 40,
  },

  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
  },

  sectionLabel: {
    color: COLORS.textSoft,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 10,
  },

  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
  },

  inputLabel: {
    color: COLORS.textSoft,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 7,
    marginLeft: 4,
  },

  input: {
    height: 50,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 14,
  },

  textArea: {
    height: 96,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  saveButton: {
    height: 56,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },
});