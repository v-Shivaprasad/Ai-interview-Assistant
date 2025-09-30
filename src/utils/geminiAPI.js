// import { GoogleGenerativeAI } from '@google/generative-ai';

// const API_KEY =  import.meta.env.VITE_GEMINI_API_KEY ||'demo-key';
// const genAI = new GoogleGenerativeAI(API_KEY);
// const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';

export const generateQuestions = async (level = 'medium', resumeContext = '', category = 'technical') => {
  try {
    if (!GROQ_API_KEY) {
      const samplesByCat = {
        personal: [
          "Tell me about a time you overcame a significant challenge.",
          "What motivates you to do your best work?",
          "Describe a situation where you had to give or receive critical feedback."
        ],
        technical: [
          "Explain how you would optimize a slow API endpoint.",
          "How does memoization reduce re-renders in React?",
          "Design a rate limiter for an API with 1M users."
        ],
        project: [
          "Walk me through a project you led: goals, architecture, and outcomes.",
          "How did you choose the tech stack for your most recent project?",
          "If traffic spikes 10x, how would your project scale?"
        ]
      };
      const pool = samplesByCat[category] || samplesByCat.technical;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const userPrompt = `You are an AI interviewer. Generate 3 ${level} difficulty interview questions for this candidate.
Category: ${category} (personal: soft skills; technical: deep technical; project: resume/project-specific)
Resume context (may be empty): ${resumeContext || 'N/A'}
Return ONLY a JSON array of strings, like ["Q1", "Q2", "Q3"].`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 512,
        top_p: 1,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || '';

    // Clean possible code fences and extract the first [...] JSON array
    let cleaned = (content || '').trim()
      .replace(/```(?:json)?/gi, '')
      .replace(/```/g, '')
      .trim();
    const arrayMatch = cleaned.match(/\[[\s\S]*?\]/);
    if (arrayMatch) cleaned = arrayMatch[0];

    try {
      const arr = JSON.parse(cleaned);
      if (Array.isArray(arr) && arr.length > 0) {
        return arr[0];
      }
      // If not array, return the cleaned content
      return cleaned;
    } catch (e) {
      // Fallback: split by lines/bullets and return first non-empty
      const firstLine = cleaned
        .split(/\r?\n/)
        .map(s => s.replace(/^[-*\d.\s]+/, '').trim())
        .filter(Boolean)[0];
      return firstLine || content || 'Please describe a recent project you worked on.';
    }
  } catch (error) {
    console.error('Error generating questions via Groq:', error);
    return 'Please describe a recent project you worked on.';
  }
};


// export const evaluateAnswer = async (question, answer) => {
//   try {
//     if (API_KEY === 'demo-key') {
//       const score = Math.floor(Math.random() * 40) + 60;
//       const feedback = `Good response! Your answer demonstrates ${score > 80 ? 'strong' : 'adequate'} understanding of the topic.`;
//       return { score, feedback };
//     }

//     const prompt = `Evaluate this interview answer on a scale of 0-100:
// Question: ${question}
// Answer: ${answer}

// Provide a score (0-100) and brief constructive feedback (max 2 sentences).
// Format: Score: X, Feedback: Your feedback here`;

//     // const result = await model.generateContent(prompt);
//     // const response = await result.response;
//         const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${GROQ_API_KEY}`
//       },
//       body: JSON.stringify({
//         model: 'llama-3.3-70b-versatile',
//         messages: [
//           { role: 'user', content: prompt }
//         ],
//         temperature: 0.8,
//         max_tokens: 512,
//         top_p: 1,
//         stream: false
//       })
//     });

//         if (!response.ok) {
//       throw new Error(`Groq API error: ${response.status}`);
//     }

//     const data = await response.json();
//     const content = data?.choices?.[0]?.message?.content || '';
//     const text = content
//     const scoreMatch = text.match(/Score:\s*(\d+)/);
//     const feedbackMatch = text.match(/Feedback:\s*(.+)/);

//     return {
//       score: scoreMatch ? parseInt(scoreMatch[1]) : 75,
//       feedback: feedbackMatch ? feedbackMatch[1].trim() : 'Good response!'
//     };
//   } catch (error) {
//     console.error('Error evaluating answer:', error);
//     return { score: 75, feedback: 'Unable to evaluate response at this time.' };
//   }
// };

/**
 * Generate overall summary based on questions, answers, and scores
 */
export const evaluateAnswer = async (question, answer) => {
  try {
    const prompt = `Evaluate this interview answer on a scale of 0-100:
Question: ${question}
Answer: ${answer}

Provide a score (0-100) and brief constructive feedback (max 2 sentences).
Format: Score: X, Feedback: Your feedback here`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 512,
        top_p: 1,
        stream: false,
      }),
    });

    if (!response.ok) throw new Error(`Groq API error: ${response.status}`);

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || '';

    // Normalize newlines and spaces
    const normalized = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ');

    // Extract score and feedback with regex
    const scoreMatch = normalized.match(/Score:\s*(\d+)/i);
    const feedbackMatch = normalized.match(/Feedback:\s*(.+)/i);

    return {
      score: scoreMatch ? parseInt(scoreMatch[1]) : 75,
      feedback: feedbackMatch ? feedbackMatch[1].trim() : 'Good response!',
    };
  } catch (error) {
    console.error('Error evaluating answer:', error);
    return { score: 75, feedback: 'Unable to evaluate response at this time.' };
  }
};


export const generateSummary = async (questions, answers, scores) => {
  try {
    const qaContext = questions
      .map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${answers[i]}\nScore: ${scores[i]}`)
      .join('\n\n');

    const prompt = `Generate a comprehensive interview summary based on these Q&A pairs and scores:
${qaContext}

Provide:
1. Overall score (0-100) based on the individual scores: [${scores.join(', ')}]
2. A professional summary (3-4 sentences) highlighting strengths and areas for improvement

Format: Overall Score: X, Summary: Your summary here`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`  // your key here
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 512,
        top_p: 1,
        stream: false
      })
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';

    const scoreMatch = text.match(/Overall Score:\s*(\d+)/);
    const summaryMatch = text.match(/Summary:\s*(.+)/);

    return {
      score: scoreMatch ? parseInt(scoreMatch[1]) : Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      summary: summaryMatch ? summaryMatch[1].trim() : 'Interview completed successfully.'
    };
  } catch (error) {
    console.error('Error generating summary:', error);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    return {
      score: avgScore,
      summary: 'Interview completed. Please review individual responses for detailed feedback.'
    };
  }
};

