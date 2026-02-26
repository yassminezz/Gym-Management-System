import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dumbbell, ArrowRight, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: '',monthlyPrice: 0,yearsOfExperience:0,
    bio: '', specialization: '', heightCm: 0, weightKg: 0
  });
  
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { toast } = useToast();

  const handleNext = () => {
    if (formData.name && formData.email && formData.password && formData.role) setStep(2);
    else toast({ title: "Incomplete", description: "Fill primary credentials first." });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Send the full object to your auth lib
      await register(formData); 
      toast({ title: "Uplink Sent", description: "Check your email to verify." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <motion.div className="w-full max-w-md bg-[#0a0a0a] border border-white/5 p-8 rounded-[2.5rem] shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <h2 className="text-2xl font-black italic uppercase text-primary">Step 1: Identity</h2>
                <Input placeholder="Full Name" onChange={e => setFormData({...formData, name: e.target.value})} className="bg-white/5 border-white/10 h-12" />
                <Input placeholder="Email" type="email" onChange={e => setFormData({...formData, email: e.target.value})} className="bg-white/5 border-white/10 h-12" />
                <Input placeholder="Password" type="password" onChange={e => setFormData({...formData, password: e.target.value})} className="bg-white/5 border-white/10 h-12" />
                <Select onValueChange={val => setFormData({...formData, role: val})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white/40"><SelectValue placeholder="Select Role" /></SelectTrigger>
                  <SelectContent className="bg-black border-white/10">
                    <SelectItem value="Client">Client (User)</SelectItem>
                    <SelectItem value="Trainer">Trainer (Instructor)</SelectItem>
                  </SelectContent>
                </Select>
                <Button type="button" onClick={handleNext} className="w-full bg-primary text-black font-black uppercase tracking-widest h-12">
                  Next  <ArrowRight size={16} className="ml-2" />
                </Button>
              </motion.div>
            ) : (
              <motion.div key="step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <h2 className="text-2xl font-black italic uppercase text-primary">Step 2: {formData.role} Specs</h2>
                
                {formData.role === 'Trainer' ? (
                  <>
                    <Input placeholder="Specialization (e.g. Bodybuilding)" onChange={e => setFormData({...formData, specialization: e.target.value})} className="bg-white/5 border-white/10 h-12" />
                    <textarea placeholder="Brief Professional Bio" onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full bg-white/5 border-white/10 rounded-xl p-4 text-sm h-32 focus:border-primary outline-none transition-all" />
                    <input placeholder='MonthlyPrice' type="number" onChange={e => setFormData({...formData, monthlyPrice: Number(e.target.value)})} className="bg-white/5 border-white/10 h-12 w-full rounded-xl px-4" />
                    <input placeholder='YearsOfExperience' type="number" onChange={e => setFormData({...formData, yearsOfExperience: Number(e.target.value)})} className="bg-white/5 border-white/10 h-12 w-full rounded-xl px-4" />

                  </>
                ) : (
                  <>
                    <Input placeholder="Height (cm)" type="number" onChange={e => setFormData({...formData, heightCm: Number(e.target.value)})} className="bg-white/5 border-white/10 h-12" />
                    <Input placeholder="Weight (kg)" type="number" onChange={e => setFormData({...formData, weightKg: Number(e.target.value)})} className="bg-white/5 border-white/10 h-12" />
                  </>
                )}

                <div className="flex gap-3">
                  <Button type="button" onClick={() => setStep(1)} variant="outline" className="flex-1 border-white/10 text-white">Back</Button>
                  <Button type="submit" disabled={loading} className="flex-[2] bg-white text-black font-black uppercase tracking-widest">
                    {loading ? <Loader2 className="animate-spin" /> : 'Finalize Uplink'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;