import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { 
  Dumbbell, ArrowRight, MessageSquare, Utensils, 
  Calculator, Zap, Star, ChevronRight, PlayCircle,
  Target, Sparkles, Smartphone, Award, ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../lib/auth';

const Index = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 text-foreground">
      {/* PERSISTENT NAV */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-background/80 border-b border-border/40">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Dumbbell className="h-6 w-6 text-primary" />
          </div>
          <span className="text-2xl font-bold font-heading tracking-tighter text-foreground uppercase">
            Gym<span className="text-primary font-light">Flow</span>
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-[15px] font-bold text-muted-foreground uppercase tracking-[0.3em]">
          <a href="#intelligence" className="hover:text-primary transition-colors ">Intelligence</a>
          <a href="#nutrition" className="hover:text-primary transition-colors">The Vault</a>
          <a href="#coaching" className="hover:text-primary transition-colors">Coaching</a>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button className="rounded-full px-6 gradient-primary shadow-lg shadow-primary/20">
                Member Portal
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">Sign In</Link>
              <Link to="/register">
                <Button className="rounded-full px-8 gradient-primary shadow-xl text-xs uppercase tracking-widest font-bold">
                  Join The Elite
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
            className="w-full h-full object-cover opacity-20 grayscale"
            alt="Elite Gym Environment"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1 }} 
          className="relative z-10 text-center px-6"
        >
          <span className="text-primary text-xs font-bold tracking-[0.5em] uppercase mb-4 block">Engineered for Excellence</span>
          <h1 className="text-6xl md:text-[9rem] font-bold font-heading tracking-tighter leading-none mb-6">
            ELITE <br /> <span className="text-primary italic font-serif font-light">ATHLETE.</span>
          </h1>
          <p className="max-w-xl mx-auto text-muted-foreground text-lg font-light tracking-wide leading-relaxed">
            Personalized nutrition, 1-on-1 expert coaching, and data-driven 
            performance tracking. Your evolution is no longer a guess—it's a science.
          </p>
          <div className="mt-10">
            <Link to="/register">
              <Button size="lg" className="h-16 px-12 rounded-full text-xs uppercase tracking-[0.2em] gradient-primary group shadow-2xl shadow-primary/20">
                Begin Transformation <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* SNEAK PEEK 01: METABOLIC PRECISION (CALCULATOR) */}
      <section id="intelligence" className="py-32 px-8 bg-secondary/10">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
          <div className="relative group">
            <div className="absolute -inset-4 bg-primary/20 rounded-[3rem] blur-3xl opacity-20 group-hover:opacity-40 transition-opacity" />
            
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 aspect-[4/5]">
              <img 
                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200&auto=format&fit=crop" 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                alt="Performance Tracking"
              />
              
              {/* Floating UI Overlay */}
              <motion.div 
                initial={{ x: 20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                className="absolute top-10 right-6 glass p-5 rounded-2xl border-primary/20 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Live Metrics</span>
                </div>
                <div className="text-2xl font-bold font-heading">2,450 <span className="text-xs font-light text-muted-foreground uppercase tracking-tighter">kcal/day</span></div>
              </motion.div>

              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="absolute bottom-10 left-6 right-6 glass p-6 rounded-2xl border-primary/10"
              >
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-primary font-bold">185g</div>
                    <div className="text-[8px] uppercase tracking-widest text-muted-foreground">Protein</div>
                  </div>
                  <div className="border-x border-white/10">
                    <div className="text-white font-bold">210g</div>
                    <div className="text-[8px] uppercase tracking-widest text-muted-foreground">Carbs</div>
                  </div>
                  <div>
                    <div className="text-white font-bold">65g</div>
                    <div className="text-[8px] uppercase tracking-widest text-muted-foreground">Fats</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div>
            <Target className="h-12 w-12 text-primary mb-6" />
            <h2 className="text-4xl font-heading font-bold mb-6 italic leading-tight">Metabolic <br /> <span className="not-italic">Precision.</span></h2>
            <p className="text-muted-foreground text-lg font-light leading-relaxed mb-8">
              Bypass generic advice. Our Intelligence Suite calculates your TDEE and BMR with surgical accuracy, 
              providing the exact caloric roadmap required for your specific goal: Loss, Gain, or Peak Maintenance.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <ShieldCheck className="h-5 w-5 text-primary" /> Real-time Macro Adjustments
              </div>
              <div className="flex items-center gap-3 text-sm font-medium">
                <ShieldCheck className="h-5 w-5 text-primary" /> Goal-Based Calorie Logic
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SNEAK PEEK 02: THE NUTRITION VAULT */}
      <section id="nutrition" className="py-32 px-8">
        <div className="max-w-7xl mx-auto text-center mb-20">
          <span className="text-primary text-xs font-bold tracking-[0.3em] uppercase block mb-4">Fuel Your Potential</span>
          <h2 className="text-5xl font-heading font-bold mb-4">The Nutrition <span className="italic font-light">Vault</span></h2>
          <p className="text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
            Exclusive access to diet protocols designed for high-performance living. 
            Chef-inspired meals mapped directly to your calculated requirements.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop", title: "Shred Protocol", label: "Deficit Optimized" },
            { img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1000&auto=format&fit=crop", title: "Mass Command", label: "Hypertrophy Surplus" },
            { img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop", title: "Clean Vitality", label: "Peak Maintenance" }
          ].map((item, i) => (
            <motion.div key={i} whileHover={{ y: -10 }} className="group relative rounded-[2rem] overflow-hidden aspect-[4/5] cursor-pointer border border-white/5">
              <img src={item.img} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.5] group-hover:grayscale-0" alt={item.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-8 left-8">
                <span className="text-[10px] text-primary font-bold uppercase tracking-widest">{item.label}</span>
                <h3 className="text-white text-2xl font-bold font-heading mt-1">{item.title}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SNEAK PEEK 03: COACHING SANCTUARY (CHAT) */}
      <section id="coaching" className="py-32 px-8 bg-black text-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
          <div className="order-2 md:order-1 relative">
            {/* Visual Chat Mockup */}
            <div className="glass p-8 rounded-[2rem] border-white/10 bg-white/[0.03] space-y-6">
               <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-xs text-white">Coach</div>
                  <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none text-sm max-w-[80%] leading-relaxed font-light">
                    "I reviewed your practice videos. Adjust your foot placement 2 inches wider for better drive. I've updated your plan."
                  </div>
               </div>
               <div className="flex gap-4 justify-end">
                  <div className="bg-primary/20 border border-primary/20 p-4 rounded-2xl rounded-tr-none text-sm max-w-[80%] font-light">
                    "Understood. Feeling much more stable with that adjustment."
                  </div>
                  <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center font-bold text-xs">You</div>
               </div>
            </div>
          </div>
          
          <div className="order-1 md:order-2">
            <MessageSquare className="h-12 w-12 text-primary mb-6" />
            <h2 className="text-4xl font-heading font-bold mb-6 italic leading-tight uppercase">Bespoke <br /> <span className="not-italic text-white">Mentorship.</span></h2>
            <p className="text-gray-400 text-lg font-light leading-relaxed mb-8">
              True transformation requires a guide. Subscribe to a dedicated trainer to receive personalized practice audits and 24/7 chat support. 
              Upload your lifting videos directly for form correction and tactical adjustments.
            </p>
            <Link to="/register">
              <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-white transition-all px-8">
                Select Your Trainer
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 px-8 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div>
             <div className="flex items-center gap-3 mb-6">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="text-3xl font-bold font-heading tracking-tighter uppercase">GymFlow</span>
             </div>
             <p className="max-w-xs text-muted-foreground text-sm font-light leading-relaxed uppercase tracking-tighter">
                The definitive sanctuary for the 1%. <br /> 
                © 2026 GymFlow International.
             </p>
          </div>
          <div className="grid grid-cols-2 gap-20">
             <div className="flex flex-col gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <span className="text-primary mb-2">Capabilities</span>
                <a href="#intelligence" className="hover:text-primary transition-colors">Precision Engine</a>
                <a href="#nutrition" className="hover:text-primary transition-colors">Nutrient Vault</a>
                <a href="#coaching" className="hover:text-primary transition-colors">Private Chat</a>
             </div>
             <div className="flex flex-col gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <span className="text-primary mb-2">Company</span>
                <a href="#" className="hover:text-primary transition-colors">Privacy</a>
                <a href="#" className="hover:text-primary transition-colors">Terms</a>
                <a href="#" className="hover:text-primary transition-colors">Support</a>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;