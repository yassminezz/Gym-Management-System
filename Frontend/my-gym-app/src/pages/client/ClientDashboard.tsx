import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { clientApi, chatApi } from '../../lib/api';
import { motion } from 'framer-motion';
import StatCard from '../../components/StatCard';
import { 
  ClipboardList, 
  CreditCard, 
  UtensilsCrossed, 
  Activity, 
  Calendar,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const FILE_BASE_URL = 'https://localhost:7084';

const ClientDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [dietPlans, setDietPlans] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.userId) return;
    const guidId = user.userId.toString();

    Promise.allSettled([
      clientApi.getSubscriptions(guidId),
      clientApi.getDietPlans(guidId),
      clientApi.getPayments(guidId),
    ]).then(([subs, diets, pays]) => {
      if (subs.status === 'fulfilled') setSubscriptions(Array.isArray(subs.value) ? subs.value : []);
      if (diets.status === 'fulfilled') setDietPlans(Array.isArray(diets.value) ? diets.value : []);
      if (pays.status === 'fulfilled') setPayments(Array.isArray(pays.value) ? pays.value : []);
      setLoading(false);
    });
  }, [user]);

  const handleContactTrainer = async (trainerUserId: string) => {
    try {
      // 1. Create or Get the Room GUID
      const room = await chatApi.createRoom(trainerUserId);
      
      // 2. Redirect to the dedicated Chat Page
      navigate(`/chat/${room.id}`); 
    } catch (err: any) {
      toast({ 
        title: "Communication Error", 
        description: "Could not establish neural link with trainer.", 
        variant: "destructive" 
      });
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  if (loading) return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Records...</p>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-20 px-4">
      {/* HEADER */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Performance Overview</span>
          </div>
     <h1 className="text-7xl md:text-7xl font-black tracking-tighter italic uppercase leading-[0.8] mb-6 text-white">
  HELLO, <br />
  <span className="text-accent drop-shadow-[0_0_20px_rgba(45,122,82,0.6)]">
    {user?.name}
  </span>
</h1>
        </div>
      </motion.div>

      {/* STATS */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Programs" value={subscriptions.length} icon={<ClipboardList className="text-primary" />} />
        <StatCard label="Nutritional Guides" value={dietPlans.length} icon={<UtensilsCrossed className="text-primary" />} />
        <StatCard label="Transactions" value={payments.length} icon={<CreditCard className="text-primary" />} />
        <StatCard label="System Rank" value="Gold" icon={<Activity className="text-primary" />} />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* SUBSCRIPTIONS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-dark rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h2 className="text-xl font-black tracking-tight italic uppercase">Active_Instructors</h2>
          </div>
          <div className="p-6 space-y-4">
            {subscriptions.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-white/5 rounded-3xl text-muted-foreground text-xs font-bold uppercase tracking-widest">No Active Links</div>
            ) : (
              subscriptions.map((sub: any, i: number) => (
                <div key={i} className="group flex items-center justify-between rounded-[1.5rem] bg-white/[0.03] border border-white/5 p-5 hover:border-primary/50 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 overflow-hidden flex items-center justify-center border border-white/5">
                      {sub.trainerPhoto ? (
                        <img src={`${FILE_BASE_URL}${sub.trainerPhoto}`} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Activity className="text-primary" size={24} />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm tracking-tight">{sub.trainerName || 'Pro_Instructor'}</p>
                      <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-tighter flex items-center gap-2">
                        <Calendar size={12} /> {formatDate(sub.startDate)}
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleContactTrainer(sub.trainerUserId)}
                    className="h-10 px-4 rounded-xl bg-primary/20 text-primary hover:bg-primary hover:text-white border border-primary/20 transition-all text-[10px] font-black uppercase tracking-widest"
                  >
                    <MessageSquare size={16} className="mr-2" /> Message
                  </Button>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* PAYMENTS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-dark rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h2 className="text-xl font-black tracking-tight italic uppercase">Financial_History</h2>
          </div>
          <div className="p-6 space-y-4">
            {payments.slice(0, 5).map((pay: any, i: number) => (
              <div key={i} className="flex items-center justify-between rounded-[1.5rem] bg-white/[0.03] border border-white/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 font-black text-xs">$</div>
                  <div>
                    <p className="font-bold text-lg leading-none italic">${pay.amount}</p>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase mt-1">{formatDate(pay.date)}</p>
                  </div>
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-lg border border-primary/20">Verified</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;