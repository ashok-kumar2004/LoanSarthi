import { Request, Response } from 'express';
import { RecommendationService, EligibilityInput, LoanOption } from '../services/recommendationService';

export const getProfiles = (req: Request, res: Response): void => {
  try {
    const profiles = RecommendationService.getLoanProfiles();
    res.json({ status: "success", data: profiles });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const checkEligibility = (req: Request, res: Response): void => {
  try {
    const input: EligibilityInput = req.body;

    if (!input.salary || input.existingEmi === undefined || !input.employmentType) {
      res.status(400).json({ error: "Missing required fields: salary, existingEmi, employmentType" });
      return;
    }

    if (!['Salaried', 'Self-Employed', 'Business'].includes(input.employmentType)) {
      res.status(400).json({ error: "Invalid employmentType. Allowed values: Salaried, Self-Employed, Business" });
      return;
    }

    const result = RecommendationService.checkEligibility(input);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const compareLoans = (req: Request, res: Response): void => {
  try {
    const { options } = req.body;

    if (!options || !Array.isArray(options) || options.length === 0) {
      res.status(400).json({ error: "Missing or invalid 'options' array." });
      return;
    }

    // Basic validation of option elements
    for (const opt of options) {
      if (!opt.id || !opt.providerName || opt.emi === undefined || opt.interestRate === undefined || opt.processingFee === undefined || opt.totalRepayment === undefined || opt.riskScore === undefined) {
         res.status(400).json({ error: "One or more loan options are missing required fields." });
         return;
      }
    }

    const result = RecommendationService.compareLoans(options as LoanOption[]);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
