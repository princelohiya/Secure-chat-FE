export interface ChatMessage {
  id: string;
  label: string;
  message: string;
  timestamp: number;
  isEncrypted?: boolean;
}

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error"
  | "rejected";

export type ServerMessage =
  | { type: "user_count"; count: number }
  | { type: "server"; message: string }
  | { type: "assign"; label: string }
  | { type: "chat"; label: string; message: string }
  | { type: "typing"; status: boolean };
