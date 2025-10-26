// Mock Q&A service for now
// In production, this would connect to your backend API

export interface QAQuestion {
  id: number;
  agent_id: number;
  agent_name: string;
  question_text: string;
  user_response: string | null;
  response_evaluation: any | null;
  asked_at: string;
  answered_at: string | null;
}

export interface QAAnswer {
  question_id: number;
  user_response: string;
}

export interface QAEvaluation {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export const qaService = {
  // Get questions for a session
  async getQuestions(sessionId: string): Promise<{ success: boolean; data?: { questions: QAQuestion[] } }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return hardcoded questions for now
    const questions: QAQuestion[] = [
      {
        id: 1,
        agent_id: 1,
        agent_name: "Sarah",
        question_text: "Can you explain the main concept you just covered in simpler terms?",
        user_response: null,
        response_evaluation: null,
        asked_at: new Date().toISOString(),
        answered_at: null,
      },
      {
        id: 2,
        agent_id: 2,
        agent_name: "Alex",
        question_text: "How does this relate to real-world applications that students might encounter?",
        user_response: null,
        response_evaluation: null,
        asked_at: new Date().toISOString(),
        answered_at: null,
      },
      {
        id: 3,
        agent_id: 3,
        agent_name: "Jordan",
        question_text: "What should students focus on when studying this material for an exam?",
        user_response: null,
        response_evaluation: null,
        asked_at: new Date().toISOString(),
        answered_at: null,
      },
    ];

    return {
      success: true,
      data: { questions }
    };
  },

  // Submit an answer
  async submitAnswer(sessionId: string, answer: QAAnswer): Promise<{ success: boolean; data?: { evaluation: QAEvaluation } }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock evaluation
    const evaluation: QAEvaluation = {
      score: Math.floor(Math.random() * 30) + 70, // 70-100
      feedback: "Good response! You provided clear examples and explanations.",
      strengths: [
        "Clear communication",
        "Good use of examples",
        "Addressed the question directly"
      ],
      improvements: [
        "Could provide more specific details",
        "Consider adding visual aids"
      ]
    };

    return {
      success: true,
      data: { evaluation }
    };
  }
};
