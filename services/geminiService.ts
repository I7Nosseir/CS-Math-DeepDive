
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UploadedFile, StudyData, AssignmentQuestion, PracticeFeedback, ChatMessage, Flashcard, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-2.5-flash';

const cleanBase64 = (data: string) => data.replace(/^data:.+;base64,/, '');
const cleanJsonString = (text: string) => {
  if (!text) return "[]";
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json/i, '').replace(/^```/, '');
  cleaned = cleaned.replace(/```$/, '');
  return cleaned.trim();
};

/**
 * Step 0: Custom Class - "How to Build It"
 */
async function explainCustomClass(classFile: UploadedFile): Promise<string> {
  try {
    const prompt = `
      You are a Lead Software Engineer explaining to a junior developer how to BUILD this custom class from scratch.
      
      File: ${classFile.name}
      
      Your Goal: Explain the "Construction Logic". Don't just list methods. Explain the thought process of building it.
      
      Structure your response exactly like this:
      # 1. The Blueprint (Concept)
      Explain what we are building and why (e.g., "We need a train to hold cargo").
      
      # 2. Building the Foundation (Variables)
      Show the variables/nodes. Explain why we chose these specific data types.
      
      # 3. Core Mechanics (The Constructor)
      How do we spawn a new instance?
      
      # 4. Critical Operations (Methods)
      For each key method:
      * **Goal**: What does this do?
      * **Logic**: Step-by-step how it works.
      * **Code Snippet**: Show the code.
      
      Keep it simple, logical, and educational.
    `;

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: classFile.type, data: cleanBase64(classFile.data) } },
          { text: prompt }
        ]
      }
    });

    return result.text || "Could not analyze custom class.";
  } catch (e) {
    console.error("Custom Class Analysis Failed", e);
    return "Failed to analyze custom class.";
  }
}

/**
 * Step 1: Lecture Simplification
 */
async function simplifyLecture(lectureFile: UploadedFile): Promise<string> {
  try {
    const prompt = `
      Analyze this lecture PDF.
      Output a structured study guide in Markdown.
      
      Structure:
      # Core Concepts
      (Bulleted list of main topics defined simply)
      
      # Deep Dive
      (Detailed explanation of the complex parts)
      
      # Key Formulas/Syntax
      (Any math or code syntax rules)
      
      Tone: Simple, clear, minimal jargon.
    `;

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: lectureFile.type, data: cleanBase64(lectureFile.data) } },
          { text: prompt }
        ]
      }
    });

    return result.text || "Could not summarize lecture.";
  } catch (e) {
    console.error("Lecture Simplification Failed", e);
    throw new Error("Failed to analyze lecture.");
  }
}

/**
 * Step 2: Assignment Analysis (Goal & Tricky Line)
 */
async function analyzeAssignment(assignmentFile: UploadedFile, lectureSummary: string, customClassSummary?: string): Promise<AssignmentQuestion[]> {
  const prompt = `
    Analyze this Assignment PDF.
    Context: ${lectureSummary.substring(0, 1000)}
    
    For each major problem:
    1. Identify the **Goal** (What concept is being tested?).
    2. Write the **Solution** (Clean code/math with newlines).
    3. Find the **Tricky Line**: The one line of code or logic step where students usually mess up. Explain why.
    4. Break it down into **Phases** and **Steps**.
    
    Output JSON.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        questionText: { type: Type.STRING },
        mainIdea: { type: Type.STRING, description: "ELI5 Summary" },
        goal: { type: Type.STRING, description: "The specific learning goal" },
        trickyLine: { type: Type.STRING, description: "The most difficult line of code or step" },
        trickyExplanation: { type: Type.STRING, description: "Why this line is tricky" },
        solution: { type: Type.STRING, description: "Full formatted solution" },
        phases: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phaseTitle: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["phaseTitle", "steps"]
          }
        }
      },
      required: ["id", "questionText", "mainIdea", "goal", "solution", "phases", "trickyLine", "trickyExplanation"]
    }
  };

  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: assignmentFile.type, data: cleanBase64(assignmentFile.data) } },
          { text: prompt }
        ]
      },
      config: { responseMimeType: "application/json", responseSchema: schema }
    });

    const cleanedText = cleanJsonString(result.text || "[]");
    return JSON.parse(cleanedText) as AssignmentQuestion[];
  } catch (e) {
    console.error("Assignment Analysis Failed", e);
    return [];
  }
}

/**
 * Step 3: Flashcards
 */
async function generateFlashcards(lectureSummary: string): Promise<Flashcard[]> {
  const prompt = `
    Based on this lecture summary, create 10 high-value Flashcards.
    Focus on definitions, Big-O notation, or Syntax.
    
    Context: ${lectureSummary.substring(0, 3000)}
    
    Output JSON.
  `;
  
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        front: { type: Type.STRING },
        back: { type: Type.STRING }
      },
      required: ["front", "back"]
    }
  };

  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    return JSON.parse(cleanJsonString(result.text || "[]")) as Flashcard[];
  } catch (e) { return []; }
}

/**
 * Step 4: Extra Quiz
 */
async function generateExtraQuiz(lectureSummary: string): Promise<QuizQuestion[]> {
  const prompt = `
    Create 5 Multiple Choice Questions based on this lecture.
    These should VALIDATE understanding beyond just the assignment.
    
    Context: ${lectureSummary.substring(0, 3000)}
    
    Output JSON.
  `;
  
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctIndex: { type: Type.INTEGER },
        explanation: { type: Type.STRING }
      },
      required: ["id", "question", "options", "correctIndex", "explanation"]
    }
  };

  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: prompt }] },
      config: { responseMimeType: "application/json", responseSchema: schema }
    });
    return JSON.parse(cleanJsonString(result.text || "[]")) as QuizQuestion[];
  } catch (e) { return []; }
}

export const generateStudyMaterial = async (
  lecture: UploadedFile, 
  assignment: UploadedFile, 
  customClass?: UploadedFile
): Promise<StudyData> => {
  
  // Parallelize where possible to save time, but dependencies exist
  let customClassAnalysis = undefined;
  if (customClass) {
    customClassAnalysis = await explainCustomClass(customClass);
  }

  const lectureSummary = await simplifyLecture(lecture);
  
  // Run these in parallel after lecture summary is ready
  const [questions, flashcards, extraQuiz] = await Promise.all([
    analyzeAssignment(assignment, lectureSummary, customClassAnalysis),
    generateFlashcards(lectureSummary),
    generateExtraQuiz(lectureSummary)
  ]);

  return {
    id: Date.now().toString(),
    date: Date.now(),
    title: lecture.name,
    lectureSummary,
    customClassAnalysis,
    questions,
    flashcards,
    extraQuiz
  };
};

export const checkStudentAnswer = async (
  question: AssignmentQuestion, 
  studentAnswer: string,
  lectureContext: string
): Promise<PracticeFeedback> => {
  const prompt = `
    Question: ${question.questionText}
    Solution: ${question.solution}
    Student Answer: ${studentAnswer}
    
    Critique the student's answer. Be strict but helpful.
    Output JSON.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      isCorrect: { type: Type.BOOLEAN },
      critique: { type: Type.STRING },
      improvedSolution: { type: Type.STRING }
    },
    required: ["isCorrect", "critique", "improvedSolution"]
  };

  const result = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: { parts: [{ text: prompt }] },
    config: { responseMimeType: "application/json", responseSchema: schema }
  });

  return JSON.parse(cleanJsonString(result.text || "{}")) as PracticeFeedback;
};

export const chatWithContext = async (
  message: string,
  history: ChatMessage[],
  studyData: StudyData
): Promise<string> => {
  try {
    // Include Assignment Context
    const assignmentContext = studyData.questions.map(q => 
      `Q${q.id}: ${q.mainIdea}. Tricky part: ${q.trickyExplanation}`
    ).join("\n");

    const context = `
      Context:
      Lecture: ${studyData.lectureSummary.substring(0, 1000)}...
      Custom Class: ${studyData.customClassAnalysis?.substring(0, 500) || "N/A"}
      Assignment Overview: ${assignmentContext}
      
      You are a tutor. Answer based on this context.
    `;

    let conversation = "";
    history.forEach(msg => {
      conversation += `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.text}\n`;
    });

    const fullPrompt = `
      ${context}
      Conversation:
      ${conversation}
      Student: ${message}
      Tutor:
    `;

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: [{ text: fullPrompt }] }
    });

    return result.text || "I couldn't generate a response.";
  } catch (e) {
    return "Sorry, I encountered an error answering that.";
  }
};
