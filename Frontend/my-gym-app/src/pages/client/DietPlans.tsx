import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { clientApi } from '../../lib/api';
import { motion } from 'framer-motion';

const DietPlans = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user exists and has a userId
    if (!user || !user.userId) return;

    // FIX: Convert string | number to strictly a number
    const userIdAsNumber = Number(user.userId);

    clientApi.getDietPlans(userIdAsNumber)
      .then((res) => setData(Array.isArray(res) ? res : []))
      .catch((err) => console.error("Error fetching diet plans:", err))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold font-heading text-foreground">Diet Plans</h1>
        <p className="mt-1 text-muted-foreground">Your assigned diet plans</p>
      </motion.div>
      
      {data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <p className="text-muted-foreground">No diet plans found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((plan: any, i: number) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.05 }} 
              className="glass rounded-xl p-5 border border-border/50 hover:border-primary/50 transition-colors"
            >
              <h3 className="font-semibold text-foreground mb-2">{plan.name || `Plan #${i + 1}`}</h3>
              <p className="text-sm text-muted-foreground">{plan.description || 'No description'}</p>
              {plan.calories && (
                <p className="mt-2 text-sm text-primary font-medium">{plan.calories} kcal/day</p>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DietPlans;