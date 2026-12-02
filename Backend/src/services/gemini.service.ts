import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const MODEL = "gemini-2.5-flash";

// Analyze resume
export const analyzeResume = async (
  resumeText: string,
  jobRole: string,
  jobDescription: string,
) => {
  const prompt = `
You are an expert ATS resume analyzer and technical recruiter.

Analyze the following resume for the target job role.

JOB ROLE:
${jobRole}

JOB DESCRIPTION:
${jobDescription || "Not provided"}

RESUME:
${resumeText}

Return ONLY valid JSON in this format:

{
  "atsScore": 75,
  "jobMatchPercentage": 70,
  "summary": "Overall resume assessment",
  "strengths": ["Strong React knowledge"],
  "weaknesses": ["Missing deployment experience"],
  "matchedSkills": ["JavaScript", "React"],
  "missingSkills": ["Docker", "AWS"],
  "sectionScores": {
    "skills": 80,
    "experience": 70,
    "projects": 85,
    "education": 90
  },
  "suggestions": [
    "Improve project descriptions",
    "Add measurable achievements"
  ]
}

Rules:
- ATS score must be an integer between 0 and 100.
- Do not invent qualifications or skills.
- Distinguish missing skills from skills that are simply not mentioned.
- Evaluate honestly.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  return JSON.parse(response.text || "{}");
};

// Improve resume
export const improveResume = async (resumeText: string) => {
  const prompt = `
You are a professional resume writer.

Analyze the following resume and suggest improvements.

RESUME:
${resumeText}

Return valid JSON:

{
  "professionalSummary": "Improved professional summary",
  "improvements": [
    {
      "section": "Projects",
      "original": "Original text",
      "improved": "Improved text",
      "reason": "Why this is better"
    }
  ],
  "keywords": ["React", "Node.js", "MongoDB"]
}

Do not invent experience, achievements, or qualifications.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.3,
    },
  });

  return JSON.parse(response.text || "{}");
};

// Generate interview questions
export const generateInterviewQuestions = async (
  resumeText: string,
  jobRole: string,
) => {
  const prompt = `
You are an experienced technical interviewer.

Generate 10 interview questions based on this resume
and the target job role.

JOB ROLE:
${jobRole}

RESUME:
${resumeText}

Return valid JSON:

{
  "questions": [
    {
      "question": "Explain React hooks.",
      "suggestedAnswer": "React hooks allow...",
      "difficulty": "Easy"
    }
  ]
}

Use only Easy, Medium, or Hard as difficulty.
Include technical, project-based, and HR questions.
Do not invent experience for the candidate.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.4,
    },
  });

  return JSON.parse(response.text || "{}");
};

//Chat with AI
export const chatWithAI = async (
  resumeText: string,
  question: string,
  conversationHistory: { role: string; content: string }[],
) => {
  const history = conversationHistory
    .map(
      (message) =>
        `${message.role === "assistant" ? "Assistant" : "User"}: ${message.content}`,
    )
    .join("\n");

  const prompt = `
You are HireLens AI, a helpful resume and career assistant.

Answer the user's questions using their resume as context.

RESUME:
${resumeText}

CONVERSATION HISTORY:
${history}

CURRENT QUESTION:
${question}

Instructions:
- Give practical and clear answers.
- Focus on the user's resume and career.
- Do not invent experience or skills.
- If something is missing from the resume, say so.
- Give examples when useful.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.4,
    },
  });
  return response.text || "Sorry, I couldn't generate a response.";
};

//evaluate interview answer
export const evaluateInterviewAnswer = async (
  question: string,
  answer: string,
  jobRole: string,
) => {
  const prompt = `
You are an experienced technical interviewer.

Evaluate the candidate's interview answer.

JOB ROLE:
${jobRole}

QUESTION:
${question}

CANDIDATE ANSWER:
${answer}

Return ONLY valid JSON in this format:

{
  "score": 75,
  "rating": "Good",
  "strengths": ["Clear explanation"],
  "improvements": ["Add a practical example"],
  "idealAnswer": "A better structured answer",
  "feedback": "Overall feedback"
}

Rules:
- Score must be between 0 and 100.
- Be honest and constructive.
- Evaluate technical accuracy, clarity and completeness.
- Do not reward incorrect information.
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  return JSON.parse(response.text || "{}");
};


