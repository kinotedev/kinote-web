import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function callOpenAI(prompt: string, maxTokens = 800) {
  try {
    const res = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
    })
    const content = res.choices?.[0]?.message?.content
    return {
      text: content,
      raw: content,
      usage: { prompt_tokens: res.usage?.prompt_tokens, completion_tokens: res.usage?.completion_tokens },
    }
  } catch (error) {
    console.error('OpenAI API error:', error)
    throw new Error(`OpenAI call failed: ${(error as any).message}`)
  }
}

export async function analyzeCareerPath(streakData: any, goal: string) {
  const prompt = `
Analyze the following user activity streaks and provide personalized career path recommendations.

Activity Data:
${JSON.stringify(streakData, null, 2)}

Goal: ${goal}

Provide:
1. Key strengths identified from the activity patterns
2. Recommended career paths or roles
3. Suggested learning resources (courses, books, certifications)
4. Action items for next 3 months
5. Potential opportunities (competitions, internships, jobs)

Format your response as a structured JSON object with these keys: strengths, careerPaths, resources, actionItems, opportunities
  `.trim()

  const response = await callOpenAI(prompt, 1200)
  try {
    return JSON.parse(response.text || '{}')
  } catch {
    return { text: response.text, raw: response.raw }
  }
}
