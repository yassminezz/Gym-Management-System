import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatApi } from '../lib/api';
import { useAuth } from '../lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Loader2, 
  Paperclip, 
  ArrowLeft, 
  User, 
  FileText, 
  Image as ImageIcon,
  X 
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const ChatPage = () => {
  const { user } = useAuth(); 
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [rooms, setRooms] = useState<any[]>([]); 
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const roomsData = await chatApi.getRooms();
        setRooms(roomsData);
      } catch (err) {
        console.error("ROOM_FETCH_ERROR:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const fetchHistory = async () => {
    if (!roomId || roomId === "history") return;
    try {
      const data = await chatApi.getHistory(roomId);
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("SYNC_ERROR:", err);
    }
  };

  useEffect(() => {
    if (roomId && roomId !== "history") {
      fetchHistory();
      const interval = setInterval(fetchHistory, 4000);
      return () => clearInterval(interval);
    }
  }, [roomId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || !roomId) return;

    try {
      setSending(true);
      // Ensure this matches the FormData keys your .NET DTO expects
      await chatApi.sendMessage(roomId, newMessage, selectedFile);
      setNewMessage('');
      setSelectedFile(null);
      fetchHistory();
    } catch (err: any) {
      // Improved error extraction for the Toast
      const errorDetail = err.response?.data?.message || err.message || "Unknown Protocol Error";
      toast({ 
        title: "Transmission Failed", 
        description: errorDetail, 
        variant: "destructive" 
      });
      console.error("DEBUG_SEND_FAILURE:", err.response?.data);
    } finally {
      setSending(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-black">
      <Loader2 className="text-[#2d7a52] animate-spin" size={40} />
    </div>
  );

  if (!roomId || roomId === "history") {
    return (
      <div className="min-h-screen bg-black text-white p-6 md:p-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
          <h1 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Comms<span className="text-[#2d7a52]">.</span>Hub</h1>
          <p className="text-gray-500 text-xs uppercase tracking-[0.4em] mb-12">Select an active node to establish uplink</p>
          <div className="grid gap-4">
            {rooms.map((room) => (
              <button key={room.id} onClick={() => navigate(`/chat/${room.id}`)} className="group flex items-center justify-between p-6 bg-[#0f0f0f] border border-white/5 rounded-[24px] hover:border-[#2d7a52]/50 transition-all">
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 rounded-full bg-[#1a3d2c] flex items-center justify-center border border-[#2d7a52]/20"><User size={20} className="text-[#2d7a52]" /></div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold uppercase tracking-tighter group-hover:text-primary transition-colors">{room.otherPartyName}</h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Connected</p>
                  </div>
                </div>
                <ArrowLeft className="rotate-180 opacity-20 group-hover:opacity-100 transition-opacity" size={16} />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white font-sans overflow-hidden">
      <header className="p-6 flex items-center max-w-3xl mx-auto w-full border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-20">
        <button onClick={() => navigate('/chat/history')} className="text-gray-600 hover:text-white transition-colors flex items-center gap-2">
          <ArrowLeft size={16} />
          <span className="text-[15px] font-black uppercase tracking-widest">Back</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-10 space-y-8 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-8 pb-10">
          {messages.map((msg, idx) => {
            // CRITICAL FIX: Normalize both IDs to lowercase strings for exact comparison
            const myId = String(user?.userId || "").toLowerCase();
            const senderId = String(msg.senderUserId || "").toLowerCase();
            const isMe = myId === senderId; 
            
            // Logic to determine label based on user's current role
            const myLabel = user?.role === 'Trainer' ? 'Coach' : 'You';
            const otherLabel = user?.role === 'Trainer' ? 'Client' : 'Coach';

            return (
              <motion.div 
                key={msg.id || idx} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className={`flex items-end gap-3 ${isMe ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}
              >
                <div className={`h-10 w-10 min-w-[40px] rounded-full flex items-center justify-center text-[10px] font-bold ${isMe ? 'bg-[#222] text-white' : 'bg-[#1a3d2c] text-[#78f8b8]'}`}>
                  {isMe ? 'You' : (user?.role === 'Trainer' ? 'Client' : 'Coach')}
                </div>

                <div className={`px-6 py-4 rounded-[22px] max-w-[80%] text-[15px] leading-snug ${
                  isMe ? 'bg-[#0a1a12] border border-[#2d7a52]/30' : 'bg-[#181818] border border-white/5'
                }`}>
                  {msg.message && <p className="whitespace-pre-wrap">{msg.message}</p>}
                  
                  {msg.filePath && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-black/40">
                      {msg.contentType?.startsWith('image') ? (
                        <img 
                          src={`https://localhost:7084/${msg.filePath}`} 
                          className="w-full max-h-[400px] object-contain" 
                          alt="Attached" 
                        />
                      ) : (
                        <a href={`https://localhost:7084/${msg.filePath}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 text-xs text-[#78f8b8] hover:bg-white/5 transition-colors">
                          <FileText size={16} /> <span>Open Document</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
          <div ref={scrollRef} />
        </div>
      </main>

      <footer className="p-6 bg-black border-t border-white/5">
        <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto space-y-4">
          <AnimatePresence>
            {selectedFile && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="flex items-center justify-between p-3 bg-[#1a3d2c] border border-[#2d7a52]/30 rounded-xl">
                <div className="flex items-center gap-3">
                  <ImageIcon size={14} className="text-[#78f8b8]" />
                  <span className="text-[10px] text-[#78f8b8] font-bold uppercase truncate max-w-[200px]">{selectedFile.name}</span>
                </div>
                <button type="button" onClick={() => setSelectedFile(null)} className="text-[#78f8b8] hover:text-white"><X size={16} /></button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3 bg-[#111] rounded-[24px] px-5 py-2 border border-white/10 focus-within:border-[#2d7a52]/50 transition-all">
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={(e) => { if (e.target.files?.[0]) setSelectedFile(e.target.files[0]); }} 
              accept="image/*,application/pdf" 
            />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="text-gray-500 hover:text-white p-2 transition-colors"><Paperclip size={20} /></button>
            <input 
              value={newMessage} 
              onChange={(e) => setNewMessage(e.target.value)} 
              placeholder="Enter message..." 
              className="flex-1 bg-transparent border-none focus:ring-0 text-[14px] py-4 outline-none" 
            />
            <button 
              type="submit" 
              disabled={sending || (!newMessage.trim() && !selectedFile)} 
              className="text-[#2d7a52] hover:text-[#4ade80] p-2"
            >
              {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
};

export default ChatPage;