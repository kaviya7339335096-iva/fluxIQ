import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  relevance_audit: {
    score: number;
    decaying_topics: Array<{ topic: string; decline_percent: number; reason: string }>;
    urgent_gaps: Array<{ skill: string; growth_percent: number; reason: string }>;
  };
  dynamic_patch: {
    title: string;
    why_needed: string;
    module_outline: string[];
    lab_exercise: string;
    cognitive_load: "Low" | "Medium" | "High";
  };
  roi_statement: string;
}

export interface CourseEnrichment {
  title: string;
  skills: string[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  weightage: number;
  trending_score: number;
  market_insight: string;
}

export interface AISearchResult {
  query_type: string;
  results: Array<{ title: string; insight: string; data: string }>;
  suggestions: string[];
  course_analytics?: {
    course_name: string;
    performance_trend: Array<{ year: number; demand: number }>;
    course_details: {
      skills: string[];
      rating: number;
      level: "Beginner" | "Intermediate" | "Advanced";
      pricing: "Free" | "Paid";
      average_salary: string;
      popularity_score: number;
      course_weightage: number;
    };
    insights: {
      trend_summary: string;
      career_scope: string;
      future_outlook: string;
      market_trend?: string; // for backward compatibility in UI
      difficulty_level?: string; // for backward compatibility in UI
    };
    growth_rate_percent: number;
    course_weightage: number;
  };
  enriched_courses?: CourseEnrichment[];
}

export async function analyzeSyllabus(imageBase64?: string): Promise<AnalysisResult> {
  const contents: any[] = [];
  
  if (imageBase64) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64
      }
    });
  }

  // Get current market context for the prompt
  const dashboardDataResponse = await fetch("/api/dashboard-data");
  const dashboardData = await dashboardDataResponse.json();

  const prompt = `
    You are an Industry Alignment Analytics Engine. (STRICT ENGINE MODE)

    Analyze:
    1) The syllabus image (if provided)
    2) The structured job market data: ${JSON.stringify(dashboardData)}

    Return STRICT JSON:
    {
      "relevance_audit": {
        "score": number,
        "decaying_topics": [
          {"topic": "string", "decline_percent": number, "reason": "string"}
        ],
        "urgent_gaps": [
          {"skill": "string", "growth_percent": number, "reason": "string"}
        ]
      },
      "dynamic_patch": {
        "title": "string",
        "why_needed": "string",
        "module_outline": ["string", "string", "string"],
        "lab_exercise": "string",
        "cognitive_load": "Low | Medium | High"
      },
      "roi_statement": "string"
    }

    Rules:
    - Use ONLY given data
    - No hallucination
    - Compute growth/decline from given values
    - Be concise and factual
  `;
  
  contents.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}

export async function aiSearch(query: string): Promise<AISearchResult> {
  // Get current market context for the prompt
  const dashboardDataResponse = await fetch("/api/dashboard-data");
  const dashboardData = await dashboardDataResponse.json();

  const prompt = `
    You are a Course Analytics Engine for FluxIQ.
    User Query: "${query}"
    
    Context Market Data:
    ${JSON.stringify(dashboardData)}

    Task:
    Generate a realistic analytics profile for the course.

    Return STRICT JSON:
    {
      "query_type": "course_analytics",
      "course_analytics": {
        "course_name": "string",
        "performance_trend": [
          {"year": 2000, "demand": number},
          {"year": 2005, "demand": number},
          {"year": 2010, "demand": number},
          {"year": 2015, "demand": number},
          {"year": 2020, "demand": number},
          {"year": 2023, "demand": number},
          {"year": 2026, "demand": number}
        ],
        "course_details": {
          "skills": ["string", "string", "string"],
          "rating": number (0-5),
          "level": "Beginner | Intermediate | Advanced",
          "pricing": "Free | Paid",
          "average_salary": "string",
          "popularity_score": number (0-100),
          "course_weightage": number (0-10)
        },
        "insights": {
          "trend_summary": "string",
          "career_scope": "string",
          "future_outlook": "string"
        },
        "growth_rate_percent": number,
        "course_weightage": number
      },
      "results": [
        { "title": "Market Insight", "insight": "Brief summary of the course relevance today", "data": "Analysis based on current trends" }
      ],
      "suggestions": ["View related tracks", "Check certifications", "Explore salary trends"]
    }

    Logic Rules:
    1. Trend Generation:
    - Modern tech (AI, ML, Cloud, Data Science): Very low before 2010, Rapid growth after 2018.
    - Traditional tech (C, Java basics): High early demand, Slow decline or stagnation.
    2. Demand Values: Keep realistic progression (no random jumps). Growth must follow logical curve.
    3. Course Details: Skills must match the course. Salary must reflect industry standards. Weightage based on: demand + salary + popularity.
    4. Integration: Use market context from provided data: ${JSON.stringify(dashboardData)}
    5. Growth Rate: Calculate based on (2026-2020)/2020 * 100 approximately.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ text: prompt }],
      config: {
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Search Error:", error);
    throw error;
  }
}
