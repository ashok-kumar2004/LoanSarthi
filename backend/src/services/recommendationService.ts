export interface LoanProfile {
  type: string;
  requiredDocuments: string[];
  eligibilityCriteria: string[];
  interestRateRange: string;
  advantages: string[];
  risks: string[];
}

export interface EligibilityInput {
  salary: number;
  existingEmi: number;
  employmentType: 'Salaried' | 'Self-Employed' | 'Business';
  // Optional, standard heuristics used if missing
  expectedTenureMonths?: number; 
  expectedInterestRate?: number; 
}

export interface LoanOption {
  id: string;
  providerName: string;
  emi: number;
  interestRate: number;
  processingFee: number;
  totalRepayment: number;
  riskScore: number; // 0-10, lower is better for the borrower
}

export class RecommendationService {

  /**
   * Static Database of Loan Profiles
   */
  static getLoanProfiles(): Record<string, LoanProfile> {
    return {
      "Home Loan": {
        type: "Home Loan",
        requiredDocuments: ["Identity Proof", "Address Proof", "Income Proof (Salary Slips/ITR)", "Property Documents", "Bank Statements"],
        eligibilityCriteria: ["Age 21-65 years", "Minimum income requirement", "Good credit score (750+)"],
        interestRateRange: "8.30% - 11.50% p.a.",
        advantages: ["Tax benefits under Section 80C and 24(b)", "Long repayment tenure", "Asset creation"],
        risks: ["Property serves as collateral", "Floating rates can increase EMI burden", "Long term debt commitment"]
      },
      "Personal Loan": {
        type: "Personal Loan",
        requiredDocuments: ["Identity Proof", "Address Proof", "Income Proof", "Bank Statements"],
        eligibilityCriteria: ["Age 21-60 years", "Stable employment/income", "Credit score 700+"],
        interestRateRange: "10.50% - 24.00% p.a.",
        advantages: ["No collateral required", "Quick disbursement", "Flexible end-use"],
        risks: ["Higher interest rates", "Impact on credit score if defaulted", "High processing fees"]
      },
      "Vehicle Loan": {
        type: "Vehicle Loan",
        requiredDocuments: ["Identity Proof", "Address Proof", "Income Proof", "Proforma Invoice of Vehicle"],
        eligibilityCriteria: ["Age 21-65 years", "Minimum income criteria", "Valid driving license (optional but common)"],
        interestRateRange: "8.50% - 14.00% p.a.",
        advantages: ["Vehicle serves as collateral", "Negotiable rates via dealerships", "Specific tax benefits for EVs"],
        risks: ["Vehicle depreciation outpaces loan repayment", "Vehicle repossession on default"]
      },
      "Education Loan": {
        type: "Education Loan",
        requiredDocuments: ["Admission Letter", "Fee Structure", "KYC of Student and Co-borrower", "Income proof of co-borrower"],
        eligibilityCriteria: ["Confirmed admission in recognized institute", "Co-applicant required for higher amounts"],
        interestRateRange: "8.50% - 15.00% p.a.",
        advantages: ["Moratorium period during study", "Tax benefits under Section 80E", "Covers tuition and living expenses"],
        risks: ["Debt burden immediately after graduation", "Floating rates during long tenures"]
      },
      "Business Loan": {
        type: "Business Loan",
        requiredDocuments: ["Business KYC", "Financials (P&L, Balance Sheet)", "ITR for 2-3 years", "Bank Statements"],
        eligibilityCriteria: ["Business vintage of 2-3 years", "Profitable operations", "Good business credit score"],
        interestRateRange: "12.00% - 24.00% p.a.",
        advantages: ["Unsecured options available", "Supports business growth", "Flexible repayment terms"],
        risks: ["Strict eligibility requirements", "High penalties for default", "Variable interest rates"]
      },
      "Gold Loan": {
        type: "Gold Loan",
        requiredDocuments: ["Identity Proof", "Address Proof", "Gold Ornaments"],
        eligibilityCriteria: ["Age 18+ years", "Ownership of gold jewelry (18K to 24K)"],
        interestRateRange: "7.00% - 29.00% p.a.",
        advantages: ["No credit score required", "Instant disbursement", "Flexible repayment (pay interest only, bullet payment)"],
        risks: ["Gold auction upon default", "LTV (Loan to Value) cap fluctuations"]
      },
      "Agriculture Loan": {
        type: "Agriculture Loan",
        requiredDocuments: ["Land Ownership Docs", "Identity Proof", "Address Proof", "Cropping pattern details"],
        eligibilityCriteria: ["Must be a farmer (individual/joint)", "Cultivable land ownership"],
        interestRateRange: "4.00% - 11.00% p.a. (Subvention schemes available)",
        advantages: ["Very low interest rates", "Aligned with crop cycles", "Government subsidies available"],
        risks: ["Heavily dependent on weather/crop yield", "Collateral risks for larger loans"]
      },
      "Mortgage Loan": {
        type: "Mortgage Loan",
        requiredDocuments: ["Property Documents", "Identity Proof", "Address Proof", "Income Proof"],
        eligibilityCriteria: ["Ownership of residential or commercial property", "Stable income source", "Age 21-65 years"],
        interestRateRange: "9.50% - 13.00% p.a.",
        advantages: ["Lower interest rates than personal loans", "High loan amount limits", "Funds can be used for any purpose"],
        risks: ["Property is mortgaged and can be seized on default", "Processing fees can be high"]
      }
    };
  }

  /**
   * Loan Eligibility Checker
   * Calculates eligible loan amount based on FOIR (Fixed Obligation to Income Ratio)
   */
  static checkEligibility(input: EligibilityInput) {
    let foirMax = 0;

    // Determine FOIR based on salary brackets and employment type
    if (input.employmentType === 'Salaried') {
      if (input.salary < 30000) foirMax = 0.40;
      else if (input.salary < 75000) foirMax = 0.50;
      else foirMax = 0.60;
    } else {
      // Self-Employed or Business
      if (input.salary < 50000) foirMax = 0.45;
      else foirMax = 0.55;
    }

    const maxMonthlyObligation = input.salary * foirMax;
    let recommendedEmi = maxMonthlyObligation - input.existingEmi;

    // Cap at 0 to prevent negative eligibility
    if (recommendedEmi < 0) recommendedEmi = 0;

    // Use standard heuristics if not provided: Personal loan assumption -> 15% rate, 5 years (60 months)
    const rate = input.expectedInterestRate || 15;
    const tenureMonths = input.expectedTenureMonths || 60;
    const monthlyRate = rate / 12 / 100;

    // Reverse EMI formula: P = E / [ r * (1+r)^n / ((1+r)^n - 1) ]
    let eligibleAmount = 0;
    if (recommendedEmi > 0 && monthlyRate > 0) {
      const discountFactor = (Math.pow(1 + monthlyRate, tenureMonths) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths));
      eligibleAmount = recommendedEmi * discountFactor;
    }

    return {
      monthlySalary: input.salary,
      foirPercentage: Math.round(foirMax * 100),
      maxMonthlyObligation: Math.round(maxMonthlyObligation),
      existingEmi: input.existingEmi,
      recommendedMaxEmi: Math.round(recommendedEmi),
      assumedInterestRate: rate,
      assumedTenureMonths: tenureMonths,
      eligibleLoanAmount: Math.round(eligibleAmount),
      status: eligibleAmount > 0 ? "Eligible" : "Not Eligible - High Debt Burden"
    };
  }

  /**
   * Loan Comparison Engine
   * Scores and compares multiple loan options to recommend the best one.
   */
  static compareLoans(options: LoanOption[]) {
    if (!options || options.length === 0) {
      throw new Error("No loan options provided for comparison.");
    }

    // Weighting for scoring algorithm
    // Lower is better. 
    // Normalized Score = (InterestWeight * Rate) + (FeeWeight * Fee) + (RiskWeight * RiskScore)
    const processedOptions = options.map(opt => {
      // Calculate a simplistic internal score (Lower = Better)
      const internalScore = (opt.interestRate * 5) + (opt.processingFee / 1000) + (opt.riskScore * 2);
      
      return {
        ...opt,
        _internalScore: internalScore
      };
    });

    // Sort ascending by internal score
    processedOptions.sort((a, b) => a._internalScore - b._internalScore);

    // Identify the best option
    const bestOption = processedOptions[0];

    // Clean up internal score before returning
    const finalRankings = processedOptions.map((opt, index) => {
      const { _internalScore, ...cleanOpt } = opt;
      return {
        rank: index + 1,
        isRecommended: index === 0,
        ...cleanOpt
      };
    });

    return {
      totalCompared: options.length,
      recommendedOptionId: bestOption.id,
      recommendationReason: `Option '${bestOption.providerName}' offers the most balanced profile combining low interest rates, optimal fees, and low risk.`,
      rankings: finalRankings
    };
  }
}
