import PDFDocument from 'pdfkit';
import { Response } from 'express';
import path from 'path';

// Define the complete shape of our data for the report
export interface ReportData {
  documentId: string;
  userName: string;
  loanDetails: {
    amount: string;
    tenure: string;
    interestRate: string;
    emi: string;
  };
  riskScore: number;
  complianceStatus: string;
  hiddenClauses: Array<{ type: string; details: string }>;
  executiveSummary: string;
  benefits?: string[];
  drawbacks?: string[];
  recommendations?: string[];
  language?: 'english' | 'hindi' | 'gujarati';
  translatedSummary?: string;
  nativeHiddenCharges?: string[];
  clauseExplanations?: Array<{ clause: string; explanation: string }>;
}

/**
 * Core PDF Generation Logic
 * Separated from HTTP so it can be used for both streaming (download) and buffering (email)
 */
const buildPDF = (doc: PDFKit.PDFDocument, data: ReportData) => {
  const isHindi = data.language === 'hindi';
  const isGujarati = data.language === 'gujarati';
  // Register fonts
  const engFont = 'Helvetica';
  const hindiFontPath = path.join(__dirname, '../fonts/Mukta-Regular.ttf');
  const gujFontPath = path.join(__dirname, '../fonts/NotoSansGujarati-Regular.ttf');
  
  doc.registerFont('Hindi', hindiFontPath);
  doc.registerFont('Gujarati', gujFontPath);

  const nativeFont = isHindi ? 'Hindi' : (isGujarati ? 'Gujarati' : engFont);
  const getFont = (isNativeSection: boolean) => isNativeSection ? nativeFont : engFont;

  const nativeTextOptions = { features: ['-mark', '-mkmk'] as any };

  // --- Document Header ---
  const headers = {
    english: { summary: '1. Loan Summary', emi: '2. EMI Analysis', risk: '3. Risk Score', hidden: '4. Hidden Charges Detected' },
    hindi: { summary: '1. ऋण सारांश (Loan Summary)', emi: '2. ईएमआई विश्लेषण (EMI Analysis)', risk: '3. जोखिम स्कोर (Risk Score)', hidden: '4. छिपे हुए शुल्क और महत्वपूर्ण विवरण (Hidden Charges)' },
    gujarati: { summary: '1. લોન સારાંશ (Loan Summary)', emi: '2. EMI વિશ્લેષણ (EMI Analysis)', risk: '3. જોખમ સ્કોર (Risk Score)', hidden: '4. છુપા ચાર્જીસ (Hidden Charges)' }
  };
  const h = headers[data.language || 'english'] || headers.english;

  // --- Header ---
  doc.font(engFont).fontSize(24).fillColor('#4f46e5').text('LoanSarthi AI', { align: 'center' });
  doc.fontSize(12).fillColor('#64748b').text('Comprehensive Loan Analysis Report', { align: 'center' });
  doc.moveDown(2);

  // --- Metadata ---
  doc.fontSize(10).fillColor('#334155').text(`Report ID: ${data.documentId}`);
  doc.text(`Generated For: ${data.userName}`);
  doc.text(`Date: ${new Date().toLocaleDateString()}`);
  doc.text(`Language: ${data.language || 'english'}`.toUpperCase());
  doc.moveDown(2);

  // --- Executive Summary ---
  doc.font(getFont(isHindi || isGujarati)).fontSize(16).fillColor('#0f172a').text(h.summary, { underline: true, ...nativeTextOptions });
  doc.moveDown(0.5);
  doc.font(getFont(true)).fontSize(11).fillColor('#334155').text(data.translatedSummary || data.executiveSummary, { align: 'justify', ...nativeTextOptions });
  doc.moveDown(2);

  // --- Loan Details & EMI Analysis ---
  doc.font(getFont(isHindi || isGujarati)).fontSize(16).fillColor('#0f172a').text(h.emi, { underline: true });
  doc.moveDown(0.5);
  doc.font(engFont).fontSize(11).fillColor('#334155');
  doc.text(`Loan Amount: ${data.loanDetails.amount}`);
  doc.text(`Tenure: ${data.loanDetails.tenure}`);
  doc.text(`Interest Rate: ${data.loanDetails.interestRate}`);
  doc.text(`Calculated EMI: ${data.loanDetails.emi}`);
  doc.moveDown(2);

  // --- Risk & Compliance ---
  doc.font(getFont(isHindi || isGujarati)).fontSize(16).fillColor('#0f172a').text(h.risk, { underline: true });
  doc.moveDown(0.5);
  
  let riskColor = '#10b981'; // Green
  let riskLabel = 'Low Risk';
  if (data.riskScore >= 7) { riskColor = '#ef4444'; riskLabel = 'High Risk'; }
  else if (data.riskScore >= 4) { riskColor = '#f59e0b'; riskLabel = 'Medium Risk'; }
  
  doc.font(engFont).fontSize(14).fillColor(riskColor).text(`AI Risk Score: ${data.riskScore}/10 (${riskLabel})`);
  doc.moveDown(0.5);
  
  let compColor = '#10b981';
  if (data.complianceStatus !== 'PASS') compColor = '#ef4444';
  doc.fontSize(12).fillColor(compColor).text(`RBI Compliance Status: ${data.complianceStatus}`);
  doc.moveDown(2);

  // --- Hidden Charges ---
  doc.font(getFont(isHindi || isGujarati)).fontSize(16).fillColor('#0f172a').text(h.hidden, { underline: true, ...nativeTextOptions });
  doc.moveDown(0.5);

  if ((isHindi || isGujarati) && data.nativeHiddenCharges && data.nativeHiddenCharges.length > 0) {
    // Render translated hidden charges using the native font
    data.nativeHiddenCharges.forEach((charge, index) => {
      doc.font(getFont(true)).fontSize(12).fillColor('#ef4444').text(`${index + 1}. ${charge}`, nativeTextOptions);
      doc.moveDown(0.5);
    });
  } else {
    // Render English hidden clauses
    if (data.hiddenClauses && data.hiddenClauses.length > 0) {
      data.hiddenClauses.forEach((clause, index) => {
        doc.font(engFont).fontSize(12).fillColor('#ef4444').text(`${index + 1}. ${clause.type}`);
        doc.fontSize(10).fillColor('#334155').text(clause.details);
        doc.moveDown(0.5);
      });
    } else {
      doc.font(engFont).fontSize(11).fillColor('#10b981').text('No hidden charges detected.');
    }
  }
  doc.moveDown(2);

  // --- Detailed Clause Explanations ---
  if (data.clauseExplanations && data.clauseExplanations.length > 0) {
    const clauseHeader = isHindi ? '5. महत्वपूर्ण शर्तों का विवरण (Detailed Explanations)' : (isGujarati ? '5. મહત્વપૂર્ણ શરતોની વિગતો (Detailed Explanations)' : '5. Detailed Clause Explanations');
    doc.font(getFont(isHindi || isGujarati)).fontSize(16).fillColor('#0f172a').text(clauseHeader, { underline: true, ...nativeTextOptions });
    doc.moveDown(0.5);
    
    data.clauseExplanations.forEach((ce, index) => {
      doc.font(engFont).fontSize(12).fillColor('#2563eb').text(`${index + 1}. ${ce.clause}`);
      // Render the explanation text
      doc.font(engFont).fontSize(10).fillColor('#334155').text(ce.explanation, { align: 'justify' });
      doc.moveDown(0.8);
    });
    doc.moveDown(1.5);
  }

  // --- Benefits ---
  if (data.benefits && data.benefits.length > 0) {
    doc.fontSize(16).fillColor('#0f172a').text('5. Benefits', { underline: true });
    doc.moveDown(0.5);
    data.benefits.forEach(benefit => {
      doc.fontSize(11).fillColor('#10b981').text(`• ${benefit}`);
    });
    doc.moveDown(2);
  }

  // --- Drawbacks ---
  if (data.drawbacks && data.drawbacks.length > 0) {
    doc.fontSize(16).fillColor('#0f172a').text('6. Drawbacks', { underline: true });
    doc.moveDown(0.5);
    data.drawbacks.forEach(drawback => {
      doc.fontSize(11).fillColor('#f59e0b').text(`• ${drawback}`);
    });
    doc.moveDown(2);
  }

  // --- Recommendations ---
  if (data.recommendations && data.recommendations.length > 0) {
    doc.fontSize(16).fillColor('#0f172a').text('7. Strategic Recommendations', { underline: true });
    doc.moveDown(0.5);
    data.recommendations.forEach(rec => {
      doc.fontSize(11).fillColor('#3b82f6').text(`• ${rec}`);
    });
  }

  // --- Footer ---
  doc.moveDown(4);
  doc.font(engFont).fontSize(9).fillColor('#94a3b8').text('This report is automatically generated by LoanSarthi AI. Always consult a financial advisor before signing legally binding documents.', { align: 'center' });
};

/**
 * Generates and directly pipes the PDF to an Express Response (Download)
 */
export const generateLoanReportStream = (data: ReportData, res: Response) => {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=LoanSarthi_Analysis_${data.documentId}.pdf`);
  doc.pipe(res);
  buildPDF(doc, data);
  doc.end();
};

/**
 * Generates the PDF into an in-memory Buffer (For Email attachments)
 */
export const generateLoanReportBuffer = (data: ReportData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      buildPDF(doc, data);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// Trigger restart for new fonts
