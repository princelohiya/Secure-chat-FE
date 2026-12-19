import { useEffect, useState, useRef, useCallback } from "react";
import type {
  ChatMessage,
  ConnectionStatus,
  ServerMessage,
} from "../types/chat";
import { decryptMessage, encryptMessage } from "../utils/crypto";
import {
  DEFAULT_ROOM_ID,
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_ATTEMPTS,
  TYPING_DEBOUNCE_MS,
  WS_BASE_URL,
} from "../constants/config";

const createMessageId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

interface UseChatOptions {
  onIncomingMessage?: (message: ChatMessage) => void;
}

export const useChat = (
  roomId: string | null,
  options: UseChatOptions = {},
) => {
  const { onIncomingMessage } = options;
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const [rejection, setRejection] = useState<string | null>(null);
  const [otherIsTyping, setOtherIsTyping] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("idle");
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [hasConnected, setHasConnected] = useState(false);
  const [connectTrigger, setConnectTrigger] = useState(0);

  const roomIdRef = useRef(roomId);
  const lastRoomIdRef = useRef<string | null>(null);
  const userLabelRef = useRef<string | null>(null);
  const onIncomingMessageRef = useRef(onIncomingMessage);
  const isTypingRef = useRef(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const rejectedByServerRef = useRef(false);

  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);

  useEffect(() => {
    onIncomingMessageRef.current = onIncomingMessage;
  }, [onIncomingMessage]);

  useEffect(() => {
    const clearTimers = () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      isTypingRef.current = false;
    };

    if (!roomId) {
      lastRoomIdRef.current = null;
      userLabelRef.current = null;
      clearTimers();
      reconnectAttemptsRef.current = 0;
      rejectedByServerRef.current = false;
      setSocket(null);
      setMessages([]);
      setUserLabel(null);
      setRejection(null);
      setOtherIsTyping(false);
      setOnlineCount(0);
      setConnectionStatus("idle");
      setReconnectAttempt(0);
      setHasConnected(false);
      return;
    }

    const isNewRoom = lastRoomIdRef.current !== roomId;
    lastRoomIdRef.current = roomId;

    if (isNewRoom) {
      userLabelRef.current = null;
      setMessages([]);
      setUserLabel(null);
      setRejection(null);
      setOtherIsTyping(false);
      setOnlineCount(0);
      setHasConnected(false);
      setReconnectAttempt(0);
      reconnectAttemptsRef.current = 0;
    }

    let isCancelled = false;
    let activeWs: WebSocket | null = null;
    rejectedByServerRef.current = false;
    setConnectionStatus("connecting");

    const clearTypingTimer = () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
      isTypingRef.current = false;
    };

    const connect = () => {
      if (isCancelled) return;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      const url = `${WS_BASE_URL}?room=${encodeURIComponent(roomId)}`;
      const ws = new WebSocket(url);
      activeWs = ws;

      ws.onopen = () => {
        if (isCancelled) {
          ws.close();
          return;
        }
        reconnectAttemptsRef.current = 0;
        setReconnectAttempt(0);
        setSocket(ws);
        setHasConnected(true);
        setConnectionStatus("connected");
        ws.send("You are connected ;)");
      };

      ws.onmessage = (event) => {
        if (isCancelled) return;

        let parsed: ServerMessage;
        try {
          parsed = JSON.parse(event.data) as ServerMessage;
        } catch {
          setMessages((prev) => [
            ...prev,
            {
              id: createMessageId(),
              label: "?",
              message: event.data,
              timestamp: Date.now(),
            },
          ]);
          return;
        }

        switch (parsed.type) {
          case "user_count":
            setOnlineCount(parsed.count);
            break;
          case "assign":
            userLabelRef.current = parsed.label;
            setUserLabel(parsed.label);
            break;
          case "typing":
            setOtherIsTyping(parsed.status);
            break;
          case "chat": {
            const currentKey = roomIdRef.current || DEFAULT_ROOM_ID;
            const { text, isEncryptedError } = decryptMessage(
              parsed.message,
              currentKey,
            );
            const newMessage: ChatMessage = {
              id: createMessageId(),
              label: parsed.label,
              message: text,
              timestamp: Date.now(),
              isEncrypted: isEncryptedError,
            };
            setMessages((prev) => [...prev, newMessage]);
            if (parsed.label !== userLabelRef.current) {
              onIncomingMessageRef.current?.(newMessage);
            }
            break;
          }
          case "server":
            if (parsed.message === "Session ended by user.") {
              rejectedByServerRef.current = true;
              setRejection("Session ended.");
              setConnectionStatus("rejected");
              ws.close();
            } else if (parsed.message === "Room is full.") {
              rejectedByServerRef.current = true;
              setRejection("Room is full.");
              setConnectionStatus("rejected");
              ws.close();
            }
            break;
        }
      };

      ws.onerror = () => {
        if (isCancelled) return;
        console.warn("WebSocket connection error");
      };

      ws.onclose = () => {
        clearTypingTimer();
        setSocket(null);

        if (isCancelled || rejectedByServerRef.current) return;

        if (reconnectAttemptsRef.current < RECONNECT_MAX_ATTEMPTS) {
          const nextAttempt = reconnectAttemptsRef.current + 1;
          reconnectAttemptsRef.current = nextAttempt;
          setReconnectAttempt(nextAttempt);
          setConnectionStatus("reconnecting");

          const delay = RECONNECT_BASE_DELAY_MS * 2 ** (nextAttempt - 1);
          reconnectTimerRef.current = setTimeout(() => {
            if (!isCancelled) connect();
          }, delay);
        } else {
          setConnectionStatus("error");
        }
      };
    };

    connect();

    return () => {
      isCancelled = true;
      clearTimers();
      activeWs?.close();
    };
  }, [roomId, connectTrigger]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || !socket || socket.readyState !== WebSocket.OPEN) {
        return;
      }

      const currentKey = roomIdRef.current || DEFAULT_ROOM_ID;
      const encrypted = encryptMessage(text, currentKey);
      socket.send(encrypted);
      setOtherIsTyping(false);
    },
    [socket],
  );

  const notifyTyping = useCallback(() => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.send(JSON.stringify({ type: "typing", status: true }));
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "typing", status: false }));
      }
    }, TYPING_DEBOUNCE_MS);
  }, [socket]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const retryConnection = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    reconnectAttemptsRef.current = 0;
    rejectedByServerRef.current = false;
    setReconnectAttempt(0);
    setRejection(null);
    setConnectTrigger((prev) => prev + 1);
  }, []);

  return {
    socket,
    messages,
    userLabel,
    rejection,
    otherIsTyping,
    onlineCount,
    connectionStatus,
    reconnectAttempt,
    hasConnected,
    sendMessage,
    notifyTyping,
    clearMessages,
    retryConnection,
  };
};
