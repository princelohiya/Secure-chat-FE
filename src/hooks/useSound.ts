import { useCallback, useEffect, useRef, useState } from "react";

const MUTE_STORAGE_KEY = "cipher-chat-muted";
const NOTIFICATION_SOUND_PATH = "/message.mp3";

const readInitialMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

export const useSound = () => {
  const [muted, setMuted] = useState<boolean>(readInitialMuted);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // Ignore storage errors (e.g., private mode / blocked storage)
    }
  }, [muted]);

  const playNotification = useCallback(() => {
    if (mutedRef.current) return;

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(NOTIFICATION_SOUND_PATH);
      }
      audioRef.current.currentTime = 0;
      void audioRef.current.play().catch(() => {
        // Ignore browser autoplay restrictions
      });
    } catch {
      // Ignore audio initialization failures
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  return { muted, toggleMute, playNotification };
};
