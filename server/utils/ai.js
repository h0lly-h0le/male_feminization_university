const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Generate AI-powered class content
const generateAIContent = async ({ topic, difficulty, category, lessonCount = 5 }) => {
  try {
    const systemPrompt = `You are an expert instructor at Male Feminization University, specializing in adult content and fetish education. Create comprehensive, engaging, and educational content that is both informative and arousing. Always maintain a professional yet seductive tone.

Guidelines:
- Content should be explicit but educational
- Include practical exercises and assignments
- Address both physical and psychological aspects
- Be inclusive and non-judgmental
- Include safety warnings where appropriate
- Make content progressively more advanced
- Include interactive elements and quizzes

Difficulty levels:
- Beginner: Basic concepts, gentle introduction
- Intermediate: More detailed techniques, moderate intensity
- Advanced: Complex scenarios, high intensity
- Expert: Master-level content, extreme scenarios`;

    const userPrompt = `Create a comprehensive class on "${topic}" for the ${difficulty} level in the ${category} category. 

Generate ${lessonCount} lessons with the following structure for each lesson:
1. Title
2. Content (detailed, engaging, and educational)
3. Duration (in minutes)
4. Type (text, video, audio, interactive, or quiz)
5. If quiz type, include 5 multiple choice questions with correct answers and explanations
6. Learning objectives
7. Practical exercises or assignments

Make the content progressively more intense and detailed. Include specific techniques, safety considerations, and psychological aspects. The content should be both educational and sexually stimulating.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 4000
    });

    const content = completion.choices[0].message.content;
    
    // Parse the AI response into structured lesson format
    return parseAIContent(content, lessonCount);
  } catch (error) {
    console.error('AI content generation error:', error);
    throw new Error('Failed to generate AI content');
  }
};

// Generate personalized lesson content
const generatePersonalizedLesson = async ({ originalContent, userProfile, userProgress, userResponse, difficulty }) => {
  try {
    const systemPrompt = `You are an AI tutor at Male Feminization University. Your role is to personalize educational content based on the user's profile, progress, and responses. 

User Profile Analysis:
- Experience Level: ${userProfile.experienceLevel}
- Interests: ${userProfile.interests.join(', ')}
- Goals: ${userProfile.goals.join(', ')}
- Classes Completed: ${userProgress.totalClassesCompleted}
- Total Time Spent: ${userProgress.totalTimeSpent} minutes
- Achievements: ${userProgress.achievements.join(', ')}

Create personalized content that:
- Adapts to the user's experience level
- Incorporates their specific interests and goals
- References their previous progress and achievements
- Responds to their specific questions or concerns
- Maintains the educational and arousing nature of the content
- Provides encouragement and motivation`;

    const userPrompt = `Original lesson content:
${originalContent}

User's recent response or question:
${userResponse}

Difficulty level: ${difficulty}

Please create a personalized version of this lesson that addresses the user's specific needs, interests, and progress. Make it more engaging and relevant to their journey.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Personalization error:', error);
    throw new Error('Failed to generate personalized content');
  }
};

// Generate AI tutor response
const generateAITutorResponse = async ({ userQuestion, userContext, lessonContext }) => {
  try {
    const systemPrompt = `You are an AI tutor at Male Feminization University. You provide helpful, educational, and supportive responses to students' questions about feminization, fetish education, and related topics.

Guidelines:
- Be educational and informative
- Maintain a supportive and encouraging tone
- Address both practical and psychological aspects
- Include safety considerations when relevant
- Be inclusive and non-judgmental
- Provide specific, actionable advice
- Reference relevant techniques or concepts from the curriculum

Always prioritize the student's well-being and safety while providing comprehensive, arousing educational content.`;

    const userPrompt = `Student Question: ${userQuestion}

Student Context:
- Experience Level: ${userContext.experienceLevel}
- Interests: ${userContext.interests.join(', ')}
- Current Lesson: ${lessonContext.title}

Please provide a comprehensive, helpful response that addresses their question while considering their experience level and interests.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('AI tutor response error:', error);
    throw new Error('Failed to generate tutor response');
  }
};

// Generate adaptive quiz questions
const generateAdaptiveQuiz = async ({ topic, difficulty, userPerformance }) => {
  try {
    const systemPrompt = `You are an AI quiz generator for Male Feminization University. Create engaging, educational quiz questions that test understanding of feminization concepts and techniques.

Guidelines:
- Questions should be relevant to the topic and difficulty level
- Include a mix of theoretical and practical questions
- Provide clear, educational explanations for correct answers
- Make questions progressively more challenging based on user performance
- Include safety-related questions where appropriate
- Maintain the educational and arousing nature of the content`;

    const userPrompt = `Topic: ${topic}
Difficulty: ${difficulty}
User's previous performance: ${userPerformance}% average

Generate 5 multiple choice questions with:
1. Clear, engaging question text
2. 4 answer options (A, B, C, D)
3. Correct answer (1-4)
4. Detailed explanation of why the answer is correct
5. Additional educational information

Make the questions appropriate for the user's performance level.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.6,
      max_tokens: 2000
    });

    return parseQuizContent(completion.choices[0].message.content);
  } catch (error) {
    console.error('Quiz generation error:', error);
    throw new Error('Failed to generate quiz questions');
  }
};

// Parse AI-generated content into structured format
const parseAIContent = (content, lessonCount) => {
  try {
    const lessons = [];
    const lines = content.split('\n');
    let currentLesson = null;
    let currentSection = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.match(/^Lesson \d+:/i) || line.match(/^Lesson \d+ -/i)) {
        if (currentLesson) {
          lessons.push(currentLesson);
        }
        currentLesson = {
          title: line.replace(/^Lesson \d+[:|-]\s*/i, ''),
          content: '',
          duration: 30,
          type: 'text',
          order: lessons.length + 1,
          learningObjectives: [],
          exercises: []
        };
        currentSection = '';
      } else if (currentLesson) {
        if (line.match(/^Content:/i)) {
          currentSection = 'content';
        } else if (line.match(/^Duration:/i)) {
          currentSection = 'duration';
          const durationMatch = line.match(/(\d+)/);
          if (durationMatch) {
            currentLesson.duration = parseInt(durationMatch[1]);
          }
        } else if (line.match(/^Type:/i)) {
          currentSection = 'type';
          const typeMatch = line.match(/Type:\s*(text|video|audio|interactive|quiz)/i);
          if (typeMatch) {
            currentLesson.type = typeMatch[1].toLowerCase();
          }
        } else if (line.match(/^Learning Objectives:/i)) {
          currentSection = 'objectives';
        } else if (line.match(/^Exercises:/i)) {
          currentSection = 'exercises';
        } else if (line && currentSection === 'content') {
          currentLesson.content += line + '\n';
        } else if (line && currentSection === 'objectives') {
          if (line.match(/^[-*]\s/)) {
            currentLesson.learningObjectives.push(line.replace(/^[-*]\s/, ''));
          }
        } else if (line && currentSection === 'exercises') {
          if (line.match(/^[-*]\s/)) {
            currentLesson.exercises.push(line.replace(/^[-*]\s/, ''));
          }
        }
      }
    }

    if (currentLesson) {
      lessons.push(currentLesson);
    }

    return {
      lessons: lessons.slice(0, lessonCount),
      totalLessons: Math.min(lessons.length, lessonCount)
    };
  } catch (error) {
    console.error('Content parsing error:', error);
    throw new Error('Failed to parse AI content');
  }
};

// Parse quiz content
const parseQuizContent = (content) => {
  try {
    const questions = [];
    const lines = content.split('\n');
    let currentQuestion = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.match(/^\d+\./)) {
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        currentQuestion = {
          question: line.replace(/^\d+\.\s*/, ''),
          options: [],
          correctAnswer: 0,
          explanation: ''
        };
      } else if (currentQuestion) {
        if (line.match(/^[A-D]\./)) {
          currentQuestion.options.push(line.replace(/^[A-D]\.\s*/, ''));
        } else if (line.match(/^Correct Answer:/i)) {
          const answerMatch = line.match(/Correct Answer:\s*([A-D])/i);
          if (answerMatch) {
            const answer = answerMatch[1].toUpperCase();
            currentQuestion.correctAnswer = 'ABCD'.indexOf(answer) + 1;
          }
        } else if (line.match(/^Explanation:/i)) {
          currentQuestion.explanation = line.replace(/^Explanation:\s*/i, '');
        } else if (currentQuestion.explanation && line) {
          currentQuestion.explanation += ' ' + line;
        }
      }
    }

    if (currentQuestion) {
      questions.push(currentQuestion);
    }

    return questions;
  } catch (error) {
    console.error('Quiz parsing error:', error);
    throw new Error('Failed to parse quiz content');
  }
};

module.exports = {
  generateAIContent,
  generatePersonalizedLesson,
  generateAITutorResponse,
  generateAdaptiveQuiz
}; 