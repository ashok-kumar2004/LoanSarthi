import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import axios from 'axios';
import FormData from 'form-data';
import { User, AppDocument, AnalysisResult } from '../models/schema';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ensure uploads directory exists
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)){
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'));
    }
  }
});

router.post('/', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or invalid file type' });
  }

  const filePath = req.file.path;

  try {
    // 1. Forward file to AI service for OCR & Redaction
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath), req.file.originalname);

    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

    console.log('Sending file to AI service for OCR & Redaction...');
    const processResponse = await axios.post(`${AI_SERVICE_URL}/api/v1/process-document`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });

    const { redacted_text, stats } = processResponse.data;

    // 2. Forward redacted text for LangChain NLP Analysis
    console.log('Sending redacted text for NLP analysis...');
    const analyzeResponse = await axios.post(`${AI_SERVICE_URL}/api/v1/analyze-document`, {
      redacted_text: redacted_text
    });

    const analysis = analyzeResponse.data.analysis;

    // Save Document and AnalysisResult to MongoDB
    const userId = (req as any).auth?.userId || "mock_user_123";

    // Ensure mock user exists (for local testing) without transactions
    let userRecord = await User.findOne({ _id: userId });
    if (!userRecord) {
      userRecord = await User.create({
        _id: userId,
        email: `${userId}@example.com`,
      });
    }

    const savedDocument = await AppDocument.create({
      userId: userId,
      name: req.file.originalname,
      url: filePath,
      size: req.file.size,
      status: 'Analyzed'
    });

    const savedAnalysis = await AnalysisResult.create({
      documentId: savedDocument._id.toString(),
      extractedData: JSON.stringify(analysis || {}),
      hiddenCharges: "Extracted from analysis",
      complianceStatus: "PASS",
      riskScore: 2.5
    });

    savedDocument.analysisId = savedAnalysis._id as any;
    await savedDocument.save();

    // Clean up local file after successful processing
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ 
      message: 'Document processed and saved successfully', 
      documentId: savedDocument._id,
      filename: req.file.originalname,
      stats: stats,
      analysis: analysis, // Send raw AI analysis for immediate frontend rendering
      dbAnalysis: savedAnalysis // Reference to saved DB record
    });

  } catch (error: any) {
    // Clean up file if error occurs
    try {
      if (req.file && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (cleanupErr) {
      console.error("Failed to cleanup file:", cleanupErr);
    }

    console.error('Error processing document in AI service:', error);
    res.status(500).json({ 
      message: 'Failed to process document with AI service', 
      error: error.message || 'Unknown error'
    });
  }
});

export default router;
