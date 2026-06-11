interface AmortizationRow {
  month: number;
  principalComponent: number;
  interestComponent: number;
  emi: number;
  balance: number;
}

export interface EMIDetails {
  emi: number;
  totalInterest: number;
  totalRepayment: number;
  outstandingBalance: number;
  amortizationSchedule: AmortizationRow[];
}

export class EMIService {
  
  /**
   * Calculates Basic EMI and Amortization Schedule
   */
  static calculateBasicEMI(amount: number, annualRate: number, tenureMonths: number): EMIDetails {
    const monthlyRate = annualRate / 12 / 100;
    
    // Standard EMI formula: E = P * r * (1+r)^n / ((1+r)^n - 1)
    const emi = (amount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) / 
                (Math.pow(1 + monthlyRate, tenureMonths) - 1);
                
    const schedule: AmortizationRow[] = [];
    let balance = amount;
    let totalInterest = 0;

    for (let month = 1; month <= tenureMonths; month++) {
      const interestComponent = balance * monthlyRate;
      let principalComponent = emi - interestComponent;

      // Handle last month rounding
      if (month === tenureMonths || balance < principalComponent) {
        principalComponent = balance;
      }

      balance -= principalComponent;
      if (balance < 0) balance = 0;

      totalInterest += interestComponent;

      schedule.push({
        month,
        principalComponent: Math.round(principalComponent),
        interestComponent: Math.round(interestComponent),
        emi: Math.round(principalComponent + interestComponent),
        balance: Math.round(balance)
      });
    }

    return {
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalRepayment: Math.round(amount + totalInterest),
      outstandingBalance: 0, // 0 at the end of tenure
      amortizationSchedule: schedule
    };
  }

  /**
   * Analyzes early loan closure (Foreclosure)
   */
  static analyzeEarlyClosure(
    amount: number, 
    annualRate: number, 
    tenureMonths: number, 
    closeAfterMonths: number, 
    foreclosurePenaltyRate: number // e.g., 2 for 2%
  ) {
    const base = this.calculateBasicEMI(amount, annualRate, tenureMonths);
    
    if (closeAfterMonths >= tenureMonths) {
      throw new Error("Closure month must be less than tenure.");
    }

    const monthBeforeClosure = base.amortizationSchedule[closeAfterMonths - 1];
    const outstandingPrincipal = monthBeforeClosure.balance;
    
    const foreclosurePenalty = outstandingPrincipal * (foreclosurePenaltyRate / 100);
    const totalPaidSoFar = base.emi * closeAfterMonths;
    const totalCostIfClosed = totalPaidSoFar + outstandingPrincipal + foreclosurePenalty;
    
    const originalTotalCost = base.totalRepayment;
    const netSavings = originalTotalCost - totalCostIfClosed;

    return {
      monthClosed: closeAfterMonths,
      outstandingPrincipal: outstandingPrincipal,
      foreclosurePenalty: Math.round(foreclosurePenalty),
      totalCostIfClosed: Math.round(totalCostIfClosed),
      originalTotalCost: originalTotalCost,
      netSavings: Math.round(netSavings),
      originalEmi: base.emi,
      originalInterest: base.totalInterest
    };
  }

  /**
   * Analyzes the impact of a lump-sum partial prepayment
   */
  static analyzePartialPrepayment(
    amount: number, 
    annualRate: number, 
    tenureMonths: number, 
    prepayAfterMonths: number, 
    prepayAmount: number
  ) {
    const base = this.calculateBasicEMI(amount, annualRate, tenureMonths);
    const monthlyRate = annualRate / 12 / 100;

    const rowBeforePrepay = base.amortizationSchedule[prepayAfterMonths - 1];
    let newBalance = rowBeforePrepay.balance - prepayAmount;
    if (newBalance < 0) newBalance = 0;

    const currentEmi = base.emi;
    let newTotalInterest = 0;
    
    // Add interest paid before prepayment
    for (let i = 0; i < prepayAfterMonths; i++) {
      newTotalInterest += base.amortizationSchedule[i].interestComponent;
    }

    // Calculate new tenure keeping EMI same
    let remainingMonths = 0;
    while (newBalance > 0) {
      const interest = newBalance * monthlyRate;
      let principal = currentEmi - interest;
      
      if (newBalance < principal) {
        principal = newBalance;
      }
      
      newBalance -= principal;
      newTotalInterest += interest;
      remainingMonths++;
      
      // Safety break
      if (remainingMonths > 1200) break;
    }

    const newTotalTenure = prepayAfterMonths + remainingMonths;
    const tenureReduction = tenureMonths - newTotalTenure;
    const interestSavings = base.totalInterest - newTotalInterest;

    return {
      originalTenure: tenureMonths,
      newTenure: newTotalTenure,
      tenureReduction: tenureReduction,
      originalInterest: base.totalInterest,
      newTotalInterest: Math.round(newTotalInterest),
      interestSavings: Math.round(interestSavings),
      originalEmi: base.emi,
      originalTotalRepayment: base.totalRepayment
    };
  }

  /**
   * Analyzes paying an extra amount along with the EMI every month
   */
  static analyzeExtraEMI(
    amount: number, 
    annualRate: number, 
    tenureMonths: number, 
    extraEmiAmount: number
  ) {
    const base = this.calculateBasicEMI(amount, annualRate, tenureMonths);
    const monthlyRate = annualRate / 12 / 100;
    const newEmi = base.emi + extraEmiAmount;

    let balance = amount;
    let totalInterest = 0;
    let monthsTaken = 0;

    while (balance > 0) {
      const interest = balance * monthlyRate;
      let principal = newEmi - interest;
      
      if (balance < principal) {
        principal = balance;
      }
      
      balance -= principal;
      totalInterest += interest;
      monthsTaken++;
      
      if (monthsTaken > 1200) break;
    }

    return {
      originalEmi: base.emi,
      newEmi: newEmi,
      originalTenure: tenureMonths,
      newTenure: monthsTaken,
      tenureReduction: tenureMonths - monthsTaken,
      originalInterest: base.totalInterest,
      newTotalInterest: Math.round(totalInterest),
      interestSavings: Math.round(base.totalInterest - totalInterest),
      originalTotalRepayment: base.totalRepayment
    };
  }

  /**
   * What-If Simulator: Compares two loan scenarios
   */
  static simulateWhatIf(
    base: { amount: number, rate: number, tenure: number },
    simulated: { amount?: number, rate?: number, tenure?: number }
  ) {
    const baseResult = this.calculateBasicEMI(base.amount, base.rate, base.tenure);
    
    const newAmount = simulated.amount || base.amount;
    const newRate = simulated.rate || base.rate;
    const newTenure = simulated.tenure || base.tenure;

    const simResult = this.calculateBasicEMI(newAmount, newRate, newTenure);

    return {
      baseScenario: {
        emi: baseResult.emi,
        totalInterest: baseResult.totalInterest,
        totalRepayment: baseResult.totalRepayment
      },
      simulatedScenario: {
        emi: simResult.emi,
        totalInterest: simResult.totalInterest,
        totalRepayment: simResult.totalRepayment
      },
      differences: {
        emiDiff: simResult.emi - baseResult.emi,
        interestDiff: simResult.totalInterest - baseResult.totalInterest,
        repaymentDiff: simResult.totalRepayment - baseResult.totalRepayment
      }
    };
  }
}
