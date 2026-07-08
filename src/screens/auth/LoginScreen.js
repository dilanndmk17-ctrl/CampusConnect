import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { auth } from '../../services/firebase';

export default function LoginScreen({ onGoRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [secureText, setSecureText] = useState(true);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Eksik bilgi', 'Lütfen e-posta ve şifre alanlarını doldur.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password.trim()
      );
    } catch (error) {
      console.log('Login error:', error);

      if (error.code === 'auth/invalid-email') {
        Alert.alert('Hata', 'Geçerli bir e-posta adresi gir.');
      } else if (error.code === 'auth/user-not-found') {
        Alert.alert('Hata', 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.');
      } else if (error.code === 'auth/wrong-password') {
        Alert.alert('Hata', 'Şifre hatalı.');
      } else if (error.code === 'auth/invalid-credential') {
        Alert.alert('Hata', 'E-posta veya şifre hatalı.');
      } else {
        Alert.alert('Hata', 'Giriş yapılamadı. Lütfen tekrar dene.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert(
        'E-posta gerekli',
        'Şifre sıfırlama bağlantısı göndermek için önce e-posta adresini yaz.'
      );
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());

      Alert.alert(
        'Gönderildi',
        'Şifre sıfırlama bağlantısı e-posta adresine gönderildi.'
      );
    } catch (error) {
      console.log('Password reset error:', error);

      if (error.code === 'auth/invalid-email') {
        Alert.alert('Hata', 'Geçerli bir e-posta adresi gir.');
      } else if (error.code === 'auth/user-not-found') {
        Alert.alert('Hata', 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.');
      } else {
        Alert.alert('Hata', 'Şifre sıfırlama bağlantısı gönderilemedi.');
      }
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert(
      'Google Giriş',
      'Google ile giriş bağlantısını daha sonra Firebase Auth üzerinden ekleyeceğiz.'
    );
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
        

        <View style={styles.logoBox}>
          <Text style={styles.logoText}>CC</Text>
        </View>

        <Text style={styles.title}>CampusConnect</Text>

        <Text style={styles.subtitle}>
          Kampüsteki etkinlikleri, toplulukları ve marketi tek yerde keşfet.
        </Text>

        <View style={styles.formCard}>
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
            style={styles.forgotButton}
            onPress={handleForgotPassword}
          >
            <Text style={styles.forgotText}>Şifremi unuttum</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Giriş Yap</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleLogin}
          >
            <View style={styles.googleIconCircle}>
              <Text style={styles.googleIconText}>G</Text>
            </View>

            <Text style={styles.googleButtonText}>Google ile giriş yap</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.registerArea} onPress={onGoRegister}>
          <Text style={styles.registerText}>
            Hesabın yok mu?{' '}
            <Text style={styles.registerLink}>Kayıt ol</Text>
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
    paddingTop: 88,
    paddingBottom: 34,
    alignItems: 'center',
  },

  

  logoBox: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1,
  },

  title: {
    color: '#F8F4FF',
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
  },

  subtitle: {
    color: '#B9A9C9',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 38,
    paddingHorizontal: 12,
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
    height: 56,
    borderRadius: 18,
    backgroundColor: '#180E25',
    borderWidth: 1,
    borderColor: '#39234F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 14,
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

  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 2,
    marginBottom: 20,
  },

  forgotText: {
    color: '#C084FC',
    fontSize: 14.5,
    fontWeight: '800',
  },

  loginButton: {
    width: '100%',
    height: 56,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#7C3AED',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  googleButton: {
    width: '100%',
    height: 54,
    borderRadius: 18,
    backgroundColor: '#21132F',
    borderWidth: 1,
    borderColor: '#3B2851',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  googleIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  googleIconText: {
    color: '#4285F4',
    fontSize: 18,
    fontWeight: '900',
  },

  googleButtonText: {
    color: '#F8F4FF',
    fontSize: 15.5,
    fontWeight: '800',
  },

  registerArea: {
    marginTop: 28,
  },

  registerText: {
    color: '#B9A9C9',
    fontSize: 15.5,
    fontWeight: '700',
    textAlign: 'center',
  },

  registerLink: {
    color: '#C084FC',
    fontWeight: '900',
  },
});