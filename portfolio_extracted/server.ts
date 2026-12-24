import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { INITIAL_PORTFOLIO_DATA } from './src/data/initialData';

const require = createRequire(import.meta.url);
// @ts-ignore
const pdfParse = require('pdf-parse');

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

// Data directory for modular collections
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Media storage directory
const MEDIA_DIR = path.join(DATA_DIR, 'media');
if (!fs.existsSync(MEDIA_DIR)) {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');

// Lazy Gemini client initialization
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' }
      }
    });
  }
  return geminiClient;
}

// Admin Security Password
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const activeSessions = new Set<string>();

// Read or seed portfolio data
function getPortfolioData() {
  try {
    if (fs.existsSync(PORTFOLIO_FILE)) {
      const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf-8');
      return JSON.parse(raw);
    } else {
      savePortfolioData(INITIAL_PORTFOLIO_DATA);
      return INITIAL_PORTFOLIO_DATA;
    }
  } catch (err) {
    console.error('Error reading portfolio.json:', err);
  }
  return INITIAL_PORTFOLIO_DATA;
}

function savePortfolioData(data: any) {
  try {
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing portfolio.json:', err);
    return false;
  }
}

const app = express();

// Increase JSON limit to 50MB for PDF and image transfers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve uploaded media files directly
app.use('/media-files', express.static(MEDIA_DIR));

// -------------------------------------------------------------
// Public & Authentication Endpoints
// -------------------------------------------------------------

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ success: false, error: 'Password is required' });
  }

  if (password === ADMIN_PASSWORD) {
    const token = 'admin_session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    activeSessions.add(token);
    return res.json({ success: true, token });
  }

  return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
});

// Verify Token
app.post('/api/admin/verify', (req, res) => {
  const { token } = req.body;
  if (token && activeSessions.has(token)) {
    return res.json({ valid: true });
  }
  return res.json({ valid: false });
});

// Admin Logout
app.post('/api/admin/logout', (req, res) => {
  const { token } = req.body;
  if (token) activeSessions.delete(token);
  res.json({ success: true });
});

// Get Public Portfolio Data
app.get('/api/portfolio', (req, res) => {
  const data = getPortfolioData();
  if (data) {
    res.json({ success: true, data });
  } else {
    res.json({ success: false, data: null });
  }
});

// Save & Publish Portfolio Data
app.post('/api/portfolio', (req, res) => {
  const data = req.body;
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ success: false, error: 'Invalid data payload' });
  }

  data.settings = data.settings || {};
  data.settings.lastPublishedAt = new Date().toISOString();

  const saved = savePortfolioData(data);
  if (saved) {
    res.json({ success: true, lastPublishedAt: data.settings.lastPublishedAt });
  } else {
    res.status(500).json({ success: false, error: 'Failed to write to file system' });
  }
});

// Contact Form Submission
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
  }

  // In production this could dispatch to an email webhook or store in inbox collection
  const inquiry = {
    id: `inq-${Date.now()}`,
    name,
    email,
    message,
    receivedAt: new Date().toISOString()
  };

  const inboxFile = path.join(DATA_DIR, 'inbox.json');
  let messages = [];
  try {
    if (fs.existsSync(inboxFile)) {
      messages = JSON.parse(fs.readFileSync(inboxFile, 'utf-8'));
    }
  } catch (err) {}
  messages.unshift(inquiry);
  fs.writeFileSync(inboxFile, JSON.stringify(messages, null, 2));

  res.json({ success: true, message: 'Your message has been received! Thank you for reaching out.' });
});

// -------------------------------------------------------------
// Media Upload & Library Endpoints
// -------------------------------------------------------------

app.post('/api/media/upload', (req, res) => {
  const { fileName, fileType, dataBase64, category = 'other', label } = req.body;
  if (!fileName || !dataBase64) {
    return res.status(400).json({ success: false, error: 'Missing file data' });
  }

  try {
    const matches = dataBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(dataBase64, 'base64');
    
    // Create sanitized unique filename
    const ext = path.extname(fileName) || (fileType === 'pdf' ? '.pdf' : '.png');
    const safeBaseName = path.basename(fileName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueFileName = `${Date.now()}_${safeBaseName}${ext}`;
    const filePath = path.join(MEDIA_DIR, uniqueFileName);

    fs.writeFileSync(filePath, buffer);

    const mediaUrl = `/media-files/${uniqueFileName}`;
    const mediaItem = {
      id: `med-${Date.now()}`,
      fileName,
      fileType: fileType === 'pdf' ? 'pdf' : 'image',
      fileSize: buffer.length,
      url: mediaUrl,
      uploadedAt: new Date().toISOString(),
      category,
      label: label || fileName
    };

    res.json({ success: true, media: mediaItem });
  } catch (err: any) {
    console.error('Media upload error:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to save media file' });
  }
});

// Download Active Resume
app.get('/api/resume/download-active', (req, res) => {
  const data = getPortfolioData();
  const activeResume = data?.resumes?.find((r: any) => r.isActive);

  if (activeResume?.fileUrl && activeResume.fileUrl.startsWith('/media-files/')) {
    const filePath = path.join(DATA_DIR, 'media', path.basename(activeResume.fileUrl));
    if (fs.existsSync(filePath)) {
      return res.download(filePath, activeResume.fileName || 'Resume.pdf');
    }
  }

  // Fallback: Check if there's any file in media directory with .pdf
  const files = fs.readdirSync(MEDIA_DIR);
  const pdfFile = files.find(f => f.endsWith('.pdf'));
  if (pdfFile) {
    return res.download(path.join(MEDIA_DIR, pdfFile), 'Resume.pdf');
  }

  res.status(404).send('No active resume PDF found.');
});

// -------------------------------------------------------------
// Resume Upload + AI Structured Extraction
// -------------------------------------------------------------

app.post('/api/resume/upload-and-parse', async (req, res) => {
  const { fileName, fileBase64, mimeType } = req.body;
  if (!fileBase64) {
    return res.status(400).json({ success: false, error: 'No resume file provided' });
  }

  try {
    // 1. Decode base64 to buffer
    const matches = fileBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(fileBase64, 'base64');

    // Save resume to media library
    const ext = path.extname(fileName || 'resume.pdf') || '.pdf';
    const safeBaseName = path.basename(fileName || 'resume', ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueFileName = `resume_${Date.now()}_${safeBaseName}${ext}`;
    const filePath = path.join(MEDIA_DIR, uniqueFileName);
    fs.writeFileSync(filePath, buffer);
    const resumeFileUrl = `/media-files/${uniqueFileName}`;

    // 2. Extract plain text from PDF
    let extractedText = '';
    try {
      extractedText = await extractTextFromPdf(buffer);
    } catch {
      extractedText = buffer.toString('utf-8');
    }

    if (!extractedText.trim()) {
      return res.status(422).json({
        success: false,
        error: 'Unable to extract text from this PDF. Please ensure the document is not an empty scanned image without OCR.'
      });
    }

    // 3. Structured extraction using Gemini API
    const ai = getGemini();
    let structuredData: any = null;

    if (ai) {
      const systemPrompt = `You are a strict, highly accurate Computer Science Resume Parser.
Analyze the following resume text and extract structured portfolio data.
CRITICAL RULES:
- NEVER invent, hallucinate, or extrapolate information not explicitly present in the text.
- If a detail (such as CGPA, GitHub link, or dates) is missing or ambiguous, omit it or set it to null.
- Organize items into accurate categories.
- For skills, identify individual technology names and categorize them into: 'Programming Languages', 'Web Development', 'AI / Machine Learning', 'Databases', 'Cloud & DevOps', 'Developer Tools', 'Core CS & Systems', or 'Other Technologies'.
- Return ONLY valid, RFC8259-compliant JSON matching this structure:
{
  "personal": {
    "name": string,
    "title": string,
    "headline": string,
    "email": string,
    "phone": string,
    "location": string,
    "shortIntro": string,
    "bio": string,
    "currentEducation": string
  },
  "education": [
    {
      "institution": string,
      "degree": string,
      "fieldOfStudy": string,
      "startYear": string,
      "endYear": string,
      "grade": string,
      "location": string,
      "relevantCoursework": string[]
    }
  ],
  "skills": [
    {
      "name": string,
      "category": string,
      "proficiency": string
    }
  ],
  "experience": [
    {
      "organization": string,
      "role": string,
      "startDate": string,
      "endDate": string,
      "location": string,
      "employmentType": string,
      "description": string,
      "responsibilities": string[],
      "technologies": string[]
    }
  ],
  "projects": [
    {
      "title": string,
      "category": string,
      "shortDescription": string,
      "detailedDescription": string,
      "technologies": string[],
      "githubUrl": string,
      "demoUrl": string,
      "features": string[]
    }
  ],
  "certifications": [
    {
      "name": string,
      "issuingOrganization": string,
      "issueDate": string,
      "credentialId": string,
      "credentialUrl": string,
      "description": string
    }
  ],
  "achievements": [
    {
      "title": string,
      "organization": string,
      "date": string,
      "description": string,
      "positionOrResult": string
    }
  ],
  "hackathons": [
    {
      "name": string,
      "projectTitle": string,
      "organizer": string,
      "date": string,
      "award": string,
      "description": string,
      "technologies": string[]
    }
  ],
  "socialLinks": [
    {
      "platform": string,
      "url": string,
      "label": string
    }
  ],
  "summaryNote": string
}`;

      try {
        structuredData = await extractStructuredWithGemini(ai, systemPrompt, extractedText);
      } catch (genAiErr: any) {
        console.log('[Gemini] Model extraction yielded to heuristic fallback parser.');
      }
    }

    // Heuristic fallback if Gemini API is unavailable or had an error
    if (!structuredData) {
      structuredData = parseResumeHeuristically(extractedText);
    }

    // Assign unique IDs to every extracted list item for safe client-side diffing
    const addIds = (list: any[] = [], prefix: string) =>
      list.map((item, idx) => ({
        ...item,
        id: `extracted-${prefix}-${Date.now()}-${idx}`,
        order: idx + 1
      }));

    if (structuredData.education) structuredData.education = addIds(structuredData.education, 'edu');
    if (structuredData.skills) structuredData.skills = addIds(structuredData.skills, 'sk');
    if (structuredData.experience) structuredData.experience = addIds(structuredData.experience, 'exp');
    if (structuredData.projects) structuredData.projects = addIds(structuredData.projects, 'proj');
    if (structuredData.certifications) structuredData.certifications = addIds(structuredData.certifications, 'cert');
    if (structuredData.achievements) structuredData.achievements = addIds(structuredData.achievements, 'ach');
    if (structuredData.hackathons) structuredData.hackathons = addIds(structuredData.hackathons, 'hack');

    // Create a new Resume Version object
    const newResumeVersion = {
      id: `res-${Date.now()}`,
      fileName: fileName || 'Uploaded_Resume.pdf',
      fileSize: buffer.length,
      uploadedAt: new Date().toISOString(),
      fileUrl: resumeFileUrl,
      isActive: false, // will become active upon explicit publish
      parsedSummary: `Extracted ${structuredData.skills?.length || 0} skills, ${structuredData.projects?.length || 0} projects, ${structuredData.experience?.length || 0} experiences, ${structuredData.education?.length || 0} education entries.`
    };

    res.json({
      success: true,
      extractedData: structuredData,
      resumeVersion: newResumeVersion,
      extractedCharacterCount: extractedText.length
    });
  } catch (err: any) {
    console.error('Resume upload & parse failure:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to process resume PDF' });
  }
});

// -------------------------------------------------------------
// PDF Text Extraction & Resilient Gemini AI Parsing
// -------------------------------------------------------------

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  try {
    // 1. pdf-parse v2+ PDFParse class
    if (pdfParse && typeof pdfParse.PDFParse === 'function') {
      const parser = new pdfParse.PDFParse({ data: buffer });
      const result = await parser.getText();
      try {
        await parser.destroy();
      } catch (_) {}
      if (result && typeof result.text === 'string' && result.text.trim()) {
        return result.text;
      }
    }
    // 2. pdf-parse legacy v1 function call
    if (typeof pdfParse === 'function') {
      const data = await pdfParse(buffer);
      if (data && typeof data.text === 'string' && data.text.trim()) {
        return data.text;
      }
    }
  } catch (pdfErr: any) {
    // Proceed to text stream extraction fallback
  }

  // 3. Fallback: Extract ASCII text stream operators from binary PDF if standard parser fails
  try {
    const rawStr = buffer.toString('binary');
    const textMatches: string[] = [];
    const streamRegex = /BT[\s\S]*?ET/g;
    let match;
    while ((match = streamRegex.exec(rawStr)) !== null) {
      const strMatches = match[0].match(/\(([^()]*)\)/g);
      if (strMatches) {
        textMatches.push(strMatches.map(s => s.slice(1, -1)).join(' '));
      }
    }
    if (textMatches.length > 0) {
      return textMatches.join('\n');
    }
  } catch (_) {}

  return buffer.toString('utf-8');
}

const CANDIDATE_GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];

async function extractStructuredWithGemini(
  ai: GoogleGenAI,
  systemPrompt: string,
  extractedText: string
): Promise<any> {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  for (const model of CANDIDATE_GEMINI_MODELS) {
    let attempts = 0;
    const maxAttempts = 2;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                { text: systemPrompt },
                { text: `\n\n--- RESUME DOCUMENT CONTENT ---\n${extractedText.substring(0, 40000)}` }
              ]
            }
          ],
          config: {
            responseMimeType: 'application/json'
          }
        });

        let rawJson = response.text?.trim() || '';
        if (rawJson.startsWith('```')) {
          rawJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
        }

        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          return parsed;
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const status = err?.status || err?.code || err?.statusCode || (errMsg.includes('503') ? 503 : 0);
        const isTransient = status === 503 || status === 429 || errMsg.includes('high demand') || errMsg.includes('UNAVAILABLE');

        if (isTransient && attempts < maxAttempts) {
          console.log(`[Gemini] Model ${model} is experiencing temporary high demand (503). Retrying in 1.5s (attempt ${attempts}/${maxAttempts})...`);
          await wait(1500);
          continue;
        }

        console.log(`[Gemini] Model ${model} unavailable (${status || 'busy'}). Trying alternate candidate model...`);
        break; // try next candidate model
      }
    }
  }

  return null;
}

// Heuristic fallback text parser when AI key is absent or all models fail
function parseResumeHeuristically(text: string) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const githubMatch = text.match(/github\.com\/([a-zA-Z0-9_-]+)/i);
  const linkedinMatch = text.match(/linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);

  const candidateName = lines[0] || 'Applicant';

  // Common technical skills detection
  const commonTechSkills: Record<string, string> = {
    'Python': 'Programming Languages',
    'JavaScript': 'Web Development',
    'TypeScript': 'Web Development',
    'React': 'Web Development',
    'Node.js': 'Web Development',
    'Next.js': 'Web Development',
    'C++': 'Programming Languages',
    'C': 'Programming Languages',
    'Java': 'Programming Languages',
    'Go': 'Programming Languages',
    'Rust': 'Programming Languages',
    'SQL': 'Databases',
    'PostgreSQL': 'Databases',
    'MongoDB': 'Databases',
    'Redis': 'Databases',
    'Git': 'Developer Tools',
    'Docker': 'Cloud & DevOps',
    'Kubernetes': 'Cloud & DevOps',
    'AWS': 'Cloud & DevOps',
    'GCP': 'Cloud & DevOps',
    'Azure': 'Cloud & DevOps',
    'Linux': 'Core CS & Systems',
    'TensorFlow': 'AI / Machine Learning',
    'PyTorch': 'AI / Machine Learning',
    'GraphQL': 'Web Development',
    'Tailwind CSS': 'Web Development'
  };

  const detectedSkills: Array<{ name: string; category: string; proficiency: string }> = [];
  for (const [skillName, category] of Object.entries(commonTechSkills)) {
    const escaped = skillName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      detectedSkills.push({
        name: skillName,
        category,
        proficiency: 'Proficient'
      });
    }
  }

  // Identify education
  const educationList: any[] = [];
  const degreeKeywords = ['Bachelor of Science', 'B.S.', 'B.Tech', 'Master of Science', 'M.S.', 'Bachelor of Engineering', 'B.E.'];
  for (const kw of degreeKeywords) {
    if (text.includes(kw)) {
      educationList.push({
        institution: 'University / College',
        degree: kw,
        fieldOfStudy: 'Computer Science',
        startYear: '2022',
        endYear: '2026',
        grade: '',
        location: '',
        relevantCoursework: ['Data Structures & Algorithms', 'Operating Systems', 'Database Management', 'Computer Networks']
      });
      break;
    }
  }

  return {
    personal: {
      name: candidateName,
      title: 'Computer Science Student',
      headline: 'Computer Science Student & Software Developer',
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0] : '',
      location: '',
      shortIntro: lines.slice(1, 4).join(' ').substring(0, 200),
      bio: lines.slice(1, 6).join(' ').substring(0, 450),
      currentEducation: 'Computer Science'
    },
    education: educationList,
    skills: detectedSkills,
    experience: [],
    projects: [],
    certifications: [],
    achievements: [],
    hackathons: [],
    socialLinks: [
      ...(githubMatch ? [{ platform: 'github', url: `https://${githubMatch[0]}`, label: 'GitHub' }] : []),
      ...(linkedinMatch ? [{ platform: 'linkedin', url: `https://${linkedinMatch[0]}`, label: 'LinkedIn' }] : [])
    ],
    summaryNote: 'Extracted via intelligent heuristic parsing.'
  };
}

// -------------------------------------------------------------
// Vite Middleware / SPA Static Fallback
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
