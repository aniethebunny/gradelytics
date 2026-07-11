import type { GradingResult, RubricCriterion, SyllabusWeek } from '../types';

const FIREWORKS_API_URL = 'https://api.fireworks.ai/inference/v1/chat/completions';
const DEFAULT_MODEL = 'accounts/fireworks/models/deepseek-v4-flash';
const REQUEST_TIMEOUT_MS = 60_000;

// ─── API Key Helpers ───────────────────────────────────────────────────

export function getApiKey(): string | null {
  return localStorage.getItem('fireworks_api_key');
}

export function saveApiKey(key: string): void {
  localStorage.setItem('fireworks_api_key', key);
}

export function removeApiKey(): void {
  localStorage.removeItem('fireworks_api_key');
}

export function hasApiKey(): boolean {
  return !!getApiKey();
}

// ─── Model ID Helpers ──────────────────────────────────────────────────

export function getModelId(): string {
  return localStorage.getItem('fireworks_model_id') || DEFAULT_MODEL;
}

export function saveModelId(modelId: string): void {
  if (modelId.trim()) {
    localStorage.setItem('fireworks_model_id', modelId.trim());
  } else {
    localStorage.removeItem('fireworks_model_id');
  }
}

export function removeModelId(): void {
  localStorage.removeItem('fireworks_model_id');
}

export interface ApiCallOptions {
  temperature?: number;
  max_tokens?: number;
}

function friendlyApiError(status: number, body: string): Error {
  if (status === 401 || status === 403) {
    return new Error('Invalid API key — update it in Settings.');
  }
  if (status === 404) {
    return new Error('Model not found — check the Model ID in Settings.');
  }
  if (status === 429) {
    return new Error('Rate limited by Fireworks — wait a moment and retry.');
  }
  if (status >= 500) {
    return new Error('Fireworks AI service error — try again shortly.');
  }
  return new Error(`API error ${status}: ${body.slice(0, 200)}`);
}

export async function callFireworksAI(
  messages: Array<{ role: string; content: string }>,
  options?: ApiCallOptions,
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No API key configured');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(FIREWORKS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: getModelId(),
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.max_tokens ?? 4096,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out — the model may be busy. Try again.');
    }
    throw new Error('Network error — check your connection and try again.');
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const body = await response.text();
    throw friendlyApiError(response.status, body);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('The AI returned an empty response. Please try again.');
  }
  return content;
}

/**
 * Calls the API and parses the response; if parsing fails (malformed JSON
 * from the LLM), retries the request once before surfacing the error.
 */
export async function callFireworksAIWithJsonRetry<T>(
  messages: Array<{ role: string; content: string }>,
  parse: (raw: string) => T,
  options?: ApiCallOptions,
): Promise<T> {
  const raw = await callFireworksAI(messages, options);
  try {
    return parse(raw);
  } catch {
    const retryRaw = await callFireworksAI(messages, options);
    try {
      return parse(retryRaw);
    } catch {
      throw new Error('The AI returned an unexpected format. Please try again.');
    }
  }
}

function extractJsonFromResponse(raw: string): string {
  // Try to find JSON between ```json fences
  const fenceMatch = raw.match(/```json\s*([\s\S]*?)\s*```/);
  if (fenceMatch) return fenceMatch[1].trim();

  // Try to find JSON between { and }
  const braceMatch = raw.match(/\{[\s\S]*\}/);
  if (braceMatch) return braceMatch[0].trim();

  // Try array
  const arrayMatch = raw.match(/\[[\s\S]*\]/);
  if (arrayMatch) return arrayMatch[0].trim();

  return raw.trim();
}

// ─── Grading Prompt Builder ─────────────────────────────────────────────

export function buildGradingPrompt(
  essay: string,
  criteria: RubricCriterion[],
): Array<{ role: string; content: string }> {
  const maxTotalScore = criteria.reduce((sum, c) => sum + c.maxScore, 0);

  const systemPrompt = `You are an expert academic grader evaluating student essays. You MUST respond with ONLY valid JSON — no markdown, no commentary, no code fences.

Your JSON response must follow this exact structure:
{
  "totalScore": number,
  "maxTotalScore": ${maxTotalScore},
  "grade": string,
  "criteria": [
    { "id": string, "name": string, "maxScore": number, "score": number }
  ],
  "strengths": [string, string, string],
  "improvements": [string, string, string],
  "references": [string, string, string]
}

Rules:
- "totalScore" must equal the sum of all criteria "score" fields.
- "grade" must be one of: A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D-, F.
- Provide exactly 3 strengths, 3 improvements, and 3 references.
- Each string in strengths/improvements/references must be a complete, insightful sentence.
- For the rubric criteria list, use the exact same "id" and "name" values provided by the user. Assign realistic "score" values that are ≤ maxScore.`;

  const rubricText = criteria
    .map((c) => `- id: "${c.id}" | name: "${c.name}" | maxScore: ${c.maxScore}`)
    .join('\n');

  const userPrompt = `Grade the following student essay against the rubric criteria below. Return ONLY valid JSON.

RUBRIC CRITERIA:
${rubricText}

ESSAY:
${essay}`;

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];
}

export function parseGradingResponse(raw: string, criteria: RubricCriterion[]): GradingResult {
  const json = extractJsonFromResponse(raw);
  const parsed = JSON.parse(json);

  // Validate and merge criteria — use API scores but keep original ids/names as fallback
  const resultCriteria: RubricCriterion[] = criteria.map((c) => {
    const apiCriterion = parsed.criteria?.find(
      (ac: { id?: string; name?: string }) =>
        ac.id === c.id || ac.name === c.name,
    );
    return {
      id: c.id,
      name: c.name,
      maxScore: c.maxScore,
      score: typeof apiCriterion?.score === 'number' ? apiCriterion.score : c.score ?? 0,
    };
  });

  return {
    totalScore: typeof parsed.totalScore === 'number' ? parsed.totalScore : 0,
    maxTotalScore: typeof parsed.maxTotalScore === 'number' ? parsed.maxTotalScore : 100,
    grade: typeof parsed.grade === 'string' ? parsed.grade : 'N/A',
    criteria: resultCriteria,
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
    references: Array.isArray(parsed.references) ? parsed.references.slice(0, 3) : [],
  };
}

// ─── Syllabus Prompt Builder ───────────────────────────────────────────

export function buildSyllabusPrompt(
  courseTitle: string,
  department: string,
  academicYear: string,
  duration: number,
  objectives: string,
): Array<{ role: string; content: string }> {
  const systemPrompt = `You are an expert curriculum designer creating structured university course syllabi. You MUST respond with ONLY valid JSON — no markdown, no commentary, no code fences.

Your JSON response must follow this exact structure:
{
  "courseTitle": string,
  "department": string,
  "academicYear": string,
  "duration": number,
  "objectives": string,
  "weeks": [
    {
      "week": number,
      "topic": string,
      "readings": [string, ...],
      "assignments": [string, ...],
      "rubric": [string, string, string]
    }
  ]
}

Rules:
- Generate exactly ${duration} weeks.
- Each week MUST have: "week" (1-indexed), "topic" (descriptive), "readings" (2-3 academic sources with author + title), "assignments" (2 practical tasks), and "rubric" (exactly 3 assessment criteria strings).
- Ensure topics progress logically from foundational to advanced.
- Readings must cite real, plausible academic references (author surname + publication year + title).
- Assignments should be actionable and aligned with the week's topic.`;

  const userPrompt = `Design a complete ${duration}-week university syllabus with the following details:

Course Title: ${courseTitle}
Department: ${department}
Academic Year: ${academicYear}
Core Learning Objectives: ${objectives}

Return ONLY valid JSON with exactly ${duration} weeks.`;

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];
}

export interface SyllabusFallback {
  courseTitle: string;
  department: string;
  academicYear: string;
  duration: number;
  objectives: string;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export function parseSyllabusResponse(
  raw: string,
  fallback: SyllabusFallback,
): SyllabusFallback & { weeks: SyllabusWeek[] } {
  const json = extractJsonFromResponse(raw);
  const parsed = JSON.parse(json);

  if (!Array.isArray(parsed?.weeks) || parsed.weeks.length === 0) {
    throw new Error('The AI returned an unexpected format. Please try again.');
  }

  const weeks: SyllabusWeek[] = parsed.weeks.map(
    (w: Record<string, unknown>, i: number): SyllabusWeek => ({
      week: typeof w?.week === 'number' ? w.week : i + 1,
      topic: typeof w?.topic === 'string' ? w.topic : `Week ${i + 1}`,
      readings: toStringArray(w?.readings),
      assignments: toStringArray(w?.assignments),
      rubric: toStringArray(w?.rubric),
    }),
  );

  return {
    courseTitle: typeof parsed.courseTitle === 'string' ? parsed.courseTitle : fallback.courseTitle,
    department: typeof parsed.department === 'string' ? parsed.department : fallback.department,
    academicYear: typeof parsed.academicYear === 'string' ? parsed.academicYear : fallback.academicYear,
    duration: typeof parsed.duration === 'number' ? parsed.duration : fallback.duration,
    objectives: typeof parsed.objectives === 'string' ? parsed.objectives : fallback.objectives,
    weeks,
  };
}
