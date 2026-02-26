import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { trainerApi } from '../../lib/api';
import { motion } from 'framer-motion';
import StatCard from '../../components/StatCard';
import { Users, DollarSign, Dumbbell, Star } from 'lucide-react';

const TrainerDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    trainerApi.getProfile(user.userId.toString())
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold font-heading text-foreground">Trainer Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Welcome back, {user?.name}</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Specialization" value={profile?.specialization || 'N/A'} icon={<Dumbbell className="h-5 w-5" />} />
        <StatCard label="Experience" value={`${profile?.yearsOfExperience || 0} years`} icon={<Star className="h-5 w-5" />} />
        <StatCard label="Monthly Price" value={`$${profile?.monthlyPrice || 0}`} icon={<DollarSign className="h-5 w-5" />} />
        <StatCard label="Clients" value={profile?.clientCount || 0} icon={<Users className="h-5 w-5" />} />
      </div>

      {profile?.bio && (
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-semibold font-heading text-foreground mb-3">About</h2>
          <p className="text-muted-foreground">{profile.bio}</p>
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
