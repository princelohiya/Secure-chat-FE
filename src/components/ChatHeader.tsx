import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Check,
  Copy,
  KeyRoundIcon,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ConnectionStatus } from "../types/chat";
import { RECONNECT_MAX_ATTEMPTS } from "../constants/config";

interface ChatHeaderProps {
  secretKey: string;
  onlineCount: number;
  muted: boolean;
  connectionStatus?: ConnectionStatus;
  reconnectAttempt?: number;
  onToggleMute: () => void;
  onClearMessages: () => void;
  onLeaveRoom: () => void;
}

export const ChatHeader = ({
  secretKey,
  onlineCount,
  muted,
  connectionStatus = "connected",
  reconnectAttempt = 0,
  onToggleMute,
  onClearMessages,
  onLeaveRoom,
}: ChatHeaderProps) => {
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(secretKey);
      setCopied(true);
      toast.success("Secret key copied");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy secret key");
    }
  };

  return (
    <div className="bg-gray-900 border-b border-gray-800 px-[12px] pt-[10px] z-10 shadow-md">
      <div className="flex items-center justify-between mb-3 bg-gray-900 p-2 rounded-xl">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            type="button"
            onClick={onLeaveRoom}
            aria-label="Back to lobby"
            title="Back to lobby"
            className="flex-shrink-0 cursor-pointer"
          >
            <ShieldCheck className="text-emerald-500 w-8 h-8" />
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="text-lg font-bold text-white leading-tight truncate">
              Cipher Chat
            </h1>
            <div className="flex items-center gap-2 text-xs font-mono mt-0.5">
              <div className="flex items-center gap-1 text-emerald-500">
                <Lock className="w-3 h-3 animate-pulse" />
                <span className="hidden sm:inline">ENCRYPTED</span>
              </div>
              <span className="text-gray-600">•</span>
              <div className="flex items-center gap-1 bg-gray-800 px-1.5 py-0.5 rounded-full border border-gray-700">
                <Users className="w-3 h-3 text-blue-400" />
                <span className="text-blue-300">{onlineCount} Online</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0 ml-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={
              muted ? "Unmute notifications" : "Mute notifications"
            }
            title={muted ? "Unmute notifications" : "Mute notifications"}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              muted
                ? "text-gray-500 hover:bg-gray-800"
                : "text-gray-400 hover:bg-gray-800 hover:text-emerald-400"
            }`}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setShowKeyInput((prev) => !prev)}
            aria-label={showKeyInput ? "Hide secret key" : "Show secret key"}
            title={showKeyInput ? "Hide secret key" : "Show secret key"}
            aria-expanded={showKeyInput}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              showKeyInput
                ? "bg-emerald-900/50 text-emerald-400"
                : "text-gray-400 hover:bg-gray-800"
            }`}
          >
            <KeyRoundIcon size={18} />
          </button>
          <button
            type="button"
            onClick={onClearMessages}
            aria-label="Clear chat"
            title="Clear chat"
            className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 cursor-pointer"
          >
            <Trash2 size={18} />
          </button>
          <button
            type="button"
            onClick={onLeaveRoom}
            aria-label="Leave room"
            title="Leave room"
            className="p-2 hover:bg-red-900/30 rounded-lg text-gray-400 hover:text-red-400 cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {connectionStatus === "reconnecting" && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-3 px-3 py-1.5 rounded-lg bg-amber-900/30 border border-amber-700/50 text-amber-300 text-xs font-mono text-center">
              Reconnecting... (attempt {reconnectAttempt}/
              {RECONNECT_MAX_ATTEMPTS})
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showKeyInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-gray-950 p-2 rounded-lg border border-gray-700 flex items-center gap-2 mt-2 mb-3 hover:border-emerald-600 transition-colors">
              <span className="text-xs text-gray-500 whitespace-nowrap">
                Secret Key :
              </span>
              <input
                type="text"
                readOnly
                value={secretKey}
                aria-label="Secret key"
                className="bg-transparent border-none outline-none text-emerald-400 text-sm w-full font-mono placeholder-gray-700"
                placeholder="Enter a shared secret..."
              />
              <button
                type="button"
                onClick={handleCopyKey}
                aria-label="Copy secret key"
                title="Copy secret key"
                className="p-1.5 rounded-md text-gray-400 hover:text-emerald-400 hover:bg-gray-800 transition-colors cursor-pointer flex-shrink-0"
              >
                {copied ? (
                  <Check size={15} className="text-emerald-400" />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
