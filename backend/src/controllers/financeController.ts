import { Request, Response } from 'express';

// Helper for exact risk score logic
const computeRiskDetails = (data: any) => {
  const { isFloatingRate, prepaymentPenaltyPct, processingFeePct, hasMandatoryInsurance } = data;
  let score = 0;
  const flags = [];

  if (isFloatingRate) {
    score += 3.0; // 30% of 10
    flags.push({ factor: 'Floating Rate', weight: '30%', score: 3.0, reason: 'Floating rates carry the risk of future interest hikes.' });
  }

  if (prepaymentPenaltyPct && Number(prepaymentPenaltyPct) > 2.0) {
    score += 2.5; // 25% of 10
    flags.push({ factor: 'High Prepayment Penalty', weight: '25%', score: 2.5, reason: `Penalty of ${prepaymentPenaltyPct}% severely restricts early loan closure.` });
  }

  if (processingFeePct && Number(processingFeePct) > 1.0) {
    score += 2.0; // 20% of 10
    flags.push({ factor: 'High Processing Fee', weight: '20%', score: 2.0, reason: `Processing fee of ${processingFeePct}% is above the standard 1% threshold.` });
  }

  if (hasMandatoryInsurance) {
    score += 2.5; // 25% of 10
    flags.push({ factor: 'Mandatory Insurance', weight: '25%', score: 2.5, reason: 'Bundled insurance forces additional upfront costs onto the borrower.' });
  }

  // Cap at 10 to be safe, though 3 + 2.5 + 2 + 2.5 = 10 exactly.
  score = Math.min(score, 10);

  let category = 'Low Risk 🟢';
  if (score >= 7) {
    category = 'High Risk 🔴';
  } else if (score >= 4) {
    category = 'Medium Risk 🟡';
  }

  return { riskScore: Number(score.toFixed(1)), category, maxScore: 10, flags };
};

// Helper for EMI and amortization logic
const computeAmortization = (principal: number, annualInterestRate: number, tenureMonths: number) => {
  const r = (annualInterestRate / 12) / 100;
  let balance = Number(principal);
  const n = Number(tenureMonths);

  let emi = 0;
  if (r > 0) {
    emi = (balance * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  } else {
    emi = balance / n;
  }

  const amortizationSchedule = [];
  let totalInterest = 0;

  for (let month = 1; month <= n; month++) {
    const interestForMonth = balance * r;
    const principalForMonth = emi - interestForMonth;
    balance -= principalForMonth;
    totalInterest += interestForMonth;

    if (balance < 0) balance = 0;

    amortizationSchedule.push({
      month,
      emi: Math.round(emi),
      principalPaid: Math.round(principalForMonth),
      interestPaid: Math.round(interestForMonth),
      balanceRemaining: Math.round(balance)
    });
  }

  return {
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(Number(principal) + totalInterest),
    amortizationSchedule
  };
};

export const calculateEmi = (req: Request, res: Response) => {
  const { principal, annualInterestRate, tenureMonths } = req.body;

  if (!principal || !annualInterestRate || !tenureMonths) {
    return res.status(400).json({ error: 'Missing required parameters: principal, annualInterestRate, tenureMonths' });
  }

  const data = computeAmortization(Number(principal), Number(annualInterestRate), Number(tenureMonths));
  res.json(data);
};

export const getAmortizationSchedule = (req: Request, res: Response) => {
  // Deprecated endpoint but kept for backwards compatibility
  const { principal, annualInterestRate, tenureMonths } = req.body;

  if (!principal || !annualInterestRate || !tenureMonths) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  const data = computeAmortization(Number(principal), Number(annualInterestRate), Number(tenureMonths));
  res.json({ schedule: data.amortizationSchedule, summary: { totalInterest: data.totalInterest, totalRepayment: data.totalPayment } });
};

export const calculateRiskScore = (req: Request, res: Response) => {
  const result = computeRiskDetails(req.body);
  res.json(result);
};

export const compareBanks = (req: Request, res: Response) => {
  const { bankA, bankB } = req.body;

  if (!bankA || !bankB) {
    return res.status(400).json({ error: 'Must provide bankA and bankB objects' });
  }

  const bankAMetrics = computeAmortization(bankA.principal, bankA.annualInterestRate, bankA.tenureMonths);
  const bankBMetrics = computeAmortization(bankB.principal, bankB.annualInterestRate, bankB.tenureMonths);

  const bankARisk = computeRiskDetails(bankA);
  const bankBRisk = computeRiskDetails(bankB);

  const comparison = {
    bankA: {
      name: bankA.name || 'Bank A',
      ...bankAMetrics,
      risk: bankARisk
    },
    bankB: {
      name: bankB.name || 'Bank B',
      ...bankBMetrics,
      risk: bankBRisk
    },
    recommendation: ''
  };

  // Basic recommendation logic
  const costDiff = bankBMetrics.totalPayment - bankAMetrics.totalPayment;
  if (costDiff > 0) {
    comparison.recommendation = `${comparison.bankA.name} is cheaper by ₹${costDiff.toLocaleString('en-IN')}.`;
  } else if (costDiff < 0) {
    comparison.recommendation = `${comparison.bankB.name} is cheaper by ₹${Math.abs(costDiff).toLocaleString('en-IN')}.`;
  } else {
    comparison.recommendation = 'Both banks have the exact same total repayment cost.';
  }

  res.json(comparison);
};

import { generateLoanReportStream } from '../services/pdfService';

export const downloadReport = (req: Request, res: Response) => {
  const documentId = req.params.documentId as string;
  const analysisData = req.body || {};

  const language = analysisData.language || 'english';
  let reportData;

  // Handle both flat analysisData and nested extracted_details formats
  const isNewFormat = !!analysisData.extracted_details;
  const extractedDetails = isNewFormat ? analysisData.extracted_details : analysisData;
  const summaries = isNewFormat ? analysisData.summaries : {};

  if (Object.keys(extractedDetails).length > 0) {
    const hiddenClausesObj = extractedDetails.hidden_charges_and_penalties || {};
    const hiddenClauses = Object.keys(hiddenClausesObj).map(key => ({
      type: key.replace(/_/g, ' '),
      details: hiddenClausesObj[key]
    }));

    reportData = {
      documentId: documentId || 'DOC-AI-GENERATED',
      userName: 'Valued Customer',
      loanDetails: {
        amount: extractedDetails.loan_amount || 'Refer to Document',
        tenure: extractedDetails.loan_tenure || extractedDetails.tenure || 'Refer to Document',
        interestRate: extractedDetails.annual_interest_rate || extractedDetails.interest_rate || 'Refer to Document',
        emi: extractedDetails.emi_amount || extractedDetails.emi || 'Refer to Document',
      },
      riskScore: hiddenClauses.length > 2 ? 8.5 : 4.0,
      complianceStatus: hiddenClauses.length > 0 ? 'WARNING' : 'PASS',
      hiddenClauses: hiddenClauses,
      executiveSummary: summaries.simple_english || analysisData.summary || 'Summary not available.',
      translatedSummary: language === 'hindi' ? summaries.hindi : (language === 'gujarati' ? summaries.gujarati : summaries.simple_english || analysisData.summary),
      nativeHiddenCharges: language === 'hindi' ? summaries.hindi_hidden_charges : (language === 'gujarati' ? summaries.gujarati_hidden_charges : undefined),
      clauseExplanations: analysisData.clause_explanations ? analysisData.clause_explanations.map((c: any) => ({
        clause: c.clause,
        explanation: c.plain_language_explanation
      })) : undefined,
      language: language as 'english' | 'hindi' | 'gujarati'
    };
  } else {
    reportData = {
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
      executiveSummary: 'This loan agreement contains standard terms for a floating-rate home loan. However, there are restrictive clauses regarding early prepayment and mandatory insurance bundling that increase the overall financial risk.',
      language: 'english' as 'english' | 'hindi' | 'gujarati'
    };
  }

  // Generate and stream PDF to response
  generateLoanReportStream(reportData, res);
};
