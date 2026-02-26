import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { clientApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import ImageUpload from '../../components/ImageUpload';
import { useToast } from '../../hooks/use-toast';
import { Activity, Target, Ruler, Weight, ShieldCheck, Zap, Cake, VenusAndMars } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

const FILE_BASE_URL = 'https://localhost:7084';

const ClientProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [profile, setProfile] = useState({
    gender: 0,
    heightCm: '',
    weightKg: '',
    dateOfBirth: '',
    activityLevel: 0,
    fitnessGoal: 0,
    profileImage: '',
  });

  const [healthData, setHealthData] = useState<{
    bmi: number;
    dailyCalories: number;
    idealWeight: number;
    status: string;
  } | null>(null);

  const fetchData = async () => {
    if (!user?.userId) return;
    try {
      const [profileData, healthStats] = await Promise.all([
        clientApi.getProfile(user.userId.toString()),
        clientApi.getHealthProfile(user.userId.toString())
      ]);

      setProfile({
        gender: profileData.gender ?? 0,
        heightCm: profileData.heightCm?.toString() || '',
        weightKg: profileData.weightKg?.toString() || '',
        dateOfBirth: profileData.dateOfBirth?.split('T')[0] || '',
        activityLevel: profileData.activityLevel ?? 0,
        fitnessGoal: profileData.fitnessGoal ?? 0,
        profileImage: profileData.profileImageUrl 
            ? `${FILE_BASE_URL}${profileData.profileImageUrl}` 
            : '',
      });
      setHealthData(healthStats);
    } catch (err) {
      toast({ title: 'Sync Error', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleSave = async () => {
    if (!user?.userId) return;
    setSaving(true);
    try {
      await clientApi.updateProfile(user.userId.toString(), {
        gender: Number(profile.gender),
        heightCm: profile.heightCm ? parseFloat(profile.heightCm) : 0,
        weightKg: profile.weightKg ? parseFloat(profile.weightKg) : 0,
        dateOfBirth: profile.dateOfBirth,
        activityLevel: Number(profile.activityLevel),
        fitnessGoal: Number(profile.fitnessGoal),
      });
      toast({ title: 'Success', description: 'Neural Records Updated.' });
      fetchData();
    } catch (err) {
      toast({ title: 'Update Failed', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!user?.userId) return;
    try {
      const res = await clientApi.uploadPhoto(user.userId.toString(), file);
      setProfile((p) => ({ ...p, profileImage: res.url ? `${FILE_BASE_URL}${res.url}` : '' }));
      toast({ title: 'Imagery Updated' });
    } catch (err) { toast({ title: 'Upload Failed', variant: 'destructive' }); }
  };

  if (loading) return (
    <div className="flex h-[60vh] items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4 text-white">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-[10px] font-black uppercase tracking-widest italic">Accessing Biometrics...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white mx-auto max-w-6xl p-6 space-y-10">
      {/* HEADER - Explicit White/Gray Contrast */}
      <header className="border-b border-white/10 pb-10">
        <h1 className="text-7xl font-black uppercase tracking-tighter italic leading-none">
          <span className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">BIO</span>
          <span className="text-primary">.</span>
          <span className="text-zinc-600">METRICS</span>
        </h1>
        <div className="flex items-center gap-3 mt-4">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-500">Neural Identification Verified</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* SIDEBAR: Image is now explicitly centered */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="bg-zinc-900/50 border border-white/5 shadow-2xl overflow-visible">
            <CardContent className="pt-12 flex flex-col items-center justify-center text-center">
              {/* INNER WRAPPER FOR CENTERING IMAGE */}
              <div className="flex items-center justify-center w-full mb-10">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-primary/10 blur-3xl scale-150" />
                  <div className="relative z-10 scale-150 transform">
                    <ImageUpload currentImage={profile.profileImage} onUpload={handlePhotoUpload} />
                  </div>
                </div>
              </div>
              <h2 className="text-3xl font-black uppercase italic tracking-tight text-white mt-4">{user?.name}</h2>
              <p className="text-[10px] font-mono text-primary uppercase mt-1 tracking-widest">{user?.email}</p>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20 shadow-xl backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 text-white">
                <Zap className="h-4 w-4 text-primary" /> Core_Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <HealthStat label="Daily Intake" value={healthData?.dailyCalories} unit="KCAL" />
              <HealthStat label="BMI" value={healthData?.bmi} unit="BMI" />
              <HealthStat label="Target" value={healthData?.idealWeight} unit="KG" />
              {healthData?.status && (
                <div className="mt-4 p-3 bg-primary rounded-xl text-center text-[11px] font-black text-black uppercase tracking-[0.2em]">
                   {healthData.status}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* MAIN FORM */}
        <div className="lg:col-span-8">
          <Card className="bg-zinc-900/30 border border-white/5 shadow-2xl backdrop-blur-xl">
            <CardHeader className="pb-8">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-primary italic">Biometric_Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                
                <div className="space-y-3 text-white">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <VenusAndMars size={14} className="text-primary"/> Biological_Sex
                  </Label>
                  <Select value={profile.gender.toString()} onValueChange={(v) => setProfile({ ...profile, gender: Number(v) })}>
                    <SelectTrigger className="h-16 rounded-2xl bg-black border-white/10 font-bold italic text-white focus:ring-primary/50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 text-white border-white/20 z-[100]">
                      <SelectItem value="0" className="focus:bg-primary font-bold italic">Male</SelectItem>
                      <SelectItem value="1" className="focus:bg-primary font-bold italic">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Cake size={14} className="text-primary"/> Chronology
                  </Label>
                  <Input type="date" value={profile.dateOfBirth} onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })} className="h-16 rounded-2xl bg-black border-white/10 font-bold text-white focus-visible:ring-primary/50" />
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Ruler size={14} className="text-primary"/> Stature (cm)
                  </Label>
                  <Input type="number" value={profile.heightCm} onChange={(e) => setProfile({ ...profile, heightCm: e.target.value })} className="h-16 rounded-2xl bg-black border-white/10 font-bold text-white focus-visible:ring-primary/50" />
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Weight size={14} className="text-primary"/> Body Mass (kg)
                  </Label>
                  <Input type="number" value={profile.weightKg} onChange={(e) => setProfile({ ...profile, weightKg: e.target.value })} className="h-16 rounded-2xl bg-black border-white/10 font-bold text-white focus-visible:ring-primary/50" />
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Activity size={14} className="text-primary"/> Kinetic_Activity
                  </Label>
                  <Select value={profile.activityLevel.toString()} onValueChange={(v) => setProfile({ ...profile, activityLevel: Number(v) })}>
                    <SelectTrigger className="h-16 rounded-2xl bg-black border-white/10 font-bold italic text-white">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 text-white border-white/20 z-[100]">
                      <SelectItem value="0" className="focus:bg-primary font-bold italic">Sedentary</SelectItem>
                      <SelectItem value="1" className="focus:bg-primary font-bold italic">Light</SelectItem>
                      <SelectItem value="2" className="focus:bg-primary font-bold italic">Moderate</SelectItem>
                      <SelectItem value="3" className="focus:bg-primary font-bold italic">Active</SelectItem>
                      <SelectItem value="4" className="focus:bg-primary font-bold italic">Extreme</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                    <Target size={14} className="text-primary"/> Strategic_Goal
                  </Label>
                  <Select value={profile.fitnessGoal.toString()} onValueChange={(v) => setProfile({ ...profile, fitnessGoal: Number(v) })}>
                    <SelectTrigger className="h-16 rounded-2xl bg-black border-white/10 font-bold italic text-white">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 text-white border-white/20 z-[100]">
                      <SelectItem value="0" className="focus:bg-primary font-bold italic">Reduction</SelectItem>
                      <SelectItem value="1" className="focus:bg-primary font-bold italic">Hypertrophy</SelectItem>
                      <SelectItem value="2" className="focus:bg-primary font-bold italic">Homeostasis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleSave} disabled={saving} className="w-full h-20 text-[12px] font-black uppercase tracking-[0.5em] rounded-3xl bg-primary text-black hover:brightness-110 shadow-[0_20px_50px_rgba(var(--primary),0.3)] transition-all">
                {saving ? 'UPDATING...' : 'SYNC BIOMETRICS'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const HealthStat = ({ label, value, unit }: { label: string, value?: number, unit: string }) => (
  <div className="flex justify-between items-center p-5 bg-black/60 rounded-2xl border border-white/5 group hover:border-primary/40 transition-all">
    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest group-hover:text-white transition-colors">{label}</span>
    <span className="text-2xl font-black text-primary italic">
      {value || '--'} <small className="text-[10px] opacity-40 ml-1 tracking-tighter">{unit}</small>
    </span>
  </div>
);

export default ClientProfile;