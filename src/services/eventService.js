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

export function listenEvents(callback, errorCallback) {
  const eventsRef = collection(db, 'events');
  const eventsQuery = query(eventsRef, orderBy('startDate', 'asc'));

  const unsubscribe = onSnapshot(
    eventsQuery,
    (snapshot) => {
      const events = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(events);
    },
    (error) => {
      console.log('listenEvents error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function createEvent(eventData) {
  const eventsRef = collection(db, 'events');

  const docRef = await addDoc(eventsRef, {
    title: eventData.title || '',
    description: eventData.description || '',
    category: eventData.category || 'Sosyal',
    location: eventData.location || '',
    capacity: Number(eventData.capacity) || 0,

    attendeeCount: 0,
    likeCount: 0,

    isOnline: false,
    status: 'active',

    organizerId: eventData.organizerId || '',
    organizer: eventData.organizer || {
      displayName: '',
      photoURL: '',
    },

    tags: eventData.tags || [],
    coverURL: eventData.coverURL || '',

    startDate: eventData.startDate,
    endDate: eventData.endDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function joinEvent(eventId, user) {
  if (!eventId || !user) return;

  const attendeeRef = doc(db, 'events', eventId, 'attendees', user.uid);
  const eventRef = doc(db, 'events', eventId);

  await setDoc(attendeeRef, {
    userId: user.uid,
    displayName: user.displayName || '',
    email: user.email || '',
    photoURL: user.photoURL || '',
    status: 'confirmed',
    joinedAt: serverTimestamp(),
  });

  await updateDoc(eventRef, {
    attendeeCount: increment(1),
  });
}

export async function leaveEvent(eventId, userId) {
  if (!eventId || !userId) return;

  const attendeeRef = doc(db, 'events', eventId, 'attendees', userId);
  const eventRef = doc(db, 'events', eventId);

  await deleteDoc(attendeeRef);

  await updateDoc(eventRef, {
    attendeeCount: increment(-1),
  });
}

export function listenEventAttendees(eventId, callback, errorCallback) {
  if (!eventId) return () => {};

  const attendeesRef = collection(db, 'events', eventId, 'attendees');

  const unsubscribe = onSnapshot(
    attendeesRef,
    (snapshot) => {
      const attendees = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      callback(attendees);
    },
    (error) => {
      console.log('listenEventAttendees error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export function listenEventComments(eventId, callback, errorCallback) {
  if (!eventId) return () => {};

  const commentsRef = collection(db, 'events', eventId, 'comments');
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
      console.log('listenEventComments error:', error);

      if (errorCallback) {
        errorCallback(error);
      }
    }
  );

  return unsubscribe;
}

export async function addEventComment(eventId, user, text) {
  if (!eventId || !user || !text.trim()) return;

  const commentsRef = collection(db, 'events', eventId, 'comments');

  await addDoc(commentsRef, {
    userId: user.uid,
    displayName: user.displayName || '',
    photoURL: user.photoURL || '',
    text: text.trim(),
    createdAt: serverTimestamp(),
  });
}