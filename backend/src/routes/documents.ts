import { Router, Request, Response } from 'express';
import { AppDocument, AnalysisResult } from '../models/schema';
import { sendReportEmail } from '../services/emailService';
import { generateLoanReportBuffer, ReportData } from '../services/pdfService';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId || "mock_user_123";
    const documents = await AppDocument.find({ userId }).sort({ createdAt: -1 });
    res.json({ documents });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

router.get('/latest', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId || "mock_user_123";

    const latestDocument = await AppDocument.findOne({ userId: userId })
      .sort({ createdAt: -1 })
      .populate('analysisId');

    if (!latestDocument || !latestDocument.analysisId) {
      return res.status(404).json({ message: 'No recent analysis found' });
    }
    
    const analysisObj = latestDocument.analysisId as any;

    let analysis;
    try {
      const parsedData = JSON.parse(analysisObj.extractedData || '{}');
      if (parsedData.extracted_details) {
        // It's already the full analysis object
        analysis = parsedData;
      } else {
        // Fallback for old documents that only have extracted_details
        analysis = {
          extracted_details: parsedData,
          summaries: {
            simple_english: analysisObj.summary || "Summary not available.",
            hindi: analysisObj.summaryHindi || "हिंदी सारांश उपलब्ध नहीं है।",
            gujarati: analysisObj.summaryGujarati || "ગુજરાતી સારાંશ ઉપલબ્ધ નથી."
          },
          clause_explanations: [],
          hidden_charges_flag: false
        };
      }
    } catch (e) {
      analysis = { extracted_details: {}, summaries: {} };
    }

    res.json({
      documentId: latestDocument._id,
      filename: latestDocument.name,
      analysis: analysis,
      dbAnalysis: analysisObj
    });
  } catch (error: any) {
    console.error('Error fetching latest document:', error);
    res.status(500).json({ error: 'Failed to fetch latest document' });
  }
});

router.post('/:id/email', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { email, language } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const document = await AppDocument.findOne({ _id: id }).populate('analysisId');

    if (!document || !document.analysisId) {
      return res.status(404).json({ error: 'Document or analysis not found' });
    }

    const analysisObj = document.analysisId as any;
    const parsedData = JSON.parse(analysisObj.extractedData || '{}');
    const isNewFormat = !!parsedData.extracted_details;
    const extractedDetails = isNewFormat ? parsedData.extracted_details : parsedData;
    const summaries = isNewFormat ? parsedData.summaries : {};
    
    // Construct ReportData for the PDF
    const hiddenClausesObj = extractedDetails.hidden_charges_and_penalties || {};
    const hiddenClauses = Object.keys(hiddenClausesObj).map(key => ({
      type: key.replace(/_/g, ' '),
      details: hiddenClausesObj[key]
    }));

    const reportData: ReportData = {
      documentId: document._id.toString(),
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
      executiveSummary: summaries.simple_english || analysisObj.summary,
      translatedSummary: language === 'hindi' ? summaries.hindi || analysisObj.summaryHindi : (language === 'gujarati' ? summaries.gujarati || analysisObj.summaryGujarati : summaries.simple_english || analysisObj.summary),
      nativeHiddenCharges: language === 'hindi' ? summaries.hindi_hidden_charges : (language === 'gujarati' ? summaries.gujarati_hidden_charges : undefined),
      language: language as 'english' | 'hindi' | 'gujarati'
    };

    // Generate PDF Buffer
    const pdfBuffer = await generateLoanReportBuffer(reportData);

    // Send Real Email!
    const emailResult = await sendReportEmail(email, pdfBuffer, document._id.toString());

    res.json({ message: 'Email sent successfully', result: emailResult });
  } catch (error: any) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).auth?.userId || "mock_user_123";

    const document = await AppDocument.findOne({ _id: id, userId });
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Optional: Delete the AnalysisResult associated with it
    if (document.analysisId) {
      await AnalysisResult.findByIdAndDelete(document.analysisId);
    }

    await AppDocument.findByIdAndDelete(id);

    res.json({ message: 'Document deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

export default router;
