import FileUpload from '../components/FileUpload';
import { TrendingUp, Users, FileCheck, ChevronRight } from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2 flex items-center space-x-3">
            <span>Welcome to Dashboard</span>
            <span className="text-sm font-medium px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">Pro</span>
          </h1>
          <p className="text-slate-400 text-lg">Upload and analyze your loan documents with AI precision.</p>
        </div>
        <button className="hidden md:flex items-center space-x-2 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
          <span>View Reports</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-1 rounded-[2rem]">
            <div className="bg-slate-900/50 rounded-[1.8rem] p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white tracking-tight">New Analysis</h2>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>
              <FileUpload />
            </div>
          </div>

          <div className="glass-panel p-8 rounded-[2rem]">
            <h2 className="text-2xl font-bold text-white tracking-tight mb-8">Recent Activity</h2>
            <div className="text-center py-16 px-4 border border-dashed border-slate-700 rounded-3xl bg-slate-800/20">
              <div className="w-16 h-16 mx-auto bg-slate-800 rounded-2xl flex items-center justify-center mb-4 border border-slate-700 shadow-inner">
                <FileCheck className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-lg font-semibold text-slate-300 mb-1">No recent analyses yet</p>
              <p className="text-slate-500 text-sm">Upload a document above to generate your first AI report.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Stat Card 1 */}
          <div className="relative group rounded-[2rem] p-[1px] bg-gradient-to-br from-indigo-500/50 to-purple-500/50 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-600 opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
            <div className="relative bg-[#0F1423] p-8 rounded-[2rem] h-full">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
                  <FileCheck className="w-6 h-6 text-indigo-400" />
                </div>
                <span className="flex items-center text-emerald-400 text-sm font-bold bg-emerald-400/10 px-2 py-1 rounded-lg">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12%
                </span>
              </div>
              <p className="text-slate-400 text-sm font-medium mb-1 tracking-wide uppercase">Documents Processed</p>
              <h3 className="text-4xl font-extrabold text-white">0<span className="text-slate-500 text-2xl font-normal">.00</span></h3>
            </div>
          </div>

          {/* Stat Card 2 */}
          <div className="glass-panel p-8 rounded-[2rem] group hover:border-indigo-500/30 transition-colors duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-500/30">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1 tracking-wide uppercase">AI Accuracy</p>
            <div className="flex items-end space-x-2">
              <h3 className="text-4xl font-extrabold text-white text-gradient">99.9%</h3>
            </div>
            <div className="mt-4 h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 w-[99.9%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
