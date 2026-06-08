interface TimelineProps {
  data: {
    year: number;
    interestPaid: number;
    principalPaid: number;
    balanceRemaining: number;
    isFinal?: boolean;
  }[];
}

const LoanTimeline: React.FC<TimelineProps> = ({ data }) => {
  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
      <h3 className="text-xl font-bold text-white mb-6">Loan Amortization Timeline</h3>
      
      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-600 before:to-transparent">
        
        {data.map((item, index) => (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-800 text-slate-300 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_15px_rgba(99,102,241,0.3)] z-10">
              <span className="font-semibold text-sm">{item.isFinal ? 'End' : `Y${item.year}`}</span>
            </div>
            
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-white/10 bg-slate-800/50 hover:bg-slate-800/80 transition duration-300 shadow-md">
              <div className="flex items-center justify-between space-x-2 mb-1">
                <div className="font-bold text-indigo-400">{item.isFinal ? 'Loan Closed' : `Year ${item.year} Status`}</div>
              </div>
              <div className="text-slate-300 text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Interest Paid (YTD):</span>
                  <span className="font-medium text-rose-400">₹{item.interestPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Principal Paid (YTD):</span>
                  <span className="font-medium text-emerald-400">₹{item.principalPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-slate-700 mt-2 pt-2">
                  <span>Remaining Balance:</span>
                  <span className="font-bold text-white">₹{item.balanceRemaining.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>
        ))}

      </div>
    </div>
  );
};

export default LoanTimeline;
