import { useEffect, useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useThemeStore, applyTheme } from "@/store/useThemeStore";
import Overview from "@/pages/Overview";
import Record from "@/pages/Record";
import Profile from "@/pages/Profile";
import BottomNav from "@/components/BottomNav";
import Splash from "@/components/Splash";
import LockGate from "@/components/LockGate";
import RecordDetailProvider from "@/components/RecordDetailProvider";
import Toaster from "@/components/Toaster";
import FloatingTimer from "@/components/FloatingTimer";
import TimerStartSheet from "@/components/TimerStartSheet";
import TimerStopSheet from "@/components/TimerStopSheet";
import PWAUpdatePrompt from "@/components/PWAUpdatePrompt";
import { useNotification } from "@/hooks/useNotification";

export default function App() {
  const view = useUIStore((s) => s.view);
  const themeId = useThemeStore((s) => s.themeId);
  const customColor = useThemeStore((s) => s.customColor);
  const [showSplash, setShowSplash] = useState(true);
  useNotification();

  useEffect(() => {
    applyTheme(themeId, customColor);
  }, [themeId, customColor]);

  return (
    <div className="relative flex min-h-screen flex-col">
      {showSplash && <Splash onDone={() => setShowSplash(false)} />}

      <LockGate />

      <main className="relative z-10 mx-auto w-full max-w-2xl flex-1 px-4 pb-4 pt-6 sm:pt-8">
        {view === "overview" && <Overview />}
        {view === "record" && <Record />}
        {view === "profile" && <Profile />}
      </main>
      <BottomNav />
      <RecordDetailProvider />
      <FloatingTimer />
      <TimerStartSheet />
      <TimerStopSheet />
      <PWAUpdatePrompt />
      <Toaster />
    </div>
  );
}
