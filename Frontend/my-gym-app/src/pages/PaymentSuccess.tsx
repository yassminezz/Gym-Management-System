import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { paymentApi, chatApi } from '../lib/api'; // Added chatApi
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, MessageSquare, XCircle, Home } from 'lucide-react';
import { Button } from '../components/ui/button';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const paymentId = searchParams.get('paymentId');

  useEffect(() => {
    const verifyAndSetup = async () => {
      if (!paymentId) {
        setStatus('error');
        return;
      }

      try {
        // 1. Confirm payment & trigger backend auto-creation of subscription/room
        await paymentApi.confirmPayment(paymentId);
        setStatus('success');
      } catch (err) {
        console.error("PAYMENT_VERIFICATION_FAILURE:", err);
        setStatus('error');
      }
    };

    verifyAndSetup();
  }, [paymentId]);

  // LOADING STATE
  if (status === 'loading') return (
    <div className="h-screen bg-black flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <Loader2 className="h-16 w-16 text-primary animate-spin" />
        <div className="absolute inset-0 blur-2xl bg-primary/20 animate-pulse" />
      </div>
      <p className="text-primary font-black uppercase tracking-[0.5em] text-[10px]">
        Finalizing_Neural_Link...
      </p>
    </div>
  );

  // ERROR STATE
  if (status === 'error') return (
    <div className="h-screen bg-black flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-dark p-12 rounded-[3rem] border border-red-500/20 max-w-lg w-full text-center">
        <XCircle className="h-20 w-20 text-red-500 mx-auto mb-8" />
        <h1 className="text-4xl font-black italic text-white uppercase tracking-tighter mb-4">Verification_Failed</h1>
        <p className="text-gray-400 mb-10 italic">The transaction could not be verified by the grid controller.</p>
        <Button onClick={() => navigate('/trainer-list')} className="w-full h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-white font-black uppercase tracking-widest">
          Return to Registry
        </Button>
      </motion.div>
    </div>
  );

  // SUCCESS STATE
  return (
    <div className="h-screen bg-black flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="group relative glass-dark p-12 rounded-[3rem] border border-primary/20 max-w-lg w-full text-center overflow-hidden"
      >
        {/* Decorative Background Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/10 blur-[100px] rounded-full" />
        
        <CheckCircle2 className="h-20 w-20 text-primary mx-auto mb-8" />
        <h1 className="text-5xl font-black italic text-white uppercase tracking-tighter mb-4">Link_Established</h1>
        <p className="text-gray-400 mb-10 italic leading-relaxed">
          Your tactical training protocol is now <span className="text-primary font-bold uppercase tracking-widest text-xs ml-1">Active</span>. 
          The secure communication channel has been initialized.
        </p>
        
        <div className="flex flex-col gap-4">
          <Button 
            onClick={() => navigate('/chat/history')} // Redirects to ChatPage where logic finds the room
            className="h-16 rounded-2xl bg-gradient-to-br from-[#1a4731] to-[#062c1b] border border-primary/30 text-white font-black uppercase tracking-widest shadow-[0_0_30px_rgba(45,122,82,0.2)] hover:shadow-primary/40 transition-all active:scale-95"
          >
            Open Tactical Chat <MessageSquare className="ml-3 h-5 w-5" />
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="text-white/30 hover:text-white uppercase text-[10px] tracking-[0.4em] mt-2 transition-colors"
          >
            <Home className="mr-2 h-3 w-3" /> Grid_Dashboard
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;