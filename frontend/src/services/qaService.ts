const API_BASE_URL = 'http://localhost:8000';

// Student names for generated questions
const STUDENT_NAMES = [
  "Sarah", "Alex", "Jordan", "Emma", "Michael", "Olivia", "Liam", "Sophia"
];

export interface QAQuestion {
  id: number;
  agent_id: number;
  agent_name: string;
  question_text: string;
  user_response: string | null;
  response_evaluation: any | null;
  asked_at: string;
  answered_at: string | null;
  type?: string;
  difficulty?: string;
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
  // Get questions for a session from the backend
  async getQuestions(sessionId: string): Promise<{ success: boolean; data?: { questions: QAQuestion[] } }> {
    try {
      console.log(`[qaService] Fetching questions for session ${sessionId}`);
      
      const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}/questions`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch questions: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('[qaService] Raw backend response:', data);

      if (data.success && data.questions) {
        // Transform backend questions to match our frontend format
        const questions: QAQuestion[] = data.questions.map((q: any, index: number) => ({
          id: index + 1,
          agent_id: index + 1,
          agent_name: STUDENT_NAMES[index % STUDENT_NAMES.length],
          question_text: q.question,
          user_response: null,
          response_evaluation: null,
          asked_at: new Date().toISOString(),
          answered_at: null,
          type: q.type,
          difficulty: q.difficulty,
        }));

        console.log('[qaService] Transformed questions:', questions);

        return {
          success: true,
          data: { questions }
        };
      }

      // If no questions returned, use fallback
      console.log('[qaService] No questions in response, using fallback');
      return {
        success: false,
        data: undefined
      };
      
    } catch (error) {
      console.error('[qaService] Error fetching questions:', error);
      
      // Return fallback questions on error
      return {
        success: false,
        data: undefined
      };
    }
  },

  // Submit an answer
  async submitAnswer(sessionId: string, answer: QAAnswer): Promise<{ success: boolean; data?: { evaluation: QAEvaluation } }> {
    // For now, use mock evaluation since we don't have a backend endpoint for this yet
    // TODO: Implement backend endpoint for answer evaluation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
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
