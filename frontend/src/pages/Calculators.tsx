import { useState } from 'react';
import { Calculator, ArrowRight, Loader2, IndianRupee, PieChart, Info } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { cn } from '../lib/utils';

type CalcMode = 'basic' | 'foreclosure' | 'partpayment' | 'extraemi' | 'whatif';

export default function Calculators() {
  const { getToken } = useAuth();
  const [activeMode, setActiveMode] = useState<CalcMode>('basic');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Common Form States
  const [principal, setPrincipal] = useState<number | string>(5000000); // 50 Lakhs
  const [rate, setRate] = useState<number | string>(8.5);
  const [tenureYears, setTenureYears] = useState<number | string>(20);

  // Advanced Form States
  const [monthsPaid, setMonthsPaid] = useState<number | string>(24);
  const [penaltyPercentage, setPenaltyPercentage] = useState<number | string>(2);
  const [partPaymentAmount, setPartPaymentAmount] = useState<number | string>(500000);
  const [extraEmiPerYear, setExtraEmiPerYear] = useState<number | string>(1);
  const [newRate, setNewRate] = useState<number | string>(7.5);

  const API_URL = (import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.length > 0 && import.meta.env.VITE_API_URL !== "undefined") 
    ? import.meta.env.VITE_API_URL 
    : 'http://localhost:5000';

  const calculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    try {
      const token = await getToken();
      let endpoint = '/api/emi/basic';
      let body: any = { amount: principal, rate, tenureMonths: Number(tenureYears) * 12 };

      if (activeMode === 'foreclosure') {
        endpoint = '/api/emi/closure';
        body = { ...body, closeAfterMonths: monthsPaid, penaltyRate: penaltyPercentage };
      } else if (activeMode === 'partpayment') {
        endpoint = '/api/emi/prepayment';
        body = { ...body, prepayAfterMonths: monthsPaid, prepayAmount: partPaymentAmount };
      } else if (activeMode === 'extraemi') {
        endpoint = '/api/emi/extra-emi';
        body = { ...body, extraEmiAmount: extraEmiPerYear };
      } else if (activeMode === 'whatif') {
        endpoint = '/api/emi/what-if';
        body = { 
          base: { amount: principal, rate, tenureMonths: Number(tenureYears) * 12 },
          simulated: { rate: newRate, tenureMonths: Number(tenureYears) * 12 }
        };
      }

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        setResult(data.data);
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  const formatCurrency = (val: number) => `₹${Math.round(val).toLocaleString('en-IN')}`;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Calculator className="w-8 h-8 text-primary" />
          Financial Tools & Simulators
        </h1>
        <p className="text-muted-foreground mt-2">Plan your finances with our advanced EMI algorithms.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 bg-card border border-border rounded-2xl p-6 shadow-sm h-fit">
          {/* Custom Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {[
              { id: 'basic', label: 'Standard EMI' },
              { id: 'foreclosure', label: 'Foreclosure' },
              { id: 'partpayment', label: 'Part-Payment' },
              { id: 'extraemi', label: 'Extra EMI' },
              { id: 'whatif', label: 'Rate Simulator' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveMode(tab.id as CalcMode); setResult(null); }}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                  activeMode === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={calculate} className="space-y-5">
            {/* Common Inputs */}
            <div>
              <label htmlFor="principal" className="block text-sm font-medium text-foreground mb-1">Loan Amount (Principal)</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  id="principal" type="number" value={principal} onChange={e => setPrincipal(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-background border border-border text-foreground rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/50" required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="rate" className="block text-sm font-medium text-foreground mb-1">Interest Rate (%)</label>
                <input 
                  id="rate" type="number" step="0.1" value={rate} onChange={e => setRate(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/50" required
                />
              </div>
              <div>
                <label htmlFor="tenure" className="block text-sm font-medium text-foreground mb-1">Tenure (Years)</label>
                <input 
                  id="tenure" type="number" value={tenureYears} onChange={e => setTenureYears(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/50" required
                />
              </div>
            </div>

            {/* Advanced Inputs based on Mode */}
            {activeMode === 'foreclosure' && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <label htmlFor="monthsPaid" className="block text-sm font-medium text-foreground mb-1">Months Paid</label>
                  <input id="monthsPaid" type="number" value={monthsPaid} onChange={e => setMonthsPaid(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
                </div>
                <div>
                  <label htmlFor="penalty" className="block text-sm font-medium text-foreground mb-1">Penalty Rate (%)</label>
                  <input id="penalty" type="number" step="0.1" value={penaltyPercentage} onChange={e => setPenaltyPercentage(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
                </div>
              </div>
            )}

            {activeMode === 'partpayment' && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <label htmlFor="monthsPaidPP" className="block text-sm font-medium text-foreground mb-1">Months Paid</label>
                  <input id="monthsPaidPP" type="number" value={monthsPaid} onChange={e => setMonthsPaid(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
                </div>
                <div>
                  <label htmlFor="lumpSum" className="block text-sm font-medium text-foreground mb-1">Lump Sum Amount</label>
                  <input id="lumpSum" type="number" value={partPaymentAmount} onChange={e => setPartPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
                </div>
              </div>
            )}

            {activeMode === 'extraemi' && (
              <div className="pt-4 border-t border-border">
                <label htmlFor="extraEmi" className="block text-sm font-medium text-foreground mb-1">Extra EMIs per Year</label>
                <input id="extraEmi" type="number" value={extraEmiPerYear} onChange={e => setExtraEmiPerYear(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1"><Info className="w-3 h-3"/> Paying 1 extra EMI a year drastically cuts interest.</p>
              </div>
            )}

            {activeMode === 'whatif' && (
              <div className="pt-4 border-t border-border">
                <label htmlFor="newRate" className="block text-sm font-medium text-foreground mb-1">Simulated New Rate (%)</label>
                <input id="newRate" type="number" step="0.1" value={newRate} onChange={e => setNewRate(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-2.5" required />
              </div>
            )}

            <button 
              type="submit" disabled={isLoading}
              className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-4 rounded-xl transition-all flex justify-center items-center gap-2"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Calculate Strategy'}
            </button>
          </form>
        </div>

        {/* Right Column: Dynamic Results */}
        <div className="lg:col-span-7">
          {!result && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-secondary/20 border border-dashed border-border rounded-2xl p-12 text-center min-h-[400px]">
              <PieChart className="w-16 h-16 mb-4 text-border" />
              <h3 className="text-lg font-semibold text-foreground">Run a Simulation</h3>
              <p className="max-w-sm mt-2 text-sm">Enter your loan details on the left and select an optimization strategy to visualize your savings.</p>
            </div>
          )}

          {isLoading && (
            <div className="h-full flex items-center justify-center bg-secondary/20 border border-border rounded-2xl min-h-[400px]">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          )}

          {result && !isLoading && (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm animate-in fade-in zoom-in-95 duration-500 h-fit">
              
              {/* Basic Dashboard (Always shown for standard calculations or baseline context) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-secondary/50 rounded-xl p-4">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Monthly EMI</span>
                  <div className="text-2xl font-bold text-primary mt-1">{formatCurrency(result.emi || result.originalEmi || (result.baseScenario && result.baseScenario.emi) || 0)}</div>
                </div>
                <div className="bg-secondary/50 rounded-xl p-4">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Interest</span>
                  <div className="text-2xl font-bold text-rose-500 mt-1">{formatCurrency(result.totalInterest || result.originalInterest || (result.baseScenario && result.baseScenario.totalInterest) || 0)}</div>
                </div>
                <div className="bg-secondary/50 rounded-xl p-4">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Payment</span>
                  <div className="text-2xl font-bold text-foreground mt-1">{formatCurrency(result.totalRepayment || result.originalTotalRepayment || result.originalTotalCost || (result.baseScenario && result.baseScenario.totalRepayment) || 0)}</div>
                </div>
              </div>

              {/* Advanced Strategy Outputs */}
              {(activeMode === 'partpayment' || activeMode === 'extraemi' || activeMode === 'foreclosure' || activeMode === 'whatif') && (
                <div className="mt-8 border-t border-border pt-8 space-y-6">
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    Strategy Impact
                    <ArrowRight className="w-5 h-5 text-emerald-500" />
                  </h3>
                  
                  {activeMode === 'partpayment' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-5">
                        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">Total Interest Saved</span>
                        <div className="text-3xl font-black text-emerald-600 dark:text-emerald-500">{formatCurrency(result.interestSavings)}</div>
                      </div>
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-5">
                        <span className="text-sm font-semibold text-blue-700 dark:text-blue-400 block mb-1">Tenure Reduced By</span>
                        <div className="text-3xl font-black text-blue-600 dark:text-blue-500">{result.tenureReduction} Months</div>
                      </div>
                    </div>
                  )}

                  {activeMode === 'extraemi' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-5">
                        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">Total Interest Saved</span>
                        <div className="text-3xl font-black text-emerald-600 dark:text-emerald-500">{formatCurrency(result.interestSavings)}</div>
                      </div>
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-5">
                        <span className="text-sm font-semibold text-blue-700 dark:text-blue-400 block mb-1">New Loan Duration</span>
                        <div className="text-3xl font-black text-blue-600 dark:text-blue-500">{Math.round((result.newTenure || 0) / 12 * 10)/10} Years</div>
                      </div>
                    </div>
                  )}

                  {activeMode === 'foreclosure' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-secondary rounded-xl p-4">
                        <span className="text-xs font-medium text-muted-foreground block mb-1">Remaining Principal</span>
                        <div className="text-lg font-bold text-foreground">{formatCurrency(result.outstandingPrincipal)}</div>
                      </div>
                      <div className="bg-rose-500/10 rounded-xl p-4">
                        <span className="text-xs font-medium text-rose-600 dark:text-rose-400 block mb-1">Foreclosure Penalty</span>
                        <div className="text-lg font-bold text-rose-600 dark:text-rose-500">{formatCurrency(result.foreclosurePenalty)}</div>
                      </div>
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 shadow-sm">
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 block mb-1">Net Interest Saved</span>
                        <div className="text-xl font-black text-emerald-600 dark:text-emerald-500">{formatCurrency(result.netSavings)}</div>
                      </div>
                    </div>
                  )}

                  {activeMode === 'whatif' && result.simulatedScenario && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-secondary rounded-xl p-5">
                        <span className="text-sm font-semibold text-muted-foreground block mb-1">New Monthly EMI</span>
                        <div className="text-3xl font-black text-foreground">{formatCurrency(result.simulatedScenario.emi)}</div>
                        <div className={cn("text-sm font-medium mt-2", result.differences.emiDiff < 0 ? "text-emerald-500" : "text-rose-500")}>
                          {result.differences.emiDiff < 0 ? "Saves" : "Costs"} {formatCurrency(Math.abs(result.differences.emiDiff))} / month
                        </div>
                      </div>
                      <div className="bg-secondary rounded-xl p-5">
                        <span className="text-sm font-semibold text-muted-foreground block mb-1">New Total Interest</span>
                        <div className="text-3xl font-black text-foreground">{formatCurrency(result.simulatedScenario.totalInterest)}</div>
                        <div className={cn("text-sm font-medium mt-2", result.differences.interestDiff < 0 ? "text-emerald-500" : "text-rose-500")}>
                          {result.differences.interestDiff < 0 ? "Saves" : "Costs"} {formatCurrency(Math.abs(result.differences.interestDiff))} overall
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
