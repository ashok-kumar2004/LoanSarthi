import { ShieldAlert, CheckCircle, AlertOctagon, FileSearch } from 'lucide-react';

const Compliance = () => {
  // Mock Data from NLP extraction
  const complianceData = {
    status: 'WARNING', // PASS, WARNING, REVIEW REQUIRED
    score: 85, // out of 100
    detectedIssues: [
      { id: 1, type: 'Missing Disclosure', clause: 'Processing fee structure not fully elaborated.', severity: 'Medium' },
      { id: 2, type: 'Unclear Wording', clause: 'Bank may adjust rates "from time to time".', severity: 'High' },
      { id: 3, type: 'Excessive Penalty', clause: 'Late payment fee of 3% per month.', severity: 'High' }
    ],
    passedChecks: [
      'Standard RBI Floating Rate Benchmark used.',
      'Prepayment conditions listed.',
      'Grievance redressal officer contact provided.'
    ]
  };

  const getStatusConfig = () => {
    switch (complianceData.status) {
      case 'PASS': return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: CheckCircle };
      case 'WARNING': return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: ShieldAlert };
      case 'REVIEW REQUIRED': return { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', icon: AlertOctagon };
      default: return { color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30', icon: FileSearch };
    }
  };

  const StatusConfig = getStatusConfig();
  const Icon = StatusConfig.icon;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">RBI Compliance Checker</h1>
          <p className="text-slate-400 mt-2">AI-powered audit against Reserve Bank of India lending guidelines.</p>
        </div>
      </div>

      <div className={`p-8 rounded-3xl border ${StatusConfig.border} ${StatusConfig.bg} backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6`}>
        <div className="flex items-center gap-6">
          <div className={`w-20 h-20 rounded-2xl bg-slate-900 flex items-center justify-center border ${StatusConfig.border} shadow-lg`}>
            <Icon className={`w-10 h-10 ${StatusConfig.color}`} />
          </div>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-1">Audit Status</h2>
            <div className={`text-4xl font-black ${StatusConfig.color}`}>{complianceData.status}</div>
          </div>
        </div>
        <div className="text-center md:text-right">
          <div className="text-5xl font-bold text-white">{complianceData.score}<span className="text-2xl text-slate-500">/100</span></div>
          <div className="text-sm text-slate-400 mt-1">Compliance Score</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Issues Box */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
          <h3 className="text-xl font-bold text-rose-400 flex items-center gap-2 mb-6">
            <AlertOctagon className="w-5 h-5" /> Requires Attention
          </h3>
          <div className="space-y-4">
            {complianceData.detectedIssues.map(issue => (
              <div key={issue.id} className="p-4 bg-slate-800/50 rounded-2xl border border-rose-500/20">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-semibold text-rose-300 bg-rose-500/10 px-2 py-1 rounded-md">{issue.type}</span>
                  <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-700 rounded-md">Severity: {issue.severity}</span>
                </div>
                <p className="text-slate-300 text-sm">"{issue.clause}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* Passed Checks Box */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
          <h3 className="text-xl font-bold text-emerald-400 flex items-center gap-2 mb-6">
            <CheckCircle className="w-5 h-5" /> Passed Checks
          </h3>
          <div className="space-y-4">
            {complianceData.passedChecks.map((check, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-slate-300 text-sm">{check}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compliance;
