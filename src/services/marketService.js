import {
  collection,
  doc,
  addDoc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  increment,
} from 'firebase/firestore';

import { db } from './firebase';

export function listenListings(callback, errorCallback) {
  const listingsRef = collection(db, 'listings');
  const listingsQuery = query(listingsRef, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    listingsQuery,
    (snapshot) => {
      const listings = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(listings);
    },
    (error) => {
      console.log('listenListings error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function createListing(listingData) {
  const listingsRef = collection(db, 'listings');

  const docRef = await addDoc(listingsRef, {
    title: listingData.title || '',
    description: listingData.description || '',
    price: Number(listingData.price) || 0,
    currency: 'TRY',

    category: listingData.category || 'Diğer',
    subcategory: listingData.subcategory || '',
    condition: listingData.condition || 'good',
    conditionLabel: listingData.conditionLabel || 'İyi Durumda',

    sellerId: listingData.sellerId || '',
    seller: listingData.seller || {
      displayName: '',
      photoURL: '',
      university: '',
    },

    status: 'active',
    viewCount: 0,
    savedCount: 0,

    imageURL: listingData.imageURL || '',
    imageURLs: listingData.imageURL ? [listingData.imageURL] : [],

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function increaseListingView(listingId) {
  if (!listingId) return;

  const listingRef = doc(db, 'listings', listingId);

  await updateDoc(listingRef, {
    viewCount: increment(1),
  });
}

export async function createMarketChat({ currentUser, listing }) {
  if (!currentUser || !listing) return null;

  const sellerId = listing.sellerId || listing.seller?.uid || 'unknown_seller';

  const sellerName =
    listing.seller?.displayName ||
    listing.sellerName ||
    'Satıcı';

  const buyerName =
    currentUser.displayName ||
    'Alıcı';

  const listingTitle = listing.title || 'İlan';
  const listingPrice = listing.priceNumber || listing.price || 0;

  const chatId =
    currentUser.uid < sellerId
      ? `${currentUser.uid}_${sellerId}_${listing.id}`
      : `${sellerId}_${currentUser.uid}_${listing.id}`;

  const chatRef = doc(db, 'chats', chatId);

  await setDoc(
    chatRef,
    {
      participants: [currentUser.uid, sellerId],

      buyerId: currentUser.uid,
      buyerName,

      sellerId,
      sellerName,

      relatedListingId: listing.id,
      listingTitle,
      listingPrice,

      type: 'market',
      lastMessage: {
        text: `${listingTitle} hakkında bilgi almak istiyorum.`,
        senderId: currentUser.uid,
        createdAt: serverTimestamp(),
      },

      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );

  const messagesRef = collection(db, 'chats', chatId, 'messages');

  await addDoc(messagesRef, {
    senderId: currentUser.uid,
    senderName: buyerName,
    text: `${listingTitle} hakkında bilgi almak istiyorum.`,
    createdAt: serverTimestamp(),
    read: false,
  });

  return {
    id: chatId,
    user: sellerName,
    avatar: getInitials(sellerName),
    product: listingTitle,
    price: `${listingPrice}₺`,
    relatedListingId: listing.id,
    sellerId,
  };
}

function getInitials(name) {
  if (!name) return 'S';

  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}