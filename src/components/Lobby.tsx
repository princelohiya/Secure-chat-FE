import { useState } from "react";
import { ArrowRight, Hash, ShieldUser } from "lucide-react";
import { DEFAULT_ROOM_ID } from "../constants/config";

interface LobbyProps {
  onJoinRoom: (roomId: string) => void;
}

export const Lobby = ({ onJoinRoom }: LobbyProps) => {
  const [roomInput, setRoomInput] = useState("");

  const handleJoin = () => {
    const trimmed = roomInput.trim();
    if (trimmed) onJoinRoom(trimmed);
  };

  const handleGuestJoin = () => {
    onJoinRoom(DEFAULT_ROOM_ID);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 p-6 text-white font-sans">
      <div className="w-full max-w-md bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-2xl">
        <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-to-r from-emerald-500 to-blue-900 bg-clip-text text-transparent">
          Cipher Chat
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Create or join a private room.
        </p>
        <div className="space-y-4">
          <div className="bg-gray-950 border border-gray-700 rounded-xl p-3 flex items-center gap-3 focus-within:border-emerald-800 transition-colors">
            <Hash className="text-gray-500" />
            <input
              type="text"
              placeholder="Enter Room Name"
              className="bg-transparent outline-none flex-1 text-white placeholder-gray-600"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
          </div>
          <button
            onClick={handleGuestJoin}
            className="w-full bg-emerald-800 hover:bg-emerald-700 cursor-pointer disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Guest user <ShieldUser size={20} />
          </button>
          <button
            onClick={handleJoin}
            disabled={!roomInput.trim()}
            className="w-full bg-emerald-800 hover:bg-emerald-700 cursor-pointer disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Enter Room <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-400 text-center mt-6">
        <span className="text-emerald-500 font-bold">Note:</span> The Room Name
        acts as your Secret Key.
        <br />
        Only people with this exact name can read messages.
      </p>
    </div>
  );
};
