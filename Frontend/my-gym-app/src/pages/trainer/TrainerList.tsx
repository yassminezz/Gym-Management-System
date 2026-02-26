import { useEffect, useState } from 'react';
import { trainerApi, paymentApi } from '../../lib/api';
import { motion } from 'framer-motion';
import { User, ChevronRight, Loader2, ShieldCheck, Target } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';

const TrainerList = () => {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribingId, setSubscribingId] = useState<string | null>(null);
  const { toast } = useToast();

  // Helper to ensure photos point to your backend correctly
  const getImageUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const fileName = path.split('\\').pop()?.split('/').pop();
    return `https://localhost:7084/uploads/profiles/${fileName}`;
  };

  useEffect(() => {
    trainerApi.getAvailable()
      .then((res) => setTrainers(Array.isArray(res) ? res : []))
      .catch((err) => console.error("FETCH_ERROR:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (uId: string) => {
    if (!uId) return;
    try {
      setSubscribingId(uId);
      const response = await paymentApi.createCheckoutSession(uId);
      if (response?.url) window.location.href = response.url;
    } catch (err: any) {
      toast({
        title: "SYSTEM_ERROR",
        description: "Secure link failed. Retry connection.",
        variant: "destructive",
      });
      setSubscribingId(null);
    }
  };

  if (loading) return (
    <div className="flex h-screen flex-col items-center justify-center bg-black">
      <div className="relative">
        <div className="h-24 w-24 rounded-full border-t-2 border-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-16 rounded-full border-b-2 border-primary/30 animate-spin-slow" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white px-6 pb-40">
      {/* Subtle Top Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto pt-32">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="mb-24 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-[2px] w-12 bg-primary" />
            <span className="text-primary font-mono text-xs uppercase tracking-[0.5em]">Network Status: Active</span>
          </div>
          <h1 className="text-7xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
            ELITE <span className="text-transparent stroke-white stroke-1" style={{ WebkitTextStroke: '1px white' }}>INSTRUCTORS</span>
          </h1>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer: any, i: number) => {
            const tId = trainer.userId;
            const isSubscribing = subscribingId === tId;
            const profileImg = getImageUrl(trainer.profileImageUrl);

            return (
              <motion.div
                key={tId || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative bg-[#0f0f0f] border border-white/[0.05] rounded-3xl overflow-hidden hover:bg-[#141414] hover:border-primary/40 transition-all duration-500"
              >
                {/* Image Section */}
                <div className="relative h-[400px] overflow-hidden">
                  {profileImg ? (
                    <img
                      src={profileImg}
                      alt={trainer.name}
                      className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white/5">
                      <User className="h-20 w-20 text-white/10" />
                    </div>
                  )}
                  
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent opacity-90" />

                  {/* Price Tag - Now cleaner */}
                  <div className="absolute bottom-6 right-6 z-20">
                    <div className="bg-black/80 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-2xl">
                       <span className="text-xs font-bold text-white/40 block leading-none">MONTHLY</span>
                       <span className="text-2xl font-black text-primary italic">${trainer.monthlyPrice ?? trainer.price ?? 0}</span>
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-8 -mt-12 relative z-20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-3xl font-black uppercase tracking-tighter italic">
                        {trainer.user?.name ?? trainer.name}
                      </h3>
                      <div className="flex items-center gap-2 text-primary/60 mt-1">
                        <Target size={12} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{trainer.specialization}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-primary/10 px-2 py-1 rounded text-[10px] font-black text-primary border border-primary/20">
                      <ShieldCheck size={10} /> VERIFIED
                    </div>
                  </div>

                  <p className="text-xs text-white/40 leading-relaxed line-clamp-2 mb-8 h-8 font-medium italic">
                    {trainer.bio || "No data available."}
                  </p>

                  <Button
                    onClick={() => handleSubscribe(tId)}
                    disabled={!!subscribingId}
                    className="w-full h-14 rounded-2xl bg-white text-black hover:bg-primary hover:text-black transition-all duration-300 font-black uppercase tracking-widest text-[11px] group/btn"
                  >
                    {isSubscribing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <span className="flex items-center gap-2">
                        Initiate Mentorship <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrainerList;