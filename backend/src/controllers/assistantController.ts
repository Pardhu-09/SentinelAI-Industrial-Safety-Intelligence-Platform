import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { isFallbackDB, fallbackChats } from '../config/db';
import AIChatModel from '../models/AIChat';
import fs from 'fs';
import axios from 'axios';

// Rule-based security analyzer (Offline / Fallback Heuristics Engine)
const fallbackSecurityAnalysis = (text: string): any => {
  const lowercase = text.toLowerCase();
  let reply = "Greetings. I've audited the details of this scenario. There are multiple suspicious factors indicating an online scam attempt.";
  let scamDetected = false;
  let scamType = "None";
  let riskLevel = "LOW";
  let confidence = 50;
  const redFlags: string[] = [];
  const recommendedActions: string[] = [
    "Verify the sender's identity through official channels.",
    "Do not click on links, download attachments, or share OTPs.",
    "Report this encounter to the national cybercrime portal."
  ];
  let explanation = "The details provided do not match known high-risk digital arrest or phishing structures, but caution is highly recommended.";

  if (lowercase.includes('cbi') || lowercase.includes('police') || lowercase.includes('arrest') || lowercase.includes('court') || lowercase.includes('confinement') || lowercase.includes('customs') || lowercase.includes('police station')) {
    scamDetected = true;
    scamType = "Digital Arrest Scam";
    riskLevel = "CRITICAL";
    confidence = 94;
    redFlags.push("Fake government official impersonation", "Arrest coercion threats", "Digital custody confinement");
    reply = "WARNING: This is a classic Digital Arrest Scam. Real Indian law enforcement, CBI, customs, or court officials will NEVER place you under 'digital custody' on webcam, issue arrest warrants via WhatsApp, or ask for refundable deposit clearings.";
    explanation = "Scammers pretend to be government police officers, CBI agents, or customs agents. They show fake badges, credentials, and tell you that you are linked to a drug trafficking or money laundering case, demanding you stay on camera.";
    recommendedActions.unshift("Disconnect immediately and block the caller on WhatsApp/video channels.", "Never show your Aadhaar card or share webcam feeds with strangers.");
  } else if (lowercase.includes('otp') || lowercase.includes('verification') || lowercase.includes('bank') || lowercase.includes('update kyc') || lowercase.includes('kyc') || lowercase.includes('card block') || lowercase.includes('sbi') || lowercase.includes('hdfc')) {
    scamDetected = true;
    scamType = "Banking KYC Scam";
    riskLevel = "HIGH";
    confidence = 88;
    redFlags.push("Urgent account suspension warnings", "Sensitive credential demands", "OTP sharing requests");
    reply = "WARNING: Suspicious banking request. Banks will never ask you to verify passwords, ATM PINs, or share OTPs over the phone or via SMS/WhatsApp links.";
    explanation = "The contact claims your account will be frozen or card will be blocked unless you verify your credentials or update your KYC details immediately.";
    recommendedActions.unshift("Do not share OTPs, PINs, or credentials.", "Contact your official bank branch directly to verify account status.");
  } else if (lowercase.includes('http') || lowercase.includes('.com') || lowercase.includes('.net') || lowercase.includes('.org') || lowercase.includes('.xyz') || lowercase.includes('.info') || lowercase.includes('link') || lowercase.includes('click')) {
    scamDetected = true;
    scamType = "Phishing / Suspicious URL Link";
    riskLevel = "HIGH";
    confidence = 85;
    redFlags.push("Suspicious short URL domain", "Urgent warning messages", "Redirection to copycat login page");
    reply = "WARNING: Suspicious link check. Phishing domains mimic official portals to harvest banking login IDs, credentials, or inject malware.";
    explanation = "The URL is hosted on an unverified domain attempting to copy login pages of well-known platforms.";
    recommendedActions.unshift("Do not click or input any information on the linked webpage.", "Use tools like Virustotal or a domain lookup to check domain registration date.");
  } else if (lowercase.includes('win') || lowercase.includes('prize') || lowercase.includes('lottery') || lowercase.includes('crore') || lowercase.includes('lucky draw') || lowercase.includes('kbc')) {
    scamDetected = true;
    scamType = "Lottery / Prize Scam";
    riskLevel = "HIGH";
    confidence = 90;
    redFlags.push("Unexpected cash awards promises", "Upfront registration or customs tax demand", "Impersonating famous brands");
    reply = "WARNING: This is a lottery/KBC scam. Never pay money upfront to claim a prize.";
    explanation = "Scammers claim you have won a lottery or lucky draw (e.g. from KBC or Tata) and demand a small processing fee/registration fee to release the funds.";
    recommendedActions.unshift("Ignore and block the sender.", "Never send any processing fees to claim unexpected awards.");
  } else if (lowercase.includes('job') || lowercase.includes('part-time') || lowercase.includes('earn money') || lowercase.includes('telegram task') || lowercase.includes('like youtube videos')) {
    scamDetected = true;
    scamType = "Part-Time Task Scam";
    riskLevel = "HIGH";
    confidence = 87;
    redFlags.push("High earnings for simple tasks promise", "Requirement to deposit funds for VIP levels", "Managed via Telegram groups");
    reply = "WARNING: Highly suspicious part-time job offer. No legitimate business will demand you pay money or deposit funds to unlock tasks or withdraw earnings.";
    explanation = "Scammers promise you income for liking videos or doing tasks, and then demand you buy 'prepaid tasks' to unlock higher commissions.";
    recommendedActions.unshift("Block the recruiter immediately.", "Never transfer money to get a job or perform tasks.");
  }

  return {
    reply,
    scamDetected,
    scamType,
    riskLevel,
    confidence,
    redFlags,
    explanation,
    recommendedActions
  };
};

export const chatWithCoordinator = async (req: AuthRequest, res: Response) => {
  const { message, chatId } = req.body;
  const file = req.file;
  const userId = req.user?.id || 'demo-user';

  if (!message && !file) {
    return res.status(400).json({ message: 'A message string or a file attachment is required.' });
  }

  try {
    let fileContentBase64 = '';
    let fileMimeType = '';
    let fileText = '';

    // 1. Handle optional file upload
    if (file) {
      const filePath = file.path;
      fileMimeType = file.mimetype;
      const fileBuffer = fs.readFileSync(filePath);
      
      if (fileMimeType.startsWith('text/')) {
        fileText = fileBuffer.toString('utf-8');
      } else {
        fileContentBase64 = fileBuffer.toString('base64');
      }
    }

    // 2. Fetch Chat History context if continuing an existing conversation
    let activeChat: any = null;
    let chatHistoryText = '';

    if (chatId) {
      if (isFallbackDB) {
        activeChat = await fallbackChats.findById(chatId);
      } else {
        activeChat = await AIChatModel.findById(chatId);
      }
    }

    if (activeChat && activeChat.user === userId) {
      chatHistoryText = activeChat.messages
        .slice(-8) // Send last 8 messages for context window
        .map((m: any) => `${m.role === 'user' ? 'User' : 'Security Coordinator'}: ${m.content}`)
        .join('\n');
    }

    // 3. Perform AI analysis using Gemini
    let assessment: any = null;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const contents: any[] = [];
        
        let systemPrompt = `You are SENTINEL AI Security Coordinator, a cybersecurity assistant expert in digital arrest scams, phishing, social engineering, KYC scams, part-time jobs, and bank fraud.
        Analyze user messages, URLs, or documents and diagnose threats. 
        Return a raw valid JSON object matching this schema:
        {
          "reply": "string (direct, reassuring security advice to the user)",
          "scamDetected": true/false,
          "scamType": "string (None or the detected category)",
          "riskLevel": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
          "confidence": number (between 0 and 100),
          "redFlags": ["string", ...],
          "explanation": "string (clear reason why this is suspicious or safe)",
          "recommendedActions": ["string", ...]
        }
        Return ONLY this raw JSON object, without code blocks (like \`\`\`json) or extra text. Make sure JSON is correct.`;

        if (chatHistoryText) {
          systemPrompt += `\n\nPrevious conversation history:\n${chatHistoryText}`;
        }

        const userPrompt = `User Input: ${message || 'Analyzing attached document...'} ${fileText ? `\nFile Content:\n${fileText}` : ''}`;
        
        const parts: any[] = [{ text: `${systemPrompt}\n\n${userPrompt}` }];

        if (fileContentBase64 && fileMimeType) {
          parts.push({
            inlineData: {
              mimeType: fileMimeType,
              data: fileContentBase64
            }
          });
        }

        contents.push({ parts });

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          { contents }
        );

        let replyText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        replyText = replyText.replace(/```json/g, '').replace(/```/g, '').trim();
        assessment = JSON.parse(replyText);
      } catch (err) {
        console.error('Gemini call error, falling back to heuristics:', err);
      }
    }

    // Heuristics Fallback if Gemini fails or is missing
    if (!assessment) {
      const combinedInput = `${message || ''} ${fileText || ''} ${file ? file.originalname : ''}`;
      assessment = fallbackSecurityAnalysis(combinedInput);
    }

    // 4. Save Chat to Database
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { role: 'user' as const, content: message || `Uploaded file: ${file?.originalname || 'document'}`, timestamp };
    
    // We stringify the assessment for the chat display so the user gets a readable format
    const aiTextContent = JSON.stringify(assessment);
    const aiMsg = { role: 'ai' as const, content: aiTextContent, timestamp };

    if (activeChat && activeChat.user === userId) {
      // Append messages to active chat
      activeChat.messages.push(userMsg, aiMsg);
      if (isFallbackDB) {
        await fallbackChats.findByIdAndUpdate(activeChat._id, { messages: activeChat.messages });
      } else {
        await activeChat.save();
      }
    } else {
      // Create new chat session
      const newChatData = {
        user: userId,
        messages: [userMsg, aiMsg],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      if (isFallbackDB) {
        activeChat = await fallbackChats.create(newChatData);
      } else {
        activeChat = await AIChatModel.create(newChatData);
      }
    }

    // Return the response alongside chat ID to continue conversation
    res.status(200).json({
      chatId: activeChat._id,
      reply: assessment.reply,
      scamDetected: assessment.scamDetected,
      scamType: assessment.scamType,
      riskLevel: assessment.riskLevel,
      confidence: assessment.confidence,
      redFlags: assessment.redFlags,
      explanation: assessment.explanation,
      recommendedActions: assessment.recommendedActions
    });

  } catch (error: any) {
    console.error('Coordinator chat error:', error);
    res.status(500).json({ message: 'Error processing security assessment', error: error.message });
  }
};

export const getChatHistory = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id || 'demo-user';

  try {
    let chats = [];
    if (isFallbackDB) {
      chats = await fallbackChats.find({ user: userId });
    } else {
      chats = await AIChatModel.find({ user: userId }).sort({ createdAt: -1 });
    }

    // Map to simple session list summaries
    const chatSummaries = chats.map((chat: any) => {
      // Get first user message content as summary label
      const firstUserMsg = chat.messages.find((m: any) => m.role === 'user');
      const label = firstUserMsg ? firstUserMsg.content : 'New Chat Session';
      
      return {
        _id: chat._id,
        label: label.length > 30 ? label.substring(0, 30) + '...' : label,
        createdAt: chat.createdAt
      };
    });

    res.status(200).json(chatSummaries);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching chat history', error: error.message });
  }
};

export const getChatDetails = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id || 'demo-user';

  try {
    let chat = null;
    if (isFallbackDB) {
      chat = await fallbackChats.findById(id);
    } else {
      chat = await AIChatModel.findById(id);
    }

    if (!chat || chat.user !== userId) {
      return res.status(404).json({ message: 'Chat session not found' });
    }

    res.status(200).json(chat);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching chat details', error: error.message });
  }
};

export const deleteChat = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id || 'demo-user';

  try {
    let deleted = false;
    if (isFallbackDB) {
      deleted = await fallbackChats.deleteOne({ _id: id, user: userId });
    } else {
      const result = await AIChatModel.deleteOne({ _id: id, user: userId });
      deleted = result.deletedCount > 0;
    }

    if (!deleted) {
      return res.status(404).json({ message: 'Chat session not found or unauthorized' });
    }

    res.status(200).json({ message: 'Chat session deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting chat session', error: error.message });
  }
};
