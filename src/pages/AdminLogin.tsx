import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Lock, Mail, ArrowRight, Shield, BarChart3, Users, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import adminBg from '@/assets/admin-login-bg.jpg';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Force dark mode for admin login
    document.documentElement.classList.add('dark');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: BarChart3, text: 'Advanced Analytics' },
    { icon: Users, text: 'User Management' },
    { icon: TrendingUp, text: 'Real-time Monitoring' },
    { icon: Shield, text: 'Enterprise Security' },
  ];

  return (
    <div className="min-h-screen w-full flex bg-background overflow-hidden">
      {/* Left Side - Hero Section with Background */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden"
      >
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${adminBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/80 to-primary/20 backdrop-blur-sm" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          {/* Logo & Brand */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex items-center gap-4"
          >
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-accent to-neon-purple flex items-center justify-center shadow-2xl shadow-primary/50 animate-glow-pulse">
              <div className="w-7 h-7 rounded-xl bg-background/95 backdrop-blur" />
              <div className="absolute inset-0 rounded-2xl bg-primary/40 blur-xl -z-10 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
                PredictPlus
              </h1>
              <p className="text-sm text-muted-foreground font-semibold tracking-wide">ADMIN CONTROL CENTER</p>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-block px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
                <span className="text-sm font-semibold text-primary">Enterprise Admin Portal</span>
              </div>
              
              <h2 className="text-5xl xl:text-6xl font-bold leading-tight">
                <span className="bg-gradient-to-br from-foreground via-foreground to-foreground/60 bg-clip-text text-transparent">
                  Manage Your
                  <br />
                  Platform with
                  <br />
                  Confidence
                </span>
              </h2>

              <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                Access powerful tools and insights to monitor, manage, and optimize your prediction markets platform.
              </p>
            </motion.div>

            {/* Features Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="grid grid-cols-2 gap-4 max-w-md"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.1, duration: 0.4 }}
                  className="flex items-center gap-3 p-4 rounded-xl bg-card/40 backdrop-blur-xl border border-border/30 hover:border-primary/40 transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center ring-1 ring-primary/20 group-hover:ring-primary/40 group-hover:shadow-lg group-hover:shadow-primary/20 transition-all duration-300">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm font-semibold text-foreground/90">{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="text-sm text-muted-foreground"
          >
            © 2024 PredictPlus. All rights reserved.
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12 relative">
        {/* Vibrant Ambient Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -right-1/4 w-96 h-96 bg-neon-cyan/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 -left-1/4 w-96 h-96 bg-neon-purple/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-neon-pink/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-accent to-neon-purple flex items-center justify-center shadow-xl shadow-primary/40 animate-glow-pulse">
              <div className="w-6 h-6 rounded-lg bg-background/95 backdrop-blur" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent">PredictPlus</h1>
              <p className="text-xs text-muted-foreground font-semibold">ADMIN PANEL</p>
            </div>
          </div>

          {/* Login Card */}
          <div className="relative rounded-3xl border border-border/30 bg-card/80 backdrop-blur-xl shadow-2xl shadow-primary/10 overflow-hidden">
            {/* Vibrant Card Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-accent/5 to-neon-purple/8 opacity-70" />
            
            {/* Animated border gradient */}
            <div className="absolute inset-0 rounded-3xl opacity-0 hover:opacity-100 transition-opacity duration-700"
                 style={{
                   background: 'linear-gradient(135deg, transparent, hsl(var(--primary)), hsl(var(--accent)), transparent)',
                   backgroundSize: '200% 200%',
                   animation: 'rainbow-shift 8s ease infinite',
                   filter: 'blur(30px)',
                   transform: 'translateZ(0)'
                 }} 
            />
            
            {/* Card Content */}
            <div className="relative z-10 p-8 lg:p-10">
              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/25 via-accent/20 to-neon-purple/15 flex items-center justify-center mb-6 ring-1 ring-primary/40 shadow-glow-cyan"
                >
                  <Lock className="w-8 h-8 text-primary animate-pulse" />
                </motion.div>
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
                  Welcome Back
                </h2>
                <p className="text-muted-foreground">
                  Sign in to access your admin dashboard
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold">
                    Email Address
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@predictplus.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-12 h-12 rounded-xl bg-background/50 border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold">
                    Password
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pl-12 h-12 rounded-xl bg-background/50 border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold rounded-xl shadow-xl shadow-primary/40 hover:shadow-2xl hover:shadow-primary/60 transition-all duration-300 group bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] hover:bg-[length:100%_auto] animate-rainbow-shift"
                  disabled={isLoading}
                >
                  <span>{isLoading ? 'Signing in...' : 'Sign In to Dashboard'}</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>

              {/* Security Notice */}
              <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground bg-muted/20 rounded-xl p-4 border border-border/30">
                <Shield className="w-4 h-4 text-primary shrink-0" />
                <p>
                  This is a secure admin portal. All activities are monitored and logged.
                </p>
              </div>
            </div>
          </div>

          {/* Help Text */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            Need help? Contact your system administrator
          </p>
        </motion.div>
      </div>
    </div>
  );
}
