import { AlertTriangle, ShieldCheck, AlertCircle } from 'lucide-react';

interface Reason {
  factor: string;
  points: number;
  description: string;
}

interface RiskReportProps {
  score: number; // 0-10
  category: 'Low Risk' | 'Medium Risk' | 'High Risk';
  reasons: Reason[];
}

const RiskReport: React.FC<RiskReportProps> = ({ score, category, reasons }) => {
  
  const getCategoryStyles = () => {
    switch (category) {
      case 'Low Risk': return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', Icon: ShieldCheck, bar: 'bg-emerald-500' };
      case 'Medium Risk': return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', Icon: AlertTriangle, bar: 'bg-amber-500' };
      case 'High Risk': return { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', Icon: AlertCircle, bar: 'bg-rose-500' };
      default: return { color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30', Icon: ShieldCheck, bar: 'bg-slate-500' };
    }
  };

  const styles = getCategoryStyles();
  const Icon = styles.Icon;

  return (
    <div className={`p-6 rounded-3xl border ${styles.border} ${styles.bg} backdrop-blur-xl relative overflow-hidden`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Icon className={`w-6 h-6 ${styles.color}`} />
          Risk Assessment
        </h3>
        <div className="text-right">
          <div className={`text-3xl font-black ${styles.color}`}>{score}<span className="text-lg text-slate-500">/10</span></div>
          <div className={`text-sm font-semibold uppercase tracking-wider ${styles.color}`}>{category}</div>
        </div>
      </div>

      {/* Score Bar */}
      <div className="w-full h-3 bg-slate-800 rounded-full mb-6 overflow-hidden">
        <div className={`h-full ${styles.bar} transition-all duration-1000`} style={{ width: `${(score / 10) * 100}%` }} />
      </div>

      {/* Reasons List */}
      {reasons.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-2">Penalty Factors</h4>
          {reasons.map((reason, idx) => (
            <div key={idx} className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-xl border border-white/5">
              <div className="mt-0.5 w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
                <span className="text-rose-400 text-xs font-bold">+{reason.points}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{reason.factor}</p>
                <p className="text-xs text-slate-400">{reason.description}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 text-center">
          <p className="text-sm text-slate-300">No major penalty factors detected. This is a very clean document.</p>
        </div>
      )}
    </div>
  );
};

export default RiskReport;
