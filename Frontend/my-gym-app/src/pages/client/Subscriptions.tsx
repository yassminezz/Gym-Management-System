import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { clientApi } from '../../lib/api';
import { motion } from 'framer-motion';
import { Shield, Calendar, User } from 'lucide-react';

const Subscriptions = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FIX: Check if user and userId exist
    if (!user?.userId) return;

    // FIX: Convert to string to satisfy the 'string' parameter requirement
    clientApi.getSubscriptions(user.userId.toString())
      .then((res) => {
        setData(Array.isArray(res) ? res : []);
      })
      .catch((err) => console.error("SUBS_FETCH_ERROR:", err))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return (
    <div className="flex h-[400px] items-center justify-center bg-black">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2d7a52] border-t-transparent" />
    </div>
  );

  return (
    <div className="space-y-8 p-4">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-4xl font-black italic tracking-tighter uppercase text-white">
          ACTIVE<span className="text-[#2d7a52]">.</span>UPLINKS
        </h1>
        <p className="text-[10px] uppercase tracking-[0.4em] text-white/40">Verified Trainer Connections</p>
      </motion.div>
      
      {data.length === 0 ? (
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-12 text-center">
          <p className="text-white/20 uppercase tracking-widest text-xs italic">No active neural links found.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {data.map((sub: any, i: number) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.05 }} 
              className="group relative bg-[#0f0f0f] border border-white/5 rounded-[2rem] p-8 hover:border-[#2d7a52]/40 transition-all duration-500"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[#1a3d2c] flex items-center justify-center border border-[#2d7a52]/20">
                    <User size={18} className="text-[#2d7a52]" />
                  </div>
                  <h3 className="font-bold text-xl italic uppercase tracking-tighter text-white">
                    {sub.trainerName || 'Elite Trainer'}
                  </h3>
                </div>
                <span className={`rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-widest ${
                  sub.isActive ? 'bg-[#2d7a52]/20 text-[#2d7a52]' : 'bg-white/5 text-white/20'
                }`}>
                  {sub.isActive ? 'Linked' : 'Offline'}
                </span>
              </div>
              
              <div className="space-y-2 border-t border-white/5 pt-4">
                <div className="flex items-center gap-2 text-white/40">
                  <Calendar size={12} className="text-[#2d7a52]" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    Expires: {sub.endDate ? new Date(sub.endDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Subscriptions;