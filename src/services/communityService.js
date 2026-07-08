import {
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  increment,
} from 'firebase/firestore';

import { db } from './firebase';

export function listenCommunities(callback, errorCallback) {
  const communitiesRef = collection(db, 'communities');
  const communitiesQuery = query(communitiesRef, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    communitiesQuery,
    (snapshot) => {
      const communities = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(communities);
    },
    (error) => {
      console.log('listenCommunities error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export function listenCommunityMembers(communityId, callback, errorCallback) {
  if (!communityId) return () => {};

  const membersRef = collection(db, 'communities', communityId, 'members');

  const unsubscribe = onSnapshot(
    membersRef,
    (snapshot) => {
      const members = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(members);
    },
    (error) => {
      console.log('listenCommunityMembers error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function joinCommunity(communityId, user) {
  if (!communityId || !user) return;

  const memberRef = doc(db, 'communities', communityId, 'members', user.uid);
  const communityRef = doc(db, 'communities', communityId);

  await setDoc(memberRef, {
    userId: user.uid,
    displayName: user.displayName || 'CampusConnect Kullanıcısı',
    email: user.email || '',
    photoURL: user.photoURL || '',
    role: 'member',
    joinedAt: serverTimestamp(),
  });

  await updateDoc(communityRef, {
    memberCount: increment(1),
    updatedAt: serverTimestamp(),
  });
}

export async function leaveCommunity(communityId, userId) {
  if (!communityId || !userId) return;

  const memberRef = doc(db, 'communities', communityId, 'members', userId);
  const communityRef = doc(db, 'communities', communityId);

  await deleteDoc(memberRef);

  await updateDoc(communityRef, {
    memberCount: increment(-1),
    updatedAt: serverTimestamp(),
  });
}

export function listenCommunityPosts(communityId, callback, errorCallback) {
  if (!communityId) return () => {};

  const postsRef = collection(db, 'communities', communityId, 'posts');
  const postsQuery = query(postsRef, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    postsQuery,
    (snapshot) => {
      const posts = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(posts);
    },
    (error) => {
      console.log('listenCommunityPosts error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function createCommunityPost(communityId, user, text) {
  if (!communityId || !user || !text.trim()) return;

  const postsRef = collection(db, 'communities', communityId, 'posts');

  await addDoc(postsRef, {
    userId: user.uid,
    displayName: user.displayName || 'CampusConnect Kullanıcısı',
    photoURL: user.photoURL || '',
    department: 'Yapay Zeka ve Veri Mühendisliği',
    university: 'Fırat Üniversitesi',
    text: text.trim(),
    likeCount: 0,
    createdAt: serverTimestamp(),
  });
}

export async function likeCommunityPost(communityId, postId) {
  if (!communityId || !postId) return;

  const postRef = doc(db, 'communities', communityId, 'posts', postId);

  await updateDoc(postRef, {
    likeCount: increment(1),
  });
}

export function listenPostComments(
  communityId,
  postId,
  callback,
  errorCallback
) {
  if (!communityId || !postId) return () => {};

  const commentsRef = collection(
    db,
    'communities',
    communityId,
    'posts',
    postId,
    'comments'
  );

  const commentsQuery = query(commentsRef, orderBy('createdAt', 'asc'));

  const unsubscribe = onSnapshot(
    commentsQuery,
    (snapshot) => {
      const comments = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(comments);
    },
    (error) => {
      console.log('listenPostComments error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function addPostComment(communityId, postId, user, text) {
  if (!communityId || !postId || !user || !text.trim()) return;

  const commentsRef = collection(
    db,
    'communities',
    communityId,
    'posts',
    postId,
    'comments'
  );

  await addDoc(commentsRef, {
    userId: user.uid,
    displayName: user.displayName || 'CampusConnect Kullanıcısı',
    photoURL: user.photoURL || '',
    text: text.trim(),
    createdAt: serverTimestamp(),
  });
}