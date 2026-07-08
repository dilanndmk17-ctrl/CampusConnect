import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from './firebase';

export function listenChats(currentUserId, callback, errorCallback) {
  if (!currentUserId) return () => {};

  const chatsRef = collection(db, 'chats');
  const chatsQuery = query(chatsRef, orderBy('updatedAt', 'desc'));

  const unsubscribe = onSnapshot(
    chatsQuery,
    (snapshot) => {
      const chats = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .filter((chat) => {
          if (!chat.participants) return true;
          return chat.participants.includes(currentUserId);
        });

      callback(chats);
    },
    (error) => {
      console.log('listenChats error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export function listenMessages(chatId, callback, errorCallback) {
  if (!chatId) return () => {};

  const messagesRef = collection(db, 'chats', chatId, 'messages');
  const messagesQuery = query(messagesRef, orderBy('createdAt', 'asc'));

  const unsubscribe = onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(messages);
    },
    (error) => {
      console.log('listenMessages error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function sendChatMessage(chatId, currentUser, text) {
  if (!chatId || !currentUser || !text.trim()) return;

  const cleanText = text.trim();

  const messagesRef = collection(db, 'chats', chatId, 'messages');

  await addDoc(messagesRef, {
    senderId: currentUser.uid,
    senderName: currentUser.displayName || 'CampusConnect Kullanıcısı',
    text: cleanText,
    read: false,
    createdAt: serverTimestamp(),
  });

  const chatRef = doc(db, 'chats', chatId);

  await updateDoc(chatRef, {
    lastMessage: {
      text: cleanText,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
    },
    updatedAt: serverTimestamp(),
    lastMessageAt: serverTimestamp(),
  });
}