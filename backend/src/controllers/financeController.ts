import { Request, Response } from 'express';

export const calculateEmi = (req: Request, res: Response) => {
  const { principal, annualInterestRate, tenureMonths } = req.body;

  if (!principal || !annualInterestRate || !tenureMonths) {
    return res.status(400).json({ error: 'Missing required parameters: principal, annualInterestRate, tenureMonths' });
  }

  const r = (annualInterestRate / 12) / 100; // Monthly interest rate
  const p = Number(principal);
  const n = Number(tenureMonths);

  let emi = 0;
  let totalRepayment = 0;
  let totalInterest = 0;

  if (r === 0) {
    emi = p / n;
    totalRepayment = p;
    totalInterest = 0;
  } else {
    emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    totalRepayment = emi * n;
    totalInterest = totalRepayment - p;
  }

  res.json({
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalRepayment: Math.round(totalRepayment),
    principal: p
  });
};

export const getAmortizationSchedule = (req: Request, res: Response) => {
  const { principal, annualInterestRate, tenureMonths } = req.body;

  if (!principal || !annualInterestRate || !tenureMonths) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  const r = (annualInterestRate / 12) / 100;
  let balance = Number(principal);
  const n = Number(tenureMonths);

  let emi = 0;
  if (r > 0) {
    emi = (balance * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  } else {
    emi = balance / n;
  }

  const schedule = [];
  let totalInterestPaid = 0;

  for (let month = 1; month <= n; month++) {
    const interestForMonth = balance * r;
    const principalForMonth = emi - interestForMonth;
    balance -= principalForMonth;
    totalInterestPaid += interestForMonth;

    if (balance < 0) balance = 0;

    schedule.push({
      month,
      emi: Math.round(emi),
      principalPaid: Math.round(principalForMonth),
      interestPaid: Math.round(interestForMonth),
      balanceRemaining: Math.round(balance)
    });
  }

  res.json({
    schedule,
    summary: {
      totalInterest: Math.round(totalInterestPaid),
      totalRepayment: Math.round(Number(principal) + totalInterestPaid)
    }
  });
};

export const calculateRiskScore = (req: Request, res: Response) => {
  const { isFloatingRate, prepaymentPenaltyPct, processingFeePct, hasMandatoryInsurance } = req.body;

  let score = 0;
  const reasons = [];

  // Floating Rate Risk
  if (isFloatingRate) {
    score += 3;
    reasons.push({ factor: 'Floating Rate', points: 3, description: 'Bank can unilaterally increase interest rates.' });
  }

  // Prepayment Penalty Risk
  if (prepaymentPenaltyPct && Number(prepaymentPenaltyPct) > 2.0) {
    score += 2;
    reasons.push({ factor: 'High Prepayment Penalty', points: 2, description: `Penalty of ${prepaymentPenaltyPct}% restricts early closure.` });
  } else if (prepaymentPenaltyPct && Number(prepaymentPenaltyPct) > 0) {
    score += 1;
    reasons.push({ factor: 'Prepayment Penalty', points: 1, description: `Penalty of ${prepaymentPenaltyPct}% applied on early closure.` });
  }

  // Processing Fee Risk
  if (processingFeePct && Number(processingFeePct) > 1.5) {
    score += 1.5;
    reasons.push({ factor: 'High Processing Fee', points: 1.5, description: `Exorbitant upfront fee of ${processingFeePct}%.` });
  }

  // Mandatory Insurance Risk
  if (hasMandatoryInsurance) {
    score += 1.5;
    reasons.push({ factor: 'Insurance Bundling', points: 1.5, description: 'Mandatory insurance forces additional upfront costs.' });
  }

  // Cap score at 10
  score = Math.min(score, 10);

  let category = 'Low Risk';
  if (score >= 7) {
    category = 'High Risk';
  } else if (score >= 4) {
    category = 'Medium Risk';
  }

  res.json({
    riskScore: Number(score.toFixed(1)),
    category,
    maxScore: 10,
    reasons
  });
};

import { generateLoanReport } from '../services/pdfService';

export const downloadReport = (req: Request, res: Response) => {
  const { documentId } = req.params;

  // In a real scenario, fetch this data from Prisma using documentId
  const mockReportData = {
    documentId: documentId || 'DOC-99234',
    userName: 'Valued Customer',
    loanDetails: {
      amount: '₹50,00,000',
      tenure: '20 Years',
      interestRate: '8.50% Floating',
      emi: '₹43,391',
    },
    riskScore: 6.5,
    complianceStatus: 'WARNING',
    hiddenClauses: [
      { type: 'Prepayment Penalty', details: 'A 2% fee applies if the loan is closed within the first 12 months.' },
      { type: 'Mandatory Insurance', details: 'Borrower is required to purchase property insurance from the lender\'s partner.' }
    ],
    executiveSummary: 'This loan agreement contains standard terms for a floating-rate home loan. However, there are restrictive clauses regarding early prepayment and mandatory insurance bundling that increase the overall financial risk.'
  };

  // Generate and stream PDF to response
  generateLoanReport(mockReportData, res);
};
