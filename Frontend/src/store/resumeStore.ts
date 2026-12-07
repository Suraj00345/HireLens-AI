import { create } from "zustand";
import api from "../services/api";

// Types
export interface ResumeAnalysis {
  _id: string;
  jobRole: string;
  jobDescription?: string;
  fileName?: string;
  atsScore: number;
  jobMatchPercentage?: number;

  aiResult?: {
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
    matchedSkills?: string[];
    missingSkills?: string[];
    suggestions?: string[];
    sectionScores?: Record<string, number>;
  };

  createdAt: string;
}

interface ResumeState {
  currentAnalysis: ResumeAnalysis | null;
  history: ResumeAnalysis[];
  loading: boolean;
  error: string | null;

  analyzeResume: (
    file: File,
    jobRole: string,
    jobDescription?: string,
  ) => Promise<string | null>;

  fetchHistory: () => Promise<void>;
  fetchAnalysis: (id: string) => Promise<void>;
  deleteAnalysis: (id: string) => Promise<void>;
  setCurrentAnalysis: (analysis: ResumeAnalysis | null) => void;
  clearError: () => void;
  resetResumeStore: () => void;
}

export const useResumeStore = create<ResumeState>((set, get) => ({
  currentAnalysis: null,
  history: [],
  loading: false,
  error: null,

  // Analyze Resume
  analyzeResume: async (file, jobRole, jobDescription = "") => {
    try {
      set({ loading: true, error: null });

      const formData = new FormData();

      formData.append("resume", file);
      formData.append("jobRole", jobRole);
      formData.append("jobDescription", jobDescription);

      const { data } = await api.post("/resume/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const analysis = data.analysis || data.data || data;

      const analysisId = analysis._id || analysis.id;

      if (!analysisId) {
        throw new Error("Analysis ID missing from server response.");
      }

      set({
        currentAnalysis: analysis,
        history: [analysis, ...get().history],
        loading: false,
      });

      return analysisId;
    } catch (error: any) {
      set({
        loading: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Resume analysis failed.",
      });

      return null;
    }
  },

  // Fetch Resume History
  fetchHistory: async () => {
    try {
      set({ loading: true, error: null });

      const { data } = await api.get("/resume/history");

      set({
        history: data.analyses || data.history || data.data || [],
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to fetch resume history.",
      });
    }
  },

  // Fetch Single Analysis
  fetchAnalysis: async (id) => {
    try {
      set({ loading: true, error: null });

      const { data } = await api.get(`/resume/${id}`);

      const analysis = data.analysis || data.data || data;

      set({
        currentAnalysis: analysis,
        loading: false,
      });
    } catch (error: any) {
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to fetch resume analysis.",
      });
    }
  },

  // Delete Analysis
  deleteAnalysis: async (id) => {
    try {
      set({ loading: true, error: null });

      await api.delete(`/resume/${id}`);

      set((state) => ({
        history: state.history.filter((item) => item._id !== id),

        currentAnalysis:
          state.currentAnalysis?._id === id ? null : state.currentAnalysis,

        loading: false,
      }));
    } catch (error: any) {
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to delete resume analysis.",
      });
    }
  },

  // Set Current Analysis
  setCurrentAnalysis: (analysis) => {
    set({ currentAnalysis: analysis });
  },

  // Clear Error
  clearError: () => {
    set({ error: null });
  },

  // Reset Store
  resetResumeStore: () => {
    set({
      currentAnalysis: null,
      history: [],
      loading: false,
      error: null,
    });
  },
}));
