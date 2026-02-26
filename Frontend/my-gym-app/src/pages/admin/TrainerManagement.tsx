import { useEffect, useState } from 'react';
import { trainerApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { useToast } from '../../hooks/use-toast';
import { motion } from 'framer-motion';
import { User, CheckCircle, XCircle } from 'lucide-react';

const TrainerManagement = () => {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchTrainers = () => {
    setLoading(true);
    trainerApi.getAvailable()
      .then((res) => setTrainers(Array.isArray(res) ? res : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTrainers(); }, []);

  const toggleStatus = async (id: number, currentActive: boolean) => {
    try {
      await trainerApi.setStatus(id, !currentActive);
      toast({ title: `Trainer ${currentActive ? 'deactivated' : 'activated'}` });
      fetchTrainers();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold font-heading text-foreground">Trainer Management</h1>
        <p className="mt-1 text-muted-foreground">Activate or deactivate trainers</p>
      </motion.div>

      {trainers.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center"><p className="text-muted-foreground">No trainers found.</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer: any, i: number) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass rounded-xl p-5">
              <div className="flex items-center gap-4 mb-4">
                {trainer.profileImage ? (
                  <img src={trainer.profileImage} alt={trainer.name} className="h-12 w-12 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{trainer.name || 'Trainer'}</h3>
                  <p className="text-sm text-muted-foreground">{trainer.specialization || 'General'}</p>
                </div>
                {trainer.active !== false ? (
                  <CheckCircle className="h-5 w-5 text-success" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive" />
                )}
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => toggleStatus(trainer.id, trainer.active !== false)}
              >
                {trainer.active !== false ? 'Deactivate' : 'Activate'}
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrainerManagement;
