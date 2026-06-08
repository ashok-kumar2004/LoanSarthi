import { SignIn } from '@clerk/clerk-react';
import { Hexagon } from 'lucide-react';

const Login = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0F19] relative overflow-hidden font-sans">
      {/* Animated Abstract Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/30 mix-blend-screen filter blur-[100px] animate-blob" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-purple-600/30 mix-blend-screen filter blur-[100px] animate-blob" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 rounded-full bg-blue-600/30 mix-blend-screen filter blur-[100px] animate-blob" style={{ animationDelay: '4s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 mask-image:linear-gradient(to_bottom,transparent,black,transparent)]" />
      </div>

      <div className="z-10 flex flex-col items-center">
        <div className="flex flex-col items-center mb-8 animate-float">
          <div className="relative mb-6">
             <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-50 rounded-full" />
             <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center relative shadow-xl border border-white/20">
               <Hexagon className="w-10 h-10 text-white" />
             </div>
          </div>
          <h2 className="text-4xl font-bold text-white tracking-tight">LoanSarthi AI</h2>
          <p className="text-indigo-200/60 mt-3 text-sm tracking-wide">Secure Enterprise Authentication</p>
        </div>
        
        {/* Clerk Component with custom dark theme appearance */}
        <SignIn 
          appearance={{
            elements: {
              card: "bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] rounded-3xl",
              headerTitle: "text-white font-sans",
              headerSubtitle: "text-slate-400 font-sans",
              socialButtonsBlockButton: "bg-slate-800/50 border-slate-700 text-white hover:bg-slate-700",
              socialButtonsBlockButtonText: "text-white font-medium font-sans",
              dividerLine: "bg-slate-700",
              dividerText: "text-slate-400 font-sans",
              formFieldLabel: "text-slate-300 font-sans",
              formFieldInput: "bg-slate-800/50 border-slate-600 text-white rounded-xl focus:ring-indigo-500",
              formButtonPrimary: "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-sans",
              footerActionText: "text-slate-400 font-sans",
              footerActionLink: "text-indigo-400 hover:text-indigo-300 font-sans",
            }
          }}
        />
      </div>
    </div>
  );
};

export default Login;
