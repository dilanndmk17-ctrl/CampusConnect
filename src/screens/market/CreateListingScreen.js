import React, { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Camera, ChevronDown } from 'lucide-react-native';

import COLORS from '../../constants/COLORS';
import { auth } from '../../services/firebase';
import { createListing } from '../../services/marketService';

const defaultImageURL =
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=900&auto=format&fit=crop';

const categories = [
  {
    name: 'Kitap',
    subcategories: [
      'Ders Kitabı',
      'Ders Notu',
      'Test Kitabı',
      'Roman',
      'Okuma Kitabı',
      'Akademik Kitap',
    ],
  },
  {
    name: 'Elektronik',
    subcategories: [
      'Şarj Aleti',
      'Bilgisayar',
      'Tablet',
      'Telefon',
      'Kulaklık',
      'Mouse',
      'Klavye',
      'Powerbank',
    ],
  },
  {
    name: 'Ev Eşyası',
    subcategories: [
      'Masa Lambası',
      'Sandalye',
      'Raf',
      'Ayna',
      'Küçük Ev Aleti',
      'Dekorasyon',
    ],
  },
  {
    name: 'Çanta',
    subcategories: [
      'Okul Çantası',
      'Laptop Çantası',
      'Sırt Çantası',
      'Spor Çantası',
    ],
  },
  {
    name: 'Giyim',
    subcategories: ['Mont', 'Sweatshirt', 'Tişört', 'Ayakkabı', 'Forma'],
  },
  {
    name: 'Kırtasiye',
    subcategories: [
      'Defter',
      'Kalem',
      'Hesap Makinesi',
      'Dosya',
      'Cetvel Seti',
    ],
  },
  {
    name: 'Spor',
    subcategories: ['Top', 'Raket', 'Spor Ayakkabı', 'Mat', 'Dambıl'],
  },
  {
    name: 'Diğer',
    subcategories: ['Diğer Ürün'],
  },
];

const conditions = [
  'Yeni',
  'Bir kere kullanıldı',
  'Az kullanıldı',
  'İyi Durumda',
  'Kullanılmış',
  'Tamir gerekebilir',
];

function convertConditionToFirebase(value) {
  if (value === 'Yeni') return 'new';
  if (value === 'Bir kere kullanıldı') return 'like-new';
  if (value === 'Az kullanıldı') return 'good';
  if (value === 'İyi Durumda') return 'good';
  if (value === 'Kullanılmış') return 'fair';
  if (value === 'Tamir gerekebilir') return 'needs-repair';

  return 'good';
}

export default function CreateListingScreen({ onBack }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [condition, setCondition] = useState('');
  const [description, setDescription] = useState('');

  const [showCategoryOptions, setShowCategoryOptions] = useState(false);
  const [showSubcategoryOptions, setShowSubcategoryOptions] = useState(false);
  const [showConditionOptions, setShowConditionOptions] = useState(false);

  const [loading, setLoading] = useState(false);

  const selectedCategoryData = categories.find((item) => item.name === category);
  const subcategoryOptions = selectedCategoryData?.subcategories || [];

  const selectCategory = (selectedCategory) => {
    setCategory(selectedCategory);
    setSubcategory('');
    setShowCategoryOptions(false);
    setShowSubcategoryOptions(false);
  };

  const selectSubcategory = (selectedSubcategory) => {
    setSubcategory(selectedSubcategory);
    setShowSubcategoryOptions(false);
  };

  const selectCondition = (selectedCondition) => {
    setCondition(selectedCondition);
    setShowConditionOptions(false);
  };

  const publishListing = async () => {
    if (
      !title.trim() ||
      !price.trim() ||
      !category ||
      !subcategory ||
      !condition ||
      !description.trim()
    ) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldur.');
      return;
    }

    const priceNumber = Number(price);

    if (Number.isNaN(priceNumber) || priceNumber <= 0) {
      Alert.alert('Hatalı fiyat', 'Fiyat alanına geçerli bir sayı yaz.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      Alert.alert('Giriş gerekli', 'İlan oluşturmak için giriş yapmalısın.');
      return;
    }

    try {
      setLoading(true);

      await createListing({
        title: title.trim(),
        description: description.trim(),
        price: priceNumber,

        category: category.trim(),
        subcategory: subcategory.trim(),
        condition: convertConditionToFirebase(condition),
        conditionLabel: condition,

        sellerId: user.uid,
        seller: {
          uid: user.uid,
          displayName: user.displayName || 'CampusConnect Kullanıcısı',
          photoURL: user.photoURL || '',
          university: 'Fırat Üniversitesi',
        },

        imageURL: defaultImageURL,
      });

      Alert.alert('Başarılı', 'İlan Firebase’e eklendi.');

      setTitle('');
      setPrice('');
      setCategory('');
      setSubcategory('');
      setCondition('');
      setDescription('');

      if (onBack) {
        onBack();
      }
    } catch (error) {
      console.log('Create listing error:', error);
      Alert.alert('Hata', 'İlan eklenirken bir sorun oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={19} color={COLORS.text} strokeWidth={2.5} />
          </Pressable>

          <Text style={styles.headerTitle}>İlan Oluştur</Text>
        </View>

        <Pressable style={styles.photoBox}>
          <View style={styles.photoInner}>
            <Camera size={24} color={COLORS.textSoft} strokeWidth={2.3} />
            <Text style={styles.photoText}>Fotoğraf ekle</Text>
            <Text style={styles.photoSubText}>Şimdilik varsayılan görsel kullanılır</Text>
          </View>
        </Pressable>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ürün adı"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="Fiyat (₺)"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="number-pad"
          style={styles.input}
        />

        <Pressable
          onPress={() => {
            setShowCategoryOptions(!showCategoryOptions);
            setShowSubcategoryOptions(false);
            setShowConditionOptions(false);
          }}
          style={styles.selectInput}
        >
          <Text style={[styles.selectText, category && styles.selectTextActive]}>
            {category || 'Kategori seç'}
          </Text>

          <ChevronDown size={18} color={COLORS.textSoft} strokeWidth={2.3} />
        </Pressable>

        {showCategoryOptions && (
          <View style={styles.optionList}>
            {categories.map((item) => (
              <Pressable
                key={item.name}
                onPress={() => selectCategory(item.name)}
                style={[
                  styles.optionItem,
                  category === item.name && styles.optionItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    category === item.name && styles.optionTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Pressable
          onPress={() => {
            if (!category) {
              Alert.alert('Kategori seç', 'Önce ana kategori seçmelisin.');
              return;
            }

            setShowSubcategoryOptions(!showSubcategoryOptions);
            setShowCategoryOptions(false);
            setShowConditionOptions(false);
          }}
          style={styles.selectInput}
        >
          <Text
            style={[styles.selectText, subcategory && styles.selectTextActive]}
          >
            {subcategory || 'Alt kategori seç'}
          </Text>

          <ChevronDown size={18} color={COLORS.textSoft} strokeWidth={2.3} />
        </Pressable>

        {showSubcategoryOptions && (
          <View style={styles.optionList}>
            {subcategoryOptions.map((item) => (
              <Pressable
                key={item}
                onPress={() => selectSubcategory(item)}
                style={[
                  styles.optionItem,
                  subcategory === item && styles.optionItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    subcategory === item && styles.optionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Pressable
          onPress={() => {
            setShowConditionOptions(!showConditionOptions);
            setShowCategoryOptions(false);
            setShowSubcategoryOptions(false);
          }}
          style={styles.selectInput}
        >
          <Text
            style={[styles.selectText, condition && styles.selectTextActive]}
          >
            {condition || 'Ürün durumu seç'}
          </Text>

          <ChevronDown size={18} color={COLORS.textSoft} strokeWidth={2.3} />
        </Pressable>

        {showConditionOptions && (
          <View style={styles.optionList}>
            {conditions.map((item) => (
              <Pressable
                key={item}
                onPress={() => selectCondition(item)}
                style={[
                  styles.optionItem,
                  condition === item && styles.optionItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    condition === item && styles.optionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Açıklama ekle..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          textAlignVertical="top"
          style={styles.textArea}
        />

        <Pressable onPress={publishListing} disabled={loading}>
          <LinearGradient
            colors={['#7C3AED', '#A855F7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.publishButton, loading && styles.disabledButton]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.publishText}>İlanı Firebase’e Yayınla</Text>
            )}
          </LinearGradient>
        </Pressable>
      </ScrollView>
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

  content: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 40,
  },

  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 16,
    backgroundColor: COLORS.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
  },

  photoBox: {
    height: 132,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  photoInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  photoText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '800',
  },

  photoSubText: {
    color: COLORS.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
  },

  input: {
    height: 48,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 11,
  },

  selectInput: {
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },

  selectText: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },

  selectTextActive: {
    color: COLORS.text,
  },

  optionList: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 8,
    marginBottom: 11,
  },

  optionItem: {
    minHeight: 39,
    borderRadius: 13,
    justifyContent: 'center',
    paddingHorizontal: 13,
    marginBottom: 4,
  },

  optionItemActive: {
    backgroundColor: 'rgba(124,58,237,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(192,132,252,0.35)',
  },

  optionText: {
    color: COLORS.textSoft,
    fontSize: 13,
    fontWeight: '800',
  },

  optionTextActive: {
    color: '#E9D5FF',
  },

  textArea: {
    height: 86,
    borderRadius: 18,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    paddingHorizontal: 16,
    paddingTop: 14,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },

  publishButton: {
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  publishText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
});