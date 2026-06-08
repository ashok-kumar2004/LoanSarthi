import React, { useState } from 'react';
import { ArrowRightLeft, Check, ShieldAlert, ShieldCheck } from 'lucide-react';

const Compare = () => {
  // Mock Data for Comparison
  const [loanA] = useState({
    name: "HDFC Home Loan",
    amount: "₹50,00,000",
    tenure: "20 Years",
    interestRate: "8.50% (Floating)",
    processingFee: "0.50% (₹25,000)",
    emi: "₹43,391",
    totalInterest: "₹54,13,879",
    riskScore: 4.5,
    riskLevel: 'Medium',
    prepayment: "Nil after 1 year",
  });

  const [loanB] = useState({
    name: "SBI MaxGain",
    amount: "₹50,00,000",
    tenure: "20 Years",
    interestRate: "8.70% (Fixed for 3 yrs)",
    processingFee: "Nil (Waiver Offer)",
    emi: "₹44,026",
    totalInterest: "₹55,66,194",
    riskScore: 2.5,
    riskLevel: 'Low',
    prepayment: "Allowed anytime",
  });

  const Row = ({ label, valA, valB, isBetterA }: { label: string, valA: React.ReactNode, valB: React.ReactNode, isBetterA?: boolean }) => (
    <div className="grid grid-cols-3 border-b border-slate-700/50 py-4 hover:bg-slate-800/30 transition-colors">
      <div className="text-slate-400 font-medium flex items-center pl-4">{label}</div>
      <div className={`font-semibold pl-4 flex items-center gap-2 ${isBetterA === true ? 'text-emerald-400' : 'text-slate-200'}`}>
        {isBetterA === true && <Check className="w-4 h-4" />}
        {valA}
      </div>
      <div className={`font-semibold pl-4 flex items-center gap-2 ${isBetterA === false ? 'text-emerald-400' : 'text-slate-200'}`}>
        {isBetterA === false && <Check className="w-4 h-4" />}
        {valB}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Loan Comparison Engine</h1>
          <p className="text-slate-400 mt-2">Compare terms side-by-side to find the best deal.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-medium transition flex items-center gap-2 self-start">
          <ArrowRightLeft className="w-4 h-4" /> Change Documents
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Headers */}
        <div className="grid grid-cols-3 bg-slate-800 border-b border-white/10 p-6">
          <div className="text-slate-500 font-semibold uppercase tracking-widest text-sm self-end">Metrics</div>
          <div>
            <div className="text-xs text-indigo-400 font-bold tracking-wider mb-1">OFFER A</div>
            <div className="text-xl font-bold text-white">{loanA.name}</div>
          </div>
          <div>
            <div className="text-xs text-purple-400 font-bold tracking-wider mb-1">OFFER B</div>
            <div className="text-xl font-bold text-white">{loanB.name}</div>
          </div>
        </div>

        {/* Data Rows */}
        <div className="flex flex-col">
          <Row label="Loan Amount" valA={loanA.amount} valB={loanB.amount} />
          <Row label="Tenure" valA={loanA.tenure} valB={loanB.tenure} />
          <Row label="Interest Rate" valA={loanA.interestRate} valB={loanB.interestRate} isBetterA={true} />
          <Row label="Monthly EMI" valA={loanA.emi} valB={loanB.emi} isBetterA={true} />
          <Row label="Total Interest Paid" valA={loanA.totalInterest} valB={loanB.totalInterest} isBetterA={true} />
          <Row label="Processing Fee" valA={loanA.processingFee} valB={loanB.processingFee} isBetterA={false} />
          <Row label="Prepayment Policy" valA={loanA.prepayment} valB={loanB.prepayment} isBetterA={false} />
          
          <Row 
            label="AI Risk Score" 
            valA={<span className="flex items-center gap-1 text-amber-400"><ShieldAlert className="w-4 h-4"/> {loanA.riskScore} ({loanA.riskLevel})</span>} 
            valB={<span className="flex items-center gap-1 text-emerald-400"><ShieldCheck className="w-4 h-4"/> {loanB.riskScore} ({loanB.riskLevel})</span>} 
            isBetterA={false} 
          />
        </div>

        {/* Recommendation */}
        <div className="p-8 bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border-t border-white/10">
          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-3">AI Recommendation</h4>
          <p className="text-slate-200 leading-relaxed">
            While <strong className="text-indigo-400">Offer A ({loanA.name})</strong> has a mathematically lower EMI and saves you ~₹1.5 Lakhs in interest over 20 years, it carries a higher risk due to floating rates and strict prepayment lock-ins. <strong className="text-purple-400">Offer B ({loanB.name})</strong> is safer and offers zero processing fees, making it better if you plan to close the loan early.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Compare;
