import { DayPlan, UserProfile, WeeklyFeedback, TaskStatus, TaskDifficulty } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const extractJSON = (text: string) => {
  try {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : null;
  } catch (e) {
    console.error("Failed to parse JSON from AI response", e);
    return null;
  }
};

const generateMockPlan = (profile: UserProfile): DayPlan[] => {
  const plan: DayPlan[] = [];
  const startDate = new Date(profile.startDate);
  
  for (let i = 1; i <= profile.durationDays; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + (i - 1));
    
    plan.push({
      dayNumber: i,
      date: date.toISOString(),
      topic: `Day ${i} of ${profile.goal}`,
      tasks: [
        {
          id: `d${i}-t1`,
          title: `Learn core concepts of ${profile.goal}`,
          estimatedMinutes: Math.floor(profile.dailyMinutes * 0.4),
          status: 'pending',
          difficulty: null,
          createdAt: new Date().toISOString()
        },
        {
          id: `d${i}-t2`,
          title: `Hands-on practical assignment for ${profile.goal}`,
          estimatedMinutes: Math.floor(profile.dailyMinutes * 0.6),
          status: 'pending',
          difficulty: null,
          createdAt: new Date().toISOString()
        }
      ]
    });
  }
  return plan;
};

export const generateStudyPlan = async (profile: UserProfile): Promise<DayPlan[]> => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY') {
    return generateMockPlan(profile);
  }

  const prompt = `
    Create a highly detailed, personalized day-wise study plan for a user.
    Goal: ${profile.goal}
    Skill Level: ${profile.skillLevel}
    Daily Time: ${profile.dailyMinutes} mins
    Duration: ${profile.durationDays} days

    CRITICAL INSTRUCTION: The task titles MUST be highly specific, actionable and directly related to the actual topics, tools or concepts necessary to learn "${profile.goal}". NEVER use generic titles like "Introduction", "Read documentation" or "Practice exercises". Break down the real-world syllabus into exact technical or conceptual steps.
    
    Return ONLY a JSON array of objects.
    [
      {
        "dayNumber": 1,
        "date": "YYYY-MM-DDTHH:mm:ss.sssZ",
        "topic": "Main topic",
        "tasks": [
          { "id": "unique-id", "title": "Task", "estimatedMinutes": 30, "status": "pending", "difficulty": null, "createdAt": "ISO-string" }
        ]
      }
    ]
  `;

  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return generateMockPlan(profile);
    return extractJSON(text) || generateMockPlan(profile);
  } catch (error) {
    return generateMockPlan(profile);
  }
};

export const adaptPlanLocally = (plan: DayPlan[], dayNumber: number, taskId: string, status: TaskStatus, difficulty?: TaskDifficulty): DayPlan[] => {
  const newPlan = JSON.parse(JSON.stringify(plan)) as DayPlan[];
  const currentDay = newPlan.find(d => d.dayNumber === dayNumber);
  const currentTask = currentDay?.tasks.find(t => t.id === taskId);
  const nextDay = newPlan.find(d => d.dayNumber === dayNumber + 1);

  if (!currentTask || !nextDay) return newPlan;

  // Adaptive Logic: If hard, add a review task to the next day
  if (difficulty === 'hard' && status === 'completed') {
    const reviewTitle = `Review: ${currentTask.title}`;
    if (!nextDay.tasks.some(t => t.title === reviewTitle)) {
      nextDay.tasks.unshift({
        id: `rev-${Date.now()}`,
        title: reviewTitle,
        estimatedMinutes: 15,
        status: 'pending',
        difficulty: null,
        createdAt: new Date().toISOString()
      });
    }
  }

  return newPlan;
};

export const generateFeedback = async (recentDays: DayPlan[]): Promise<WeeklyFeedback | null> => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY') {
    return {
      strengths: ["Consistent study habits", "Good completion rate on easy tasks"],
      weaknesses: ["Skipping advanced topics"],
      suggestions: ["Try to break down hard tasks into smaller chunks", "Review previous day's notes before starting"],
      generatedAt: new Date().toISOString()
    };
  }

  const statsStr = JSON.stringify(recentDays.map(d => ({
    day: d.dayNumber,
    tasks: d.tasks.map(t => ({ title: t.title, status: t.status, difficulty: t.difficulty }))
  })));

  const prompt = `
    Analyze performance: ${statsStr}
    Return JSON: { "strengths": [""], "weaknesses": [""], "suggestions": [""] }
  `;

  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const feedback = extractJSON(text);
    if (feedback) feedback.generatedAt = new Date().toISOString();
    return feedback;
  } catch (error) {
    return null;
  }
};

export const chatWithMentor = async (query: string, profile: UserProfile, currentDay: number): Promise<string> => {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY') return "I'm your mock AI mentor! Add a Gemini API key.";
  const prompt = `Student Goal: ${profile.goal}. Day: ${currentDay}. Student asks: "${query}". Provide a helpful response.`;
  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm having trouble thinking right now. Please try again.";
  } catch (error) {
    return "Sorry, connection error.";
  }
};
