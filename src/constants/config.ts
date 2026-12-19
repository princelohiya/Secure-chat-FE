export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL || "wss://chat-room-be-4.onrender.com";

export const DEFAULT_ROOM_ID = "default";

export const TYPING_DEBOUNCE_MS = 1200;

export const TEXTAREA_BASE_HEIGHT_PX = 44;

export const RECONNECT_MAX_ATTEMPTS = 3;

export const RECONNECT_BASE_DELAY_MS = 1500;

export const COLD_START_HINT_MS = 4000;
