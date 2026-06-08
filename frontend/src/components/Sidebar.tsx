import { FileText, Home, Settings, LogOut, Hexagon, MessageSquare, ShieldCheck, ArrowRightLeft } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  return (
    <div className="w-64 h-[calc(100vh-2rem)] my-4 ml-4 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col shadow-2xl relative overflow-hidden shrink-0 z-20">
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
      
      <div className="p-8 pb-4 flex items-center space-x-3">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-md opacity-50 rounded-xl" />
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center relative shadow-lg">
            <Hexagon className="w-6 h-6 text-white" />
          </div>
        </div>
        <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
          LoanSarthi
        </span>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        <NavLink to="/" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <Home className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-medium tracking-wide">Dashboard</span>
        </NavLink>
        <NavLink to="/documents" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <FileText className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-medium tracking-wide">Documents</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <MessageSquare className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-medium tracking-wide">AI Assistant</span>
        </NavLink>
        <NavLink to="/compliance" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <ShieldCheck className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-medium tracking-wide">Compliance</span>
        </NavLink>
        <NavLink to="/compare" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <ArrowRightLeft className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="font-medium tracking-wide">Compare</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `group flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow-[inset_0px_0px_20px_rgba(99,102,241,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}`}>
          <Settings className="w-5 h-5 transition-transform duration-300 group-hover:rotate-90" />
          <span className="font-medium tracking-wide">Settings</span>
        </NavLink>
      </nav>

      <div className="p-6 relative z-10 mt-auto">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />
        <button className="group flex items-center space-x-4 px-4 py-3.5 w-full text-slate-400 hover:bg-red-500/10 hover:text-red-400 rounded-2xl transition-all duration-300 border border-transparent hover:border-red-500/20">
          <LogOut className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="font-medium tracking-wide">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
