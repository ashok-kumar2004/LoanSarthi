import { Router, Request, Response } from 'express';
import { streamText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import axios from 'axios';
import { User, ChatSession, ChatMessage } from '../models/schema';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId || "mock_user_123";
    const { messages, sessionId: providedSessionId, language = 'en' } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const latestMessage = messages[messages.length - 1];

    // Ensure the user exists in the DB
    let userRecord = await User.findOne({ _id: userId });
    if (!userRecord) {
      userRecord = await User.create({
        _id: userId,
        email: `${userId}@example.com`,
      });
    }

    // Find or create session
    let sessionId = providedSessionId;
    if (!sessionId) {
      const newSession = await ChatSession.create({
        userId,
        title: latestMessage.content.substring(0, 50) + "..."
      });
      sessionId = newSession._id.toString();
    }

    // Save user message
    await ChatMessage.create({
      sessionId,
      role: 'user',
      content: latestMessage.content
    });

    // Fetch relevant context from Python Vector DB
    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
    let contextText = "";
    let topChunks: string[] = [];
    
    try {
      const queryResponse = await axios.post(`${AI_SERVICE_URL}/api/v1/query-vector-db`, {
        query: latestMessage.content,
        document_id: "latest_document"
      });
      contextText = queryResponse.data.context;
      if (contextText) {
        topChunks = contextText.split('\n\n').filter((c: string) => c.trim().length > 0);
      } else {
        topChunks = ["No relevant document context found."];
      }
    } catch (dbError: any) {
      console.error("Vector DB Query Error:", dbError.response?.data || dbError.message);
      topChunks = ["Warning: Failed to connect to Vector DB for document context."];
      contextText = "No context available due to an error.";
    }

    const languageMap: Record<string, string> = {
      en: "English",
      hi: "Hindi (हिंदी)",
      gu: "Gujarati (ગુજરાતી)",
      auto: "Auto-detect"
    };
    const targetLang = languageMap[language as string] || "English";

    let languageDirective = `CRITICAL: You MUST reply entirely in the following language: ${targetLang}.`;
    if (language === 'auto') {
      languageDirective = `CRITICAL: You MUST reply entirely in whatever language the user is speaking/typing in. If the user speaks Hindi, reply in Hindi. If English, reply in English. Match their language naturally.`;
    }

    const systemPrompt = `You are LoanSarthi AI, a helpful, intelligent financial assistant and consumer advocate.
    Your goal is to help users understand loans, financial concepts, and RBI guidelines, and answer any general finance queries they have.
    
    If the user's question is related to a specific uploaded document, use the provided DOCUMENT CONTEXT below to answer accurately. 
    However, if the question is general or not found in the context, DO NOT say you don't know. Instead, use your broad knowledge of Indian finance, banking, loans, and RBI guidelines to provide a comprehensive, helpful answer. Act like a knowledgeable financial advisor.
    Always be polite, professional, and easy to understand.
    
    ${languageDirective}
    
    DOCUMENT CONTEXT (May be empty or irrelevant for general questions):
    ${contextText}`;

    if (!process.env.GROQ_API_KEY) {
      res.setHeader('x-source-chunks', encodeURIComponent(JSON.stringify(topChunks)));
      res.setHeader('x-chat-session-id', sessionId);
      
      let mockText = `[MOCK AI - API KEY MISSING]\n\nI see you asked: "${latestMessage.content}".\n\nSince the GROQ_API_KEY is not configured on the backend, I cannot generate a real answer. However, based on the document excerpts, I found the following:\n\n${contextText}`;
      if (language === 'hi') {
        mockText = `[MOCK AI - API KEY MISSING]\n\nमैंने देखा आपने पूछा: "${latestMessage.content}".\n\nचूंकि बैकएंड पर GROQ_API_KEY कॉन्फ़िगर नहीं है, इसलिए मैं वास्तविक उत्तर उत्पन्न नहीं कर सकता। हालाँकि, दस्तावेज़ के अंशों के आधार पर, मुझे निम्नलिखित मिला है:\n\n${contextText}`;
      } else if (language === 'gu') {
        mockText = `[MOCK AI - API KEY MISSING]\n\nમેં જોયું કે તમે પૂછ્યું: "${latestMessage.content}".\n\nકારણ કે બેકએન્ડ પર GROQ_API_KEY ગોઠવેલ નથી, હું વાસ્તવિક જવાબ જનરેટ કરી શકતો નથી. જોકે, દસ્તાવેજના અંશોના આધારે, મને નીચે મુજબ મળ્યું છે:\n\n${contextText}`;
      } else if (language === 'auto') {
        mockText = `[MOCK AI - API KEY MISSING]\n\nI see you asked: "${latestMessage.content}".\n\n(Auto-detect language mock response)\n\n${contextText}`;
      }
      
      await ChatMessage.create({
        sessionId,
        role: 'assistant',
        content: mockText
      });
      
      const mockResponse = `0:"${mockText.replace(/\n/g, '\\n').replace(/"/g, '\\"')}"\n`;
      return res.status(200).send(mockResponse);
    }

    const groq = createGroq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const result = await streamText({
      model: groq('llama-3.1-8b-instant'),
      system: systemPrompt,
      messages: messages,
      onFinish: async ({ text }) => {
        try {
          await ChatMessage.create({
            sessionId,
            role: 'assistant',
            content: text
          });
        } catch (dbErr) {
          console.error("Failed to save assistant msg to DB", dbErr);
        }
      }
    });

    res.setHeader('x-source-chunks', encodeURIComponent(JSON.stringify(topChunks)));
    res.setHeader('x-chat-session-id', sessionId);
    
    // @ts-ignore
    result.pipeUIMessageStreamToResponse(res);

  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId || "mock_user_123";
    const sessions = await ChatSession.find({ userId: userId }).sort({ createdAt: -1 });
    res.json({ sessions });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/sessions/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId || "mock_user_123";
    const session = await ChatSession.findOne({ _id: req.params.id, userId: userId });
    
    if (!session) return res.status(404).json({ error: "Session not found" });
    
    const messages = await ChatMessage.find({ sessionId: session._id }).sort({ createdAt: 1 });
    
    res.json({ 
      session: {
        ...session.toObject(),
        messages: messages
      } 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
