import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../lib/api';
import { Button } from '../components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const EmailConfirmation = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = params.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Invalid confirmation link.');
      return;
    }
    authApi.confirmEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email confirmed successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Confirmation failed.');
      });
  }, [params]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md text-center">
        <div className="glass rounded-2xl p-8">
          {status === 'loading' && (
            <>
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Confirming your email...</p>
            </>
          )}
          {status === 'success' && (
            <>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/20">
                <CheckCircle className="h-7 w-7 text-success" />
              </div>
              <h2 className="text-2xl font-bold font-heading text-foreground">Email Confirmed!</h2>
              <p className="mt-3 text-muted-foreground">{message}</p>
              <Link to="/login"><Button className="mt-6 gradient-primary text-primary-foreground">Go to Login</Button></Link>
            </>
          )}
          {status === 'error' && (
            <>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/20">
                <XCircle className="h-7 w-7 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold font-heading text-foreground">Confirmation Failed</h2>
              <p className="mt-3 text-muted-foreground">{message}</p>
              <Link to="/register"><Button className="mt-6" variant="outline">Try Again</Button></Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default EmailConfirmation;
