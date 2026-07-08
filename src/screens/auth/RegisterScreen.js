import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

import { auth, db } from '../../services/firebase';

export default function RegisterScreen({ onGoLogin }) {
  const [displayName, setDisplayName] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [secureText, setSecureText] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (
      !displayName.trim() ||
      !department.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldur.');
      return;
    }

    if (password.trim().length < 6) {
      Alert.alert('Hatalı şifre', 'Şifre en az 6 karakter olmalı.');
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password.trim()
      );

      const user = userCredential.user;

      await updateProfile(user, {
        displayName: displayName.trim(),
      });

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: displayName.trim(),
        email: email.trim(),
        photoURL: '',
        department: department.trim(),
        year: 1,
        bio: '',
        interests: [],
        followersCount: 0,
        followingCount: 0,
        createdAt: serverTimestamp(),
        fcmToken: '',
      });

      Alert.alert('Başarılı', 'Hesabın oluşturuldu.');
    } catch (error) {
      console.log('Register error:', error);

      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Hata', 'Bu e-posta zaten kullanılıyor.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Hata', 'Geçerli bir e-posta adresi gir.');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Hata', 'Şifre en az 6 karakter olmalı.');
      } else {
        Alert.alert('Hata', 'Kayıt oluşturulamadı. Lütfen tekrar dene.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
    

        <TouchableOpacity style={styles.backButton} onPress={onGoLogin}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.logoBox}>
          <Text style={styles.logoText}>CC</Text>
        </View>

        <Text style={styles.title}>Hesap Oluştur</Text>

        <Text style={styles.subtitle}>
          Kampüs dünyasına katılmak için bilgilerini gir.
        </Text>

        <View style={styles.formCard}>
          <View style={styles.inputBox}>
            <Ionicons name="person-outline" size={21} color="#BFA8F5" />

            <TextInput
              style={styles.input}
              placeholder="Ad soyad"
              placeholderTextColor="#897A9E"
              value={displayName}
              onChangeText={setDisplayName}
            />
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="school-outline" size={21} color="#BFA8F5" />

            <TextInput
              style={styles.input}
              placeholder="Bölüm"
              placeholderTextColor="#897A9E"
              value={department}
              onChangeText={setDepartment}
            />
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="mail-outline" size={21} color="#BFA8F5" />

            <TextInput
              style={styles.input}
              placeholder="E-posta adresi"
              placeholderTextColor="#897A9E"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={21} color="#BFA8F5" />

            <TextInput
              style={styles.input}
              placeholder="Şifre"
              placeholderTextColor="#897A9E"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secureText}
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setSecureText(!secureText)}
            >
              <Ionicons
                name={secureText ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#A996C3"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.registerButtonText}>Hesap Oluştur</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.loginRow} onPress={onGoLogin}>
          <Text style={styles.loginText}>
            Zaten hesabın var mı?{' '}
            <Text style={styles.loginLink}>Giriş yap</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    backgroundColor: '#07020F',
  },

  container: {
    flexGrow: 1,
    backgroundColor: '#07020F',
    paddingHorizontal: 28,
    paddingTop: 62,
    paddingBottom: 34,
    alignItems: 'center',
  },

  


  backButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: '#21132F',
    borderWidth: 1,
    borderColor: '#3B2851',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginBottom: 30,
  },

  logoBox: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 1,
  },

  title: {
    color: '#F8F4FF',
    fontSize: 31,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },

  subtitle: {
    color: '#B9A9C9',
    fontSize: 15.5,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
    paddingHorizontal: 20,
  },

  formCard: {
    width: '100%',
    backgroundColor: 'rgba(31, 19, 44, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.22)',
    borderRadius: 30,
    padding: 18,
  },

  inputBox: {
    width: '100%',
    height: 55,
    borderRadius: 18,
    backgroundColor: '#180E25',
    borderWidth: 1,
    borderColor: '#39234F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 13,
  },

  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '600',
    marginLeft: 12,
    paddingVertical: 0,
  },

  eyeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  registerButton: {
    width: '100%',
    height: 56,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#7C3AED',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },

  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  loginRow: {
    alignItems: 'center',
    marginTop: 26,
  },

  loginText: {
    color: '#B9A9C9',
    fontSize: 15.5,
    fontWeight: '700',
    textAlign: 'center',
  },

  loginLink: {
    color: '#C084FC',
    fontWeight: '900',
  },
});