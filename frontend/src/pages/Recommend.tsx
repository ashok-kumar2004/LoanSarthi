import { useState, useEffect } from 'react';
import { Target, CheckCircle2, AlertCircle, FileCheck, Landmark, Calculator, Loader2 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { cn } from '../lib/utils';
import AlertModal from '../components/ui/AlertModal';

interface LoanProfile {
  type: string;
  requiredDocuments: string[];
  eligibilityCriteria: string[];
  interestRateRange: string;
  advantages: string[];
  risks: string[];
}

export default function Recommend() {
  const { getToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'profiles' | 'eligibility' | 'compare'>('profiles');
  const [profiles, setProfiles] = useState<Record<string, LoanProfile>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Eligibility State
  const [salary, setSalary] = useState<number>(50000);
  const [existingEmi, setExistingEmi] = useState<number>(5000);
  const [employmentType, setEmploymentType] = useState<'Salaried' | 'Self-Employed' | 'Business'>('Salaried');
  const [eligibilityResult, setEligibilityResult] = useState<any>(null);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success' | 'error' | 'info'}>({
    isOpen: false, title: '', message: '', type: 'info'
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setIsLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/recommendations/profiles`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setProfiles(data.data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const checkEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/recommendations/eligibility`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ salary, existingEmi, employmentType })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setEligibilityResult(data.data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <AlertModal 
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig(prev => ({...prev, isOpen: false}))}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Target className="w-8 h-8 text-primary" />
          Recommendation Engine
        </h1>
        <p className="text-muted-foreground mt-2">Discover loan profiles, check your eligibility, and compare offers.</p>
      </div>

      {/* Tabs */}
      <div className="flex p-1 space-x-1 bg-secondary/50 rounded-xl w-full max-w-md">
        <button
          onClick={() => setActiveTab('profiles')}
          className={cn("w-full py-2.5 text-sm font-medium rounded-lg transition-all", activeTab === 'profiles' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-secondary")}
        >
          Loan Profiles
        </button>
        <button
          onClick={() => setActiveTab('eligibility')}
          className={cn("w-full py-2.5 text-sm font-medium rounded-lg transition-all", activeTab === 'eligibility' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-secondary")}
        >
          Eligibility Checker
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm min-h-[500px]">
        {isLoading && Object.keys(profiles).length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {activeTab === 'profiles' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.values(profiles).map((profile) => (
                  <div key={profile.type} className="border border-border rounded-xl p-5 hover:border-primary/50 transition-colors bg-secondary/20">
                    <div className="flex items-center gap-3 mb-4">
                      <Landmark className="w-6 h-6 text-primary" />
                      <h3 className="text-lg font-bold text-foreground">{profile.type}</h3>
                    </div>
                    
                    <div className="space-y-4 text-sm">
                      <div>
                        <span className="font-semibold text-muted-foreground block mb-1">Interest Rate</span>
                        <span className="text-foreground font-medium bg-primary/10 text-primary px-2 py-1 rounded-md">{profile.interestRateRange}</span>
                      </div>
                      
                      <div>
                        <span className="font-semibold text-muted-foreground block mb-1 flex items-center gap-1"><FileCheck className="w-4 h-4"/> Eligibility</span>
                        <ul className="list-disc pl-5 text-foreground space-y-1">
                          {profile.eligibilityCriteria.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>

                      <div>
                        <span className="font-semibold text-muted-foreground block mb-1 flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-4 h-4"/> Advantages</span>
                        <ul className="list-disc pl-5 text-foreground space-y-1">
                          {profile.advantages.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>

                      <div>
                        <span className="font-semibold text-muted-foreground block mb-1 flex items-center gap-1 text-rose-500"><AlertCircle className="w-4 h-4"/> Risks</span>
                        <ul className="list-disc pl-5 text-foreground space-y-1">
                          {profile.risks.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'eligibility' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <form onSubmit={checkEligibility} className="space-y-6">
                  
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-indigo-900">Auto-fill with Bank Sync</h4>
                      <p className="text-xs text-indigo-600 mt-0.5">Securely fetch your salary and existing EMI using Account Aggregator.</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={async () => {
                        setIsLoading(true);
                        try {
                          const token = await getToken();
                          const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/services/bank-sync`, { headers: { Authorization: `Bearer ${token}` } });
                          const data = await res.json();
                          if(data.status === 'success') {
                            setSalary(data.data.averageMonthlySalary);
                            setExistingEmi(data.data.existingMonthlyEmi);
                            setAlertConfig({ isOpen: true, title: 'Bank Synced', message: `Successfully synced with ${data.data.bankName}. Your Credit Score is ${data.data.creditScore}.`, type: 'success' });
                          }
                        } catch(e) { 
                          setAlertConfig({ isOpen: true, title: 'Sync Failed', message: 'Failed to sync with Bank.', type: 'error' });
                          console.error(e); 
                        } finally {
                          setIsLoading(false);
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors whitespace-nowrap ml-4"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sync Bank"}
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Monthly Salary (₹)</label>
                    <input 
                      type="number" 
                      value={salary} 
                      onChange={e => setSalary(Number(e.target.value))}
                      className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Existing Monthly EMI (₹)</label>
                    <input 
                      type="number" 
                      value={existingEmi} 
                      onChange={e => setExistingEmi(Number(e.target.value))}
                      className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Employment Type</label>
                    <select 
                      value={employmentType} 
                      onChange={e => setEmploymentType(e.target.value as any)}
                      className="w-full bg-background border border-border text-foreground rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="Salaried">Salaried</option>
                      <option value="Self-Employed">Self-Employed</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-4 rounded-xl transition-all flex justify-center items-center gap-2"
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calculator className="w-5 h-5" />}
                    Calculate Eligibility
                  </button>
                </form>

                {eligibilityResult && (
                  <div className="bg-secondary/30 rounded-2xl p-8 border border-border animate-in fade-in zoom-in-95 duration-300 flex flex-col justify-center">
                    <div className="text-center mb-8">
                      <h3 className="text-lg font-bold text-muted-foreground">Eligible Loan Amount</h3>
                      <div className="text-5xl font-black text-primary mt-2 flex items-center justify-center gap-2">
                        ₹{eligibilityResult.eligibleLoanAmount.toLocaleString('en-IN')}
                      </div>
                      <p className={cn("mt-3 font-medium px-3 py-1 rounded-full inline-block text-sm", eligibilityResult.status.includes('Not') ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-600")}>
                        {eligibilityResult.status}
                      </p>
                    </div>

                    <div className="space-y-4 border-t border-border pt-6">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Recommended EMI limit</span>
                        <span className="font-bold text-foreground text-lg">₹{eligibilityResult.recommendedMaxEmi.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">FOIR Cap</span>
                        <span className="font-bold text-foreground text-lg">{eligibilityResult.foirPercentage}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Assumed Rate & Tenure</span>
                        <span className="font-bold text-foreground text-lg">{eligibilityResult.assumedInterestRate}% for {eligibilityResult.assumedTenureMonths / 12} Yrs</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
