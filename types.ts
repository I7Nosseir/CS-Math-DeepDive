
export enum AppState {
  LIBRARY = 'LIBRARY',
  SETUP = 'SETUP',
  ANALYZING = 'ANALYZING',
  STUDY = 'STUDY'
}

export enum StudyTab {
  LECTURE = 'LECTURE',
  WALKTHROUGH = 'WALKTHROUGH',
  FLASHCARDS = 'FLASHCARDS',
  EXTRA_QUIZ = 'EXTRA_QUIZ',
  PRACTICE = 'PRACTICE'
}

export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64
}

export interface Phase {
  phaseTitle: string;
  steps: string[]; // List of detailed steps in this phase
}

export interface AssignmentQuestion {
  id: number;
  questionText: string;
  mainIdea: string; // "ELI5" of what the question is asking
  goal: string; // "The Goal"
  trickyLine: string; // The specific tricky line of code
  trickyExplanation: string; // Why it is tricky
  solution: string; // The code or math solution
  phases: Phase[]; // Structured breakdown instead of a single string
}

export interface Flashcard {
  front: string; // Term or Concept
  back: string; // Definition/Explanation
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyData {
  id: string; // Unique ID for library
  date: number; // Timestamp
  title: string; // Usually lecture filename
  lectureSummary: string; // "ELI5" version of the lecture
  customClassAnalysis?: string; // Optional custom class explanation
  questions: AssignmentQuestion[];
  flashcards: Flashcard[];
  extraQuiz: QuizQuestion[];
}

export interface PracticeFeedback {
  isCorrect: boolean;
  critique: string;
  improvedSolution: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
