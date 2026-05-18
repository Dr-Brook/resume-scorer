export interface ScoreData {
  scores: {
    impact: { score: number; suggestions: string[] }
    skills: { score: number; suggestions: string[] }
    formatting: { score: number; suggestions: string[] }
    experience: { score: number; suggestions: string[] }
    education: { score: number; suggestions: string[] }
    keywords: { score: number; suggestions: string[] }
    overall: { score: number }
  }
}

const PROMPT_TEMPLATE = `You are a resume scoring expert. Analyze the following resume text and provide scores and suggestions.

Resume text:
{{resume_text}}

Respond ONLY with valid JSON in this exact format, no markdown, no code fences, just raw JSON:
{
  "scores": {
    "impact": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "skills": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "formatting": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "experience": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "education": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "keywords": { "score": <number 0-100>, "suggestions": ["tip1", "tip2", "tip3"] },
    "overall": { "score": <number 0-100> }
  }
}

Scoring criteria:
- Impact & Results: Quantifiable achievements, strong action verbs, measurable outcomes
- Skills Match: Relevant technical and soft skills, alignment with modern roles
- Formatting & Readability: Clean structure, ATS-friendly formatting, consistent layout
- Experience Relevance: Career progression, role alignment, recency of experience
- Education & Certs: Relevant credentials, certifications, continuous learning
- Keywords: Industry-specific terminology, ATS optimization, role-specific terms
- Overall: Weighted composite considering all categories

Provide 2-4 specific, actionable suggestions per category. Be honest but constructive.`

const OLLAMA_URL = 'http://localhost:11434/api/generate'
const MODEL = 'glm-5.1:cloud'
const TIMEOUT_MS = 120_000

export async function scoreResume(
  resumeText: string,
  onProgress?: (status: string) => void,
): Promise<ScoreData> {
  const prompt = PROMPT_TEMPLATE.replace('{{resume_text}}', resumeText)

  onProgress?.('Sending resume to AI for scoring...')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.3,
          num_predict: 4096,
        },
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown error')
      throw new Error(`Ollama returned ${response.status}: ${errText}`)
    }

    onProgress?.('Receiving AI response...')

    const data = await response.json()

    if (data.error) {
      throw new Error(`Ollama error: ${data.error}`)
    }

    const rawResponse: string = data.response || ''

    // Try to extract JSON from the response (might have surrounding text)
    const jsonMatch = rawResponse.match(/\{[\s\S]*"scores"[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('AI did not return valid JSON. Please try again.')
    }

    const parsed = JSON.parse(jsonMatch[0]) as ScoreData

    // Validate structure
    if (!parsed.scores || typeof parsed.scores.overall?.score !== 'number') {
      throw new Error('Invalid scoring response structure. Please try again.')
    }

    // Clamp scores to 0-100
    for (const key of Object.keys(parsed.scores) as (keyof ScoreData['scores'])[]) {
      const entry = parsed.scores[key]
      entry.score = Math.max(0, Math.min(100, Math.round(entry.score)))
      if ('suggestions' in entry && Array.isArray(entry.suggestions)) {
        entry.suggestions = entry.suggestions.filter(s => typeof s === 'string' && s.trim())
      }
    }

    onProgress?.('Scoring complete!')
    return parsed
  } finally {
    clearTimeout(timeout)
  }
}