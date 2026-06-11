import { Router, Request, Response } from 'express';
import { generateText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { AppDocument, AnalysisResult } from '../models/schema';

const router = Router();
const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

router.post('/analyze', async (req: Request, res: Response) => {
  try {
    const { documentId, language = 'en' } = req.body;
    const userId = (req as any).auth?.userId || "mock_user_123";

    const document = await AppDocument.findOne({ _id: documentId, userId });
    if (!document || !document.analysisId) {
      return res.status(404).json({ error: 'Document or analysis not found' });
    }

    const analysisObj = await AnalysisResult.findById(document.analysisId);
    if (!analysisObj) {
      return res.status(404).json({ error: 'Analysis details not found' });
    }

    const contextText = analysisObj.extractedData;

    const languageMap: Record<string, string> = {
      en: "English",
      hi: "Hindi (हिंदी)",
      gu: "Gujarati (ગુજરાતી)"
    };
    const targetLang = languageMap[language as string] || "English";

    if (!process.env.GROQ_API_KEY) {
      // Mock Data if API key is missing
      const mockScore = 85;
      const status = 'WARNING';
      let detectedIssues = [
        { id: 1, type: 'Missing Disclosure', clause: 'Processing fee structure not fully elaborated.', severity: 'Medium' },
        { id: 2, type: 'Excessive Penalty', clause: 'Late payment fee of 3% per month.', severity: 'High' }
      ];
      let passedChecks = ['Standard RBI Floating Rate Benchmark used.', 'Grievance redressal officer contact provided.'];
      
      if (language === 'hi') {
        detectedIssues = [
          { id: 1, type: 'लापता प्रकटीकरण', clause: 'प्रसंस्करण शुल्क संरचना पूरी तरह से विस्तृत नहीं है।', severity: 'मध्यम' },
          { id: 2, type: 'अत्यधिक जुर्माना', clause: 'प्रति माह 3% का विलंब शुल्क।', severity: 'उच्च' }
        ];
        passedChecks = ['मानक RBI फ्लोटिंग रेट बेंचमार्क का उपयोग किया गया है।', 'शिकायत निवारण अधिकारी का संपर्क प्रदान किया गया है।'];
      } else if (language === 'gu') {
        detectedIssues = [
          { id: 1, type: 'ગુમ થયેલ જાહેરાત', clause: 'પ્રોસેસિંગ ફીનું માળખું સંપૂર્ણ રીતે વિસ્તૃત નથી.', severity: 'મધ્યમ' },
          { id: 2, type: 'વધુ પડતો દંડ', clause: 'દર મહિને 3% ની લેટ પેમેન્ટ ફી.', severity: 'ઉચ્ચ' }
        ];
        passedChecks = ['પ્રમાણભૂત આરબીઆઈ ફ્લોટિંગ રેટ બેન્ચમાર્કનો ઉપયોગ થાય છે.', 'ફરિયાદ નિવારણ અધિકારીનો સંપર્ક આપવામાં આવ્યો છે.'];
      }

      return res.json({ status, score: mockScore, detectedIssues, passedChecks });
    }

    const systemPrompt = `You are a strict Reserve Bank of India (RBI) compliance auditor. 
    Analyze the following extracted loan document text and determine if it complies with RBI guidelines.
    
    IMPORTANT RULES:
    1. EXPLAIN EVERYTHING IN EXTREMELY SIMPLE, LAYMAN TERMS. A 10-year-old should understand the issues.
    2. THE ENTIRE RESPONSE MUST BE IN ${targetLang}.
    3. Return ONLY a valid JSON object matching this exact schema:
    {
      "status": "PASS" or "WARNING" or "REVIEW REQUIRED",
      "score": <number between 0-100>,
      "detectedIssues": [
        { "id": <number>, "type": "<simple issue name>", "clause": "<simple explanation of what is wrong>", "severity": "Low|Medium|High" }
      ],
      "passedChecks": [
        "<simple explanation of a good clause>"
      ]
    }
    
    DOCUMENT TEXT:
    ${contextText}`;

    const result = await generateText({
      model: groq('llama-3.3-70b-versatile'),
      system: systemPrompt,
      prompt: "Generate the JSON compliance report based on the document text.",
    });

    let jsonStr = result.text.trim();
    const jsonMatch = jsonStr.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    } else {
      const startIdx = jsonStr.indexOf('{');
      const endIdx = jsonStr.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1) {
        jsonStr = jsonStr.substring(startIdx, endIdx + 1);
      }
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error("Failed to parse LLM JSON output", jsonStr);
      return res.status(500).json({ error: 'AI failed to return valid JSON format' });
    }

    res.json(parsedResult);
  } catch (error: any) {
    console.error('Compliance error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
