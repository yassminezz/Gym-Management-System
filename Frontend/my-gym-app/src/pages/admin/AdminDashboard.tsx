import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import StatCard from '../../components/StatCard';
import { 
  Users, Dumbbell, Shield, Activity, 
  Trash2, Edit3, Search, ArrowRight, 
  CreditCard, Calendar, X, Check, Laptop
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';

const AdminDashboard = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'subscriptions'>('users');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Client' | 'Trainer' | 'Admin'>('All');
  const [search, setSearch] = useState('');
  const [editingEntity, setEditingEntity] = useState<any | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get<any[]>('/User');
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      toast.error("Database sync failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- Filter Logic ---
  const filteredUsers = data.filter(u => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const allSubscriptions = data.flatMap(user => 
    (user.subscriptions || []).map((sub: any) => ({
      ...sub,
      clientName: user.name,
      trainerName: data.find(t => t.id === sub.trainerId)?.name || `Trainer #${sub.trainerId}`
    }))
  );

  if (loading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="relative h-20 w-20">
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <div className="relative flex h-full w-full items-center justify-center rounded-full bg-background border border-primary/50">
          <Laptop className="h-8 w-8 text-primary animate-pulse" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 pb-24">
      
      {/* 1. TOP HEADER NAVIGATION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-3 mb-1">
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
             <span className="text-[10px] font-black tracking-[0.4em] text-muted-foreground uppercase">System Status: Optimal</span>
          </div>
          <h1 className="text-6xl font-black tracking-tighter text-foreground leading-none">CORE<span className="text-primary">.</span>OS</h1>
        </motion.div>

        <div className="flex p-1.5 bg-secondary/30 backdrop-blur-xl rounded-2xl border border-white/5 shadow-2xl">
          {['users', 'subscriptions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-8 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(var(--primary),0.3)]' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab === 'users' ? 'Entity Records' : 'Active Streams'}
            </button>
          ))}
        </div>
      </div>

      {/* 2. GLOWING STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {[
          { label: 'Network Size', val: data.length, icon: Users, color: 'text-white' },
          { label: 'Active Clients', val: data.filter(u => u.role === 'Client').length, icon: Activity, color: 'text-blue-400' },
          { label: 'Trainers', val: data.filter(u => u.role === 'Trainer').length, icon: Dumbbell, color: 'text-orange-400' },
          { label: 'Admins', val: data.filter(u => u.role === 'Admin').length, icon: Shield, color: 'text-red-400' },
          { label: 'Revenue', val: `$${data.reduce((acc, u) => acc + (u.payments?.reduce((s: any, p: any) => s + p.amount, 0) || 0), 0)}`, icon: CreditCard, color: 'text-green-400' },
        ].map((s, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="group relative p-6 bg-card border border-white/5 rounded-[2rem] overflow-hidden hover:border-primary/50 transition-all shadow-xl"
          >
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity ${s.color}`}>
              <s.icon size={64} strokeWidth={1} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{s.label}</p>
            <h3 className={`text-3xl font-black ${s.color}`}>{s.val}</h3>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'users' ? (
          <motion.div 
            key="users" 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
            className="glass-dark border border-white/5 rounded-[3rem] overflow-hidden shadow-inner"
          >
            {/* Filter Hub */}
            <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/5">
              <div className="flex p-1 bg-black/20 rounded-full border border-white/5">
                {['All', 'Client', 'Trainer', 'Admin'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRoleFilter(r as any)}
                    className={`px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase transition-all ${
                      roleFilter === r ? 'bg-white text-black' : 'text-muted-foreground hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-96 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input 
                  className="w-full bg-secondary/50 border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:ring-2 ring-primary/20 transition-all"
                  placeholder="Filter by name, email or ID..."
                  value={search} onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Entity Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                  <tr>
                    <th className="px-10 py-6">Individual</th>
                    <th className="px-10 py-6">System Access</th>
                    <th className="px-10 py-6">Financial Ledger</th>
                    <th className="px-10 py-6 text-right">Protocol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => (
                    <tr key={u.id || u.userId} className="group hover:bg-white/[0.02] transition-all">
                      <td className="px-10 py-8">
                        <div className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{u.name}</div>
                        <div className="text-xs font-mono text-muted-foreground tracking-tighter uppercase">{u.email}</div>
                      </td>
                      <td className="px-10 py-8">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-black tracking-widest uppercase ${
                          u.role === 'Admin' ? 'border-red-500/30 text-red-400 bg-red-500/5' : 
                          u.role === 'Trainer' ? 'border-orange-500/30 text-orange-400 bg-orange-500/5' : 'border-blue-500/30 text-blue-400 bg-blue-500/5'
                        }`}>
                          <div className={`h-1.5 w-1.5 rounded-full ${u.role === 'Admin' ? 'bg-red-500' : u.role === 'Trainer' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                          {u.role}
                        </div>
                      </td>
                      <td className="px-10 py-8 font-mono font-bold text-green-400/80">
                        ${u.payments?.reduce((s: any, p: any) => s + p.amount, 0) || 0}
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className="flex justify-end gap-3">
                          <Button onClick={() => setEditingEntity(u)} variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-primary/10 hover:text-primary"><Edit3 size={20}/></Button>
                          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-red-500/10 hover:text-red-500"><Trash2 size={20}/></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          /* 3. RELATIONSHIP CARDS (Active Streams) */
          <motion.div key="subs" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6">
            {allSubscriptions.map((sub, idx) => (
              <div key={idx} className="group relative bg-card/50 border border-white/5 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between hover:border-primary/40 transition-all">
                <div className="flex items-center gap-12 mb-6 md:mb-0">
                  <div className="text-center md:text-left">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-2">Subject (Client)</p>
                    <h4 className="text-xl font-bold">{sub.clientName}</h4>
                  </div>
                  <div className="relative">
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-primary to-transparent" />
                    <ArrowRight className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary h-5 w-5 bg-card p-1 rounded-full border border-primary/50" />
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-2">Provider (Trainer)</p>
                    <h4 className="text-xl font-bold text-primary">{sub.trainerName}</h4>
                  </div>
                </div>

                <div className="flex items-center gap-12">
                  <div className="hidden lg:block text-right">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Contract Started</p>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold"><Calendar size={14} className="text-primary"/> {new Date(sub.startDate).toLocaleDateString()}</div>
                  </div>
                  <Button variant="outline" className="border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl px-8 h-12 uppercase text-[10px] font-black tracking-widest">Terminate_Link</Button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. SIDE SLIDE-OUT EDIT PANEL */}
      <AnimatePresence>
        {editingEntity && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingEntity(null)} className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100]" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed right-0 top-0 h-screen w-full max-w-lg bg-card border-l border-white/5 p-12 z-[101] shadow-[0_0_100px_rgba(0,0,0,1)]">
               <div className="flex justify-between items-center mb-12">
                 <div>
                   <h2 className="text-3xl font-black italic tracking-tighter uppercase">Modify_Entity</h2>
                   <p className="text-[10px] text-muted-foreground tracking-[0.3em]">Core Identity Override</p>
                 </div>
                 <Button variant="ghost" onClick={() => setEditingEntity(null)} className="h-12 w-12 rounded-full"><X /></Button>
               </div>
               
               <form className="space-y-8">
                 <div className="space-y-3">
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Full Identity Name</label>
                   <input className="w-full bg-secondary border border-white/5 rounded-2xl p-4 font-bold outline-none focus:ring-2 ring-primary/40" value={editingEntity.name} onChange={(e) => setEditingEntity({...editingEntity, name: e.target.value})} />
                 </div>
                 <div className="space-y-3">
                   <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">System Clearance Level</label>
                   <select className="w-full bg-secondary border border-white/5 rounded-2xl p-4 font-bold outline-none" value={editingEntity.role} onChange={(e) => setEditingEntity({...editingEntity, role: e.target.value})}>
                     <option value="Client">CLIENT_USER</option>
                     <option value="Trainer">CERTIFIED_TRAINER</option>
                     <option value="Admin">SYSTEM_ADMIN</option>
                   </select>
                 </div>
                 <div className="pt-12">
                   <Button type="button" className="w-full h-16 rounded-[1.5rem] gradient-primary text-sm font-black tracking-[0.2em] uppercase shadow-[0_10px_40px_rgba(var(--primary),0.3)]">
                     Commit_Changes
                   </Button>
                 </div>
               </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;