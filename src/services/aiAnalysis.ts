import OpenAI from 'openai';
import type { SummaryData, AnalysisProgress } from '@/types/analysis';

// Configure OpenAI client for OpenRouter
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true // Only for demo - use backend in production
});

const AI_MODEL = import.meta.env.VITE_AI_MODEL || 'anthropic/claude-3.5-sonnet';

export async function analyzeDocument(
  text: string, 
  onProgress?: (progress: AnalysisProgress) => void
): Promise<SummaryData> {
  if (!import.meta.env.VITE_OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured. Please add VITE_OPENROUTER_API_KEY to your .env file.');
  }

  if (!text.trim()) {
    throw new Error('No text provided for analysis');
  }

  // Progress tracking
  const updateProgress = (step: string, progress: number, message: string) => {
    onProgress?.({ step, progress, message });
  };

  updateProgress('preprocessing', 10, 'Preprocessing document...');
  
  // Basic document analysis
  const wordCount = text.split(/\s+/).length;
  const estimatedReadTime = Math.ceil(wordCount / 200); // Average reading speed
  
  updateProgress('detecting', 25, 'Detecting document type...');
  const documentType = detectDocumentType(text);
  
  updateProgress('analyzing', 40, 'Analyzing with AI...');
  
  const prompt = `
    You are a legal document analysis expert. Analyze this ${documentType} and provide a comprehensive JSON response with the following structure. Be thorough, accurate, and focus on what users actually need to know in plain English.

    IMPORTANT: Return ONLY valid JSON, no additional text or formatting.

    {
      "title": "Document title or company name + document type",
      "clarityScore": number (0-100, where 100 is perfectly clear and readable),
      "tldrBullets": [
        "5 most important points users need to know, written in plain English",
        "Focus on what actually affects the user",
        "Avoid legal jargon",
        "Be specific about consequences",
        "Include any surprising or hidden clauses"
      ],
      "dataCollection": [
        "List specific types of personal data collected",
        "Include both obvious and hidden data collection",
        "Mention third-party data sharing",
        "Note any tracking or monitoring"
      ],
      "rightsWaived": [
        "Legal rights the user gives up by agreeing",
        "Include arbitration clauses",
        "Class action waivers",
        "Liability limitations",
        "Intellectual property transfers"
      ],
      "permissions": [
        "What the company can do with user data/content",
        "Commercial use rights",
        "Sharing permissions",
        "Account access rights"
      ],
      "redFlags": [
        "Concerning, unusual, or potentially problematic clauses",
        "Vague or overly broad language",
        "Clauses that heavily favor the company",
        "Anything that might surprise users"
      ],
      "protection": [
        "How user data and rights are protected",
        "Security measures mentioned",
        "User control options",
        "Deletion/opt-out rights"
      ]
    }

    Document text: ${text.substring(0, 8000)} ${text.length > 8000 ? '...[truncated]' : ''}
  `;

  try {
    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      messages: [{ 
        role: "user", 
        content: prompt 
      }],
      temperature: 0.3,
      max_tokens: 2000,
    });

    updateProgress('processing', 70, 'Processing AI response...');

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No response from AI model');
    }

    // Clean and parse JSON response
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();
    const aiAnalysis = JSON.parse(cleanedContent);

    updateProgress('calculating', 85, 'Calculating risk assessment...');

    // Calculate clarity score if not provided or seems incorrect
    const calculatedClarityScore = calculateClarityScore(text);
    const clarityScore = aiAnalysis.clarityScore || calculatedClarityScore;

    // Generate risk assessment
    const riskAssessment = assessRisk({
      ...aiAnalysis,
      clarityScore,
      wordCount,
      estimatedReadTime
    });

    updateProgress('finalizing', 100, 'Analysis complete!');

    return {
      ...aiAnalysis,
      documentType,
      clarityScore,
      riskLevel: riskAssessment.level,
      riskAssessment,
      wordCount,
      estimatedReadTime
    };

  } catch (error) {
    console.error('AI Analysis Error:', error);
    
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse AI response. Please try again.');
    }
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        throw new Error('Invalid API key. Please check your OpenRouter configuration.');
      }
      if (error.message.includes('rate limit')) {
        throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      }
      if (error.message.includes('insufficient funds')) {
        throw new Error('Insufficient API credits. Please check your OpenRouter account.');
      }
    }
    
    throw new Error('Analysis failed. Please try again or contact support.');
  }
}

function detectDocumentType(text: string): string {
  const patterns = {
    'Terms of Service': /terms of service|terms of use|user agreement|terms and conditions/i,
    'Privacy Policy': /privacy policy|privacy notice|data protection policy|privacy statement/i,
    'End User License Agreement': /end user license|eula|software license agreement/i,
    'Cookie Policy': /cookie policy|cookie notice|cookie statement/i,
    'Data Processing Agreement': /data processing agreement|dpa|data processing addendum/i,
    'Service Agreement': /service agreement|service contract|professional services/i,
    'Acceptable Use Policy': /acceptable use policy|aup|usage policy/i
  };
  
  for (const [type, pattern] of Object.entries(patterns)) {
    if (pattern.test(text)) return type;
  }
  return 'Legal Document';
}

function calculateClarityScore(text: string): number {
  // Flesch-Kincaid readability score adapted for legal documents
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const syllables = words.reduce((count, word) => count + countSyllables(word), 0);
  
  if (sentences.length === 0 || words.length === 0) return 0;
  
  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = syllables / words.length;
  
  // Modified Flesch-Kincaid for legal documents
  const fleschScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
  
  // Adjust for legal jargon
  const legalJargonPenalty = countLegalJargon(text) * 2;
  const adjustedScore = Math.max(0, Math.min(100, fleschScore - legalJargonPenalty));
  
  return Math.round(adjustedScore);
}

function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  
  const vowels = word.match(/[aeiouy]+/g);
  let syllableCount = vowels ? vowels.length : 1;
  
  if (word.endsWith('e')) syllableCount--;
  if (word.endsWith('le') && word.length > 2) syllableCount++;
  
  return Math.max(1, syllableCount);
}

function countLegalJargon(text: string): number {
  const jargonTerms = [
    'heretofore', 'hereinafter', 'whereas', 'aforementioned', 'notwithstanding',
    'pursuant', 'thereunder', 'hereunder', 'thereof', 'hereof', 'indemnify',
    'covenant', 'waiver', 'severability', 'jurisdiction', 'arbitration'
  ];
  
  const lowerText = text.toLowerCase();
  return jargonTerms.reduce((count, term) => {
    const matches = lowerText.match(new RegExp(term, 'g'));
    return count + (matches ? matches.length : 0);
  }, 0);
}

function assessRisk(summary: Partial<SummaryData>): any {
  let riskScore = 0;
  const factors: string[] = [];
  
  // Analyze rights waived
  const rightsCount = summary.rightsWaived?.length || 0;
  if (rightsCount > 3) {
    riskScore += 25;
    factors.push(`${rightsCount} legal rights waived`);
  }
  
  // Analyze red flags
  const redFlagsCount = summary.redFlags?.length || 0;
  if (redFlagsCount > 2) {
    riskScore += 30;
    factors.push(`${redFlagsCount} concerning clauses identified`);
  }
  
  // Analyze data collection
  const dataTypesCount = summary.dataCollection?.length || 0;
  if (dataTypesCount > 5) {
    riskScore += 20;
    factors.push(`Extensive data collection (${dataTypesCount} types)`);
  }
  
  // Analyze clarity score
  const clarityScore = summary.clarityScore || 50;
  if (clarityScore < 40) {
    riskScore += 15;
    factors.push('Document is difficult to understand');
  }
  
  // Determine risk level
  let level: 'low' | 'medium' | 'high';
  if (riskScore >= 60) level = 'high';
  else if (riskScore >= 30) level = 'medium';
  else level = 'low';
  
  // Generate recommendation
  const recommendation = generateRecommendation(level, riskScore, factors);
  
  return {
    level,
    score: riskScore,
    factors,
    recommendation
  };
}

function generateRecommendation(level: string, score: number, factors: string[]): string {
  switch (level) {
    case 'high':
      return 'Consider carefully before accepting. This document contains several concerning clauses that significantly limit your rights. You may want to seek legal advice or look for alternatives.';
    case 'medium':
      return 'Review the highlighted concerns before accepting. While not extremely risky, there are some clauses that limit your rights or privacy.';
    case 'low':
      return 'This document appears relatively standard with reasonable terms. However, always read the full document before accepting.';
    default:
      return 'Unable to assess risk level. Please review the document carefully.';
  }
}