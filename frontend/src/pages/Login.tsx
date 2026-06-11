import { SignIn } from '@clerk/clerk-react';
import { Hexagon, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { dark } from '@clerk/themes';

const Login = () => {
  const isDarkMode = document.documentElement.classList.contains("dark");

  return (
    <div className="min-h-screen flex bg-background text-foreground relative overflow-hidden font-sans">
      {/* Left Panel: Branding & Features (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-card relative items-center justify-center border-r border-border p-12">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 filter blur-[100px] animate-float" />
          <div className="absolute top-3/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 filter blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
        </div>

        <div className="z-10 max-w-lg">
          <div className="flex items-center space-x-4 mb-12">
             <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
               <Hexagon className="w-8 h-8 text-white" />
             </div>
             <h1 className="text-4xl font-bold tracking-tight">LoanSarthi AI</h1>
          </div>
          
          <h2 className="text-3xl font-semibold mb-6 leading-tight">
            The next generation of <span className="text-primary">lending intelligence.</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-12">
            Empower your financial decisions with AI-driven insights, document analysis, and comprehensive loan comparisons.
          </p>

          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Smart Analytics</h3>
                <p className="text-muted-foreground">Advanced algorithms to predict the best loan outcomes for your profile.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Enterprise Security</h3>
                <p className="text-muted-foreground">Bank-grade encryption protecting your most sensitive financial data.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Instant Processing</h3>
                <p className="text-muted-foreground">Real-time document verification and automated compliance checks.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        {/* Mobile background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/10 filter blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-blue-500/10 filter blur-[80px]" />
        </div>

        <div className="z-10 w-full max-w-md flex flex-col items-center">
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg mb-4">
              <Hexagon className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">LoanSarthi AI</h2>
          </div>
          
          <SignIn 
            routing="path"
            path="/login"
            forceRedirectUrl="/"
            signUpForceRedirectUrl="/"
            fallbackRedirectUrl="/"
            appearance={{
              baseTheme: isDarkMode ? dark : undefined,
              elements: {
                card: "bg-card border-border shadow-2xl rounded-3xl",
                headerTitle: "text-foreground font-sans font-bold",
                headerSubtitle: "text-muted-foreground font-sans",
                socialButtonsBlockButton: "bg-background border-border text-foreground hover:bg-secondary shadow-sm transition-colors",
                socialButtonsBlockButtonText: "text-foreground font-medium font-sans",
                dividerLine: "bg-border",
                dividerText: "text-muted-foreground font-sans font-medium",
                formFieldLabel: "text-foreground font-sans font-medium",
                formFieldInput: "bg-background border-border text-foreground rounded-xl focus:ring-primary shadow-sm",
                formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-sans shadow-sm transition-colors",
                footerActionText: "text-muted-foreground font-sans",
                footerActionLink: "text-primary hover:text-primary/90 font-sans font-medium",
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Login;
