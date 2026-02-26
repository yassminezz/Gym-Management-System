import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { clientApi } from '../../lib/api';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

const Payments = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.userId) return;

    // FIX: Convert to string to satisfy the 'string' parameter requirement
    clientApi.getPayments(user.userId.toString())
      .then((res) => {
        setData(Array.isArray(res) ? res : []);
      })
      .catch((err) => console.error("PAYMENT_FETCH_ERROR:", err))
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
          TRANSACTION<span className="text-[#2d7a52]">.</span>LOG
        </h1>
        <p className="text-[10px] uppercase tracking-[0.4em] text-white/40">Financial Ledger // Secure Baseline</p>
      </motion.div>

      {data.length === 0 ? (
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-12 text-center">
          <p className="text-white/20 uppercase tracking-widest text-xs italic">No financial records detected.</p>
        </div>
      ) : (
        <div className="bg-[#0a0a0a] border border-white/5 rounded-[2rem] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[#2d7a52] uppercase tracking-[0.3em]">Timestamp</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[#2d7a52] uppercase tracking-[0.3em]">Amount</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-[#2d7a52] uppercase tracking-[0.3em]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.map((pay: any, i: number) => (
                  <tr key={i} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <Clock size={14} className="text-white/20" />
                        <span className="text-xs font-bold text-white/60 uppercase">
                          {pay.createdAt ? new Date(pay.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xl font-black italic text-white tracking-tighter">
                        ${pay.amount || '0'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        pay.status === 'Succeeded' || pay.status === 'Completed'
                        ? 'bg-[#2d7a52]/20 text-[#2d7a52]' 
                        : 'bg-red-500/10 text-red-400'
                      }`}>
                        {pay.status || 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;