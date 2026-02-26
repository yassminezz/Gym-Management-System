import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { trainerApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import ImageUpload from '../../components/ImageUpload';
import { useToast } from '../../hooks/use-toast';
import { motion } from 'framer-motion';
import { ShieldCheck, Briefcase, DollarSign, Award } from 'lucide-react';

const FILE_BASE_URL = 'https://localhost:7084';

const TrainerProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);
  
  const [profile, setProfile] = useState({
    bio: '', 
    specialization: '', 
    yearsOfExperience: '',
    monthlyPrice: '', 
    profileImage: '',
  });

  useEffect(() => {
    if (!user?.userId) return;

    // Use the GUID string directly
    const guidId = user.userId.toString();

    trainerApi.getProfile(guidId)
      .then((data) => {
        setProfile({
          bio: data.bio || '',
          specialization: data.specialization || '',
          yearsOfExperience: data.yearsOfExperience?.toString() || '',
          monthlyPrice: data.price?.toString() || data.monthlyPrice?.toString() || '',
          // Use the root URL for the image path matching C# property
          profileImage: data.profileImageUrl 
            ? `${FILE_BASE_URL}${data.profileImageUrl}` 
            : '',
        });
        setIsNew(false);
      })
      .catch((err) => {
        if (err.status === 404) {
          setIsNew(true);
        } else {
          toast({ title: 'Sync Error', description: 'Could not access neural records.', variant: 'destructive' });
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async () => {
    if (!user?.userId) return;
    setSaving(true);
    
    const guidId = user.userId.toString();

    try {
      const payload = {
        userId: guidId,
        name: user.name,
        bio: profile.bio,
        specialization: profile.specialization,
        price: parseFloat(profile.monthlyPrice) || 0,
      };

      if (isNew) {
        await trainerApi.createProfile(payload);
        setIsNew(false);
      } else {
        await trainerApi.updateProfile(guidId, payload);
      }
      
      toast({ title: 'System Updated', description: 'Trainer parameters synchronized in CORE.OS' });
    } catch (err: any) {
      toast({ title: 'Sync Failed', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!user?.userId) return;
    try {
      // Pass the GUID string and the file
      const res = await trainerApi.uploadPhoto(user.userId.toString(), file);
      
      // Update state with the full URL immediately
      const fullImageUrl = `${FILE_BASE_URL}${res.url}`;
      setProfile((p) => ({ ...p, profileImage: fullImageUrl }));
      
      toast({ title: 'Imagery Updated', description: 'Visual identification refreshed.' });
    } catch (err: any) {
      toast({ title: 'Upload Failed', variant: 'destructive' });
    }
  };

  if (loading) return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-primary">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-current border-t-transparent shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
      <p className="text-[10px] font-black uppercase tracking-widest italic">Accessing Neural Records...</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-12 pb-20 px-4">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-6xl font-black tracking-tighter italic uppercase leading-none">
          TRAINER<span className="text-primary">.</span>PROFILE
        </h1>
        <div className="flex items-center gap-2 mt-2">
          <ShieldCheck className="h-3 w-3 text-primary" />
          <p className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground">
            {isNew ? 'Initialize New Neural Identity' : 'Authorized Instructor Identification'}
          </p>
        </div>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: Identity Card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-1">
          <div className="glass-dark rounded-[3rem] border border-white/5 p-10 space-y-6 text-center shadow-2xl backdrop-blur-md">
            <div className="flex justify-center">
              <ImageUpload currentImage={profile.profileImage} onUpload={handlePhotoUpload} />
            </div>
            <div>
              <h3 className="text-2xl font-black italic tracking-tight uppercase leading-none">{user?.name}</h3>
              <p className="text-[10px] font-mono text-primary uppercase mt-2 opacity-70 tracking-tighter italic">{user?.email}</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Verified_Instructor
            </div>
          </div>
        </motion.div>

        {/* Right: Profile Form */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 glass-dark rounded-[3rem] border border-white/5 p-12 space-y-10 shadow-2xl relative overflow-hidden backdrop-blur-md text-foreground">
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-muted-foreground italic">Professional_Bio</Label>
              <Textarea 
                value={profile.bio} 
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })} 
                placeholder="Declare your methodology..." 
                className="bg-white/5 border-white/10 min-h-[120px] rounded-2xl font-bold italic focus-visible:ring-primary/50 text-foreground" 
              />
            </div>

            <div className="grid gap-8 sm:grid-cols-2">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-muted-foreground flex items-center gap-2 font-bold italic"><Award size={12} className="text-primary"/> Specialization</Label>
                <Input 
                  value={profile.specialization} 
                  onChange={(e) => setProfile({ ...profile, specialization: e.target.value })} 
                  className="bg-white/5 border-white/10 h-14 rounded-2xl font-bold focus-visible:ring-primary/50" 
                />
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-muted-foreground flex items-center gap-2 font-bold italic"><Briefcase size={12} className="text-primary"/> Experience (Years)</Label>
                <Input 
                  type="number" 
                  value={profile.yearsOfExperience} 
                  onChange={(e) => setProfile({ ...profile, yearsOfExperience: e.target.value })} 
                  className="bg-white/5 border-white/10 h-14 rounded-2xl font-bold focus-visible:ring-primary/50" 
                />
              </div>

              <div className="space-y-3 sm:col-span-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.3em] ml-1 text-muted-foreground flex items-center gap-2 font-bold italic"><DollarSign size={12} className="text-primary"/> Monthly_Rate ($)</Label>
                <Input 
                  type="number" 
                  value={profile.monthlyPrice} 
                  onChange={(e) => setProfile({ ...profile, monthlyPrice: e.target.value })} 
                  className="bg-white/5 border-white/10 h-14 rounded-2xl font-bold focus-visible:ring-primary/50" 
                />
              </div>
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={saving} 
            className="w-full h-16 rounded-2xl bg-primary text-primary-foreground text-[11px] font-black uppercase tracking-[0.4em] shadow-[0_15px_40px_rgba(var(--primary),0.4)] hover:brightness-110 active:scale-95 transition-all"
          >
            {saving ? 'Synchronizing Network...' : isNew ? 'Initialize Instructor Profile' : 'Commit Profile Changes'}
          </Button>

          <div className="absolute top-0 left-0 w-full h-[1px] bg-primary/50 animate-scan opacity-30" />
        </motion.div>
      </div>
    </div>
  );
};

export default TrainerProfile;