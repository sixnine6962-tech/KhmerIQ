/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import AboutModal from './components/AboutModal.tsx';
import AuthGate from './components/AuthGate.tsx';
import BrandedFooter from './components/BrandedFooter.tsx';
import ConfettiBurst from './components/ConfettiBurst.tsx';
import CreatorModal from './components/CreatorModal.tsx';
import FloatingPreferencesBar from './components/FloatingPreferencesBar.tsx';
import GameBoard from './components/GameBoard.tsx';
import IntroSplash from './components/IntroSplash.tsx';
import { AppSettingsProvider, useAppSettings } from './contexts/AppSettingsContext.tsx';
import type { AuthUser } from './types.ts';
import bayonNightImg from './assets/images/bayon_temple_night_1796619952370.jpg';
import countrysidePalmsImg from './assets/images/khmer_countryside_palms_1796619951525.jpg';

const ANGKOR_SUNRISE_IMG = '/assets/aistudio/image_cadf4379.png';

function AppShell() {
  // Session token and user live strictly in React memory (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const {
    backgroundScene,
    confettiTrigger,
    aboutOpen,
    setAboutOpen,
    creatorOpen,
    setCreatorOpen,
    introPhase,
  } = useAppSettings();

  const handleAuthenticated = (token: string, authenticatedUser: AuthUser) => {
    setAuthToken(token);
    setUser(authenticatedUser);
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
      } catch {
        // Proceed with client logout regardless of network
      }
    }
    setAuthToken(null);
    setUser(null);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col">
      {/* 3 Scenic Cambodian Backgrounds with Smooth Crossfade + Khmer Motif */}
      <div className="liquid-mesh-bg" aria-hidden="true">
        <img
          src={ANGKOR_SUNRISE_IMG}
          alt=""
          className={`angkor-bg-photo ${
            backgroundScene === 'angkor' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <img
          src={bayonNightImg}
          alt=""
          className={`angkor-bg-photo ${
            backgroundScene === 'bayon' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <img
          src={countrysidePalmsImg}
          alt=""
          className={`angkor-bg-photo ${
            backgroundScene === 'countryside' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="angkor-bg-scrim" />
        <div className="khmer-motif-layer" />
        <div className="mesh-orb mesh-orb-1" />
        <div className="mesh-orb mesh-orb-2" />
      </div>

      {/* Gold & Blue Celebration Confetti Canvas */}
      <ConfettiBurst triggerCount={confettiTrigger} />

      {/* Top Corner Theme / Language / Background Controls */}
      <FloatingPreferencesBar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {!authToken || !user ? (
          <AuthGate onAuthenticated={handleAuthenticated} />
        ) : (
          <GameBoard
            user={user}
            authToken={authToken}
            onUserUpdate={setUser}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* Official Branded Liquid Glass Footer */}
      <BrandedFooter />

      {/* About & Customer Support Modal */}
      <AnimatePresence>
        {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
      </AnimatePresence>

      {/* Interactive About the Creator Modal */}
      <AnimatePresence>
        {creatorOpen && <CreatorModal onClose={() => setCreatorOpen(false)} />}
      </AnimatePresence>

      {/* Luxury Black & Gold TP Clan Intro Splash Screen */}
      <AnimatePresence>{introPhase !== 'done' && <IntroSplash />}</AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AppSettingsProvider>
      <AppShell />
    </AppSettingsProvider>
  );
}
