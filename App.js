import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';

import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

import DiscoverScreen from './src/screens/discover/DiscoverScreen';
import CreateEventScreen from './src/screens/discover/CreateEventScreen';
import EventDetailScreen from './src/screens/discover/EventDetailScreen';

import CommunityListScreen from './src/screens/community/CommunityListScreen';
import CommunityDetailScreen from './src/screens/community/CommunityDetailScreen';

import MarketHomeScreen from './src/screens/market/MarketHomeScreen';
import ListingDetailScreen from './src/screens/market/ListingDetailScreen';
import CreateListingScreen from './src/screens/market/CreateListingScreen';

import ChatListScreen from './src/screens/messages/ChatListScreen';
import ChatDetailScreen from './src/screens/messages/ChatDetailScreen';

import ProfileScreen from './src/screens/profile/ProfileScreen';
import SettingsScreen from './src/screens/profile/SettingsScreen';
import EditProfileScreen from './src/screens/profile/EditProfileScreen';

import COLORS from './src/constants/COLORS';
import { auth } from './src/services/firebase';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [authScreen, setAuthScreen] = useState('login');
  const [activeScreen, setActiveScreen] = useState('discover');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);

      if (firebaseUser) {
        setActiveScreen('discover');
      }
    });

    return unsubscribe;
  }, []);

  if (authLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={COLORS.orange} />
      </View>
    );
  }

  if (!user) {
    return (
      <>
        <StatusBar style="light" />

        {authScreen === 'login' && (
          <LoginScreen onGoRegister={() => setAuthScreen('register')} />
        )}

        {authScreen === 'register' && (
          <RegisterScreen onGoLogin={() => setAuthScreen('login')} />
        )}
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />

      {activeScreen === 'discover' && (
        <DiscoverScreen
          onCreateEvent={() => setActiveScreen('createEvent')}
          onGoGroups={() => setActiveScreen('groups')}
          onGoMarket={() => setActiveScreen('market')}
          onGoMessages={() => setActiveScreen('messages')}
          onGoProfile={() => setActiveScreen('profile')}
          onOpenEvent={(event) => {
            setSelectedEvent(event);
            setActiveScreen('eventDetail');
          }}
        />
      )}

      {activeScreen === 'createEvent' && (
        <CreateEventScreen onBack={() => setActiveScreen('discover')} />
      )}

      {activeScreen === 'eventDetail' && (
        <EventDetailScreen
          event={selectedEvent}
          onBack={() => setActiveScreen('discover')}
        />
      )}

      {activeScreen === 'groups' && (
        <CommunityListScreen
          onGoDiscover={() => setActiveScreen('discover')}
          onGoMarket={() => setActiveScreen('market')}
          onGoMessages={() => setActiveScreen('messages')}
          onGoProfile={() => setActiveScreen('profile')}
          onOpenCommunity={(community) => {
            setSelectedCommunity(community);
            setActiveScreen('communityDetail');
          }}
        />
      )}

      {activeScreen === 'communityDetail' && (
        <CommunityDetailScreen
          community={selectedCommunity}
          onBack={() => setActiveScreen('groups')}
        />
      )}

      {activeScreen === 'market' && (
        <MarketHomeScreen
          onGoDiscover={() => setActiveScreen('discover')}
          onGoGroups={() => setActiveScreen('groups')}
          onGoMessages={() => setActiveScreen('messages')}
          onGoProfile={() => setActiveScreen('profile')}
          onCreateListing={() => setActiveScreen('createListing')}
          onOpenProduct={(product) => {
            setSelectedProduct(product);
            setActiveScreen('listingDetail');
          }}
        />
      )}

      {activeScreen === 'createListing' && (
        <CreateListingScreen onBack={() => setActiveScreen('market')} />
      )}

      {activeScreen === 'listingDetail' && (
        <ListingDetailScreen
          product={selectedProduct}
          onBack={() => setActiveScreen('market')}
          onContactSeller={(chatInfo) => {
            setSelectedChat(chatInfo);
            setActiveScreen('chatDetail');
          }}
        />
      )}

      {activeScreen === 'messages' && (
        <ChatListScreen
          onGoDiscover={() => setActiveScreen('discover')}
          onGoGroups={() => setActiveScreen('groups')}
          onGoMarket={() => setActiveScreen('market')}
          onGoProfile={() => setActiveScreen('profile')}
          onOpenChat={(chat) => {
            setSelectedChat(chat);
            setActiveScreen('chatDetail');
          }}
        />
      )}

      {activeScreen === 'chatDetail' && (
        <ChatDetailScreen
          chat={selectedChat}
          onBack={() => setActiveScreen('messages')}
        />
      )}

      {activeScreen === 'profile' && (
        <ProfileScreen
          onOpenSettings={() => setActiveScreen('settings')}
          onEditProfile={() => setActiveScreen('editProfile')}
          onGoDiscover={() => setActiveScreen('discover')}
          onGoGroups={() => setActiveScreen('groups')}
          onGoMarket={() => setActiveScreen('market')}
          onGoMessages={() => setActiveScreen('messages')}
        />
      )}

      {activeScreen === 'editProfile' && (
        <EditProfileScreen onBack={() => setActiveScreen('profile')} />
      )}

      {activeScreen === 'settings' && (
        <SettingsScreen onBack={() => setActiveScreen('profile')} />
      )}
    </>
  );
}