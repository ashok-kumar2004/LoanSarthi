import { Request, Response } from 'express';
import { generateLoanReportStream, generateLoanReportBuffer, ReportData } from '../services/pdfService';
import { sendReportEmail } from '../services/emailService';

export const downloadReport = (req: Request, res: Response): void => {
  try {
    const reportData: ReportData = req.body;
    
    if (!reportData || !reportData.documentId) {
      res.status(400).json({ error: "Invalid report data provided." });
      return;
    }

    // This generates and directly pipes the PDF to the user's browser for download
    generateLoanReportStream(reportData, res);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const emailReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { reportData, targetEmail } = req.body as { reportData: ReportData, targetEmail: string };
    
    if (!reportData || !reportData.documentId) {
      res.status(400).json({ error: "Invalid report data provided." });
      return;
    }
    
    if (!targetEmail || !targetEmail.includes('@')) {
      res.status(400).json({ error: "A valid target email address is required." });
      return;
    }

    // Generate the PDF entirely in memory as a Buffer
    const pdfBuffer = await generateLoanReportBuffer(reportData);
    
    // Attach and send via Nodemailer
    const emailResult = await sendReportEmail(targetEmail, pdfBuffer, reportData.documentId);
    
    res.json({ status: "success", data: emailResult });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
