import { Request, Response } from 'express';
import { EMIService } from '../services/emiService';

export const getBasicEMI = (req: Request, res: Response): void => {
  try {
    const { amount, rate, tenureMonths, fullSchedule } = req.body;
    
    if (!amount || !rate || !tenureMonths) {
      res.status(400).json({ error: "Missing required fields: amount, rate, tenureMonths" });
      return;
    }

    const result = EMIService.calculateBasicEMI(amount, rate, tenureMonths);
    
    // Optionally omit full schedule if not requested to save bandwidth
    if (!fullSchedule) {
      result.amortizationSchedule = [];
    }

    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getClosureAnalysis = (req: Request, res: Response): void => {
  try {
    const { amount, rate, tenureMonths, closeAfterMonths, penaltyRate } = req.body;
    
    if (!amount || !rate || !tenureMonths || !closeAfterMonths || penaltyRate === undefined) {
      res.status(400).json({ error: "Missing required fields." });
      return;
    }

    const result = EMIService.analyzeEarlyClosure(amount, rate, tenureMonths, closeAfterMonths, penaltyRate);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getPartialPrepaymentAnalysis = (req: Request, res: Response): void => {
  try {
    const { amount, rate, tenureMonths, prepayAfterMonths, prepayAmount } = req.body;
    
    if (!amount || !rate || !tenureMonths || !prepayAfterMonths || !prepayAmount) {
      res.status(400).json({ error: "Missing required fields." });
      return;
    }

    const result = EMIService.analyzePartialPrepayment(amount, rate, tenureMonths, prepayAfterMonths, prepayAmount);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getExtraEMIAnalysis = (req: Request, res: Response): void => {
  try {
    const { amount, rate, tenureMonths, extraEmiAmount } = req.body;
    
    if (!amount || !rate || !tenureMonths || !extraEmiAmount) {
      res.status(400).json({ error: "Missing required fields." });
      return;
    }

    const result = EMIService.analyzeExtraEMI(amount, rate, tenureMonths, extraEmiAmount);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getWhatIfSimulation = (req: Request, res: Response): void => {
  try {
    const { base, simulated } = req.body;
    
    if (!base || !simulated) {
      res.status(400).json({ error: "Missing required objects: base, simulated" });
      return;
    }

    const result = EMIService.simulateWhatIf(base, simulated);
    res.json({ status: "success", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
