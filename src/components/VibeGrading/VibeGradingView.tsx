import { useState, useRef } from 'react';
import {
  BrainCircuit,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  BookOpen,
  Trophy,
  RefreshCw,
  FileDown,
  Download,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { RubricCriterion, GradingResult } from '../../types';
import { defaultRubricCriteria, sampleEssay, mockGradingResult } from '../../data/mockData';
import { hasApiKey, buildGradingPrompt, parseGradingResponse, callFireworksAIWithJsonRetry } from '../../utils/api';
import { exportGradingResult, exportGradingResultPDF } from '../../utils/export';
import DemoModeBadge from '../DemoModeBadge';

const MIN_ESSAY_LENGTH = 50;

function ScoreGauge({ score, maxScore, grade }: { score: number; maxScore: number; grade: string }) {
  const percentage = (score / maxScore) * 100;
  const data = [
    { name: 'score', value: percentage },
    { name: 'remaining', value: 100 - percentage },
  ];

  const getGradeColor = (g: string): string => {
    if (g.startsWith('A')) return '#059669';
    if (g.startsWith('B')) return '#10B981';
    if (g.startsWith('C')) return '#F59E0B';
    if (g.startsWith('D')) return '#F97316';
    return '#EF4444';
  };

  const color = getGradeColor(grade);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              animationDuration={1000}
              animationBegin={200}
            >
              <Cell fill={color} />
              <Cell fill="#F1F5F9" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-foreground">{score}</span>
          <span className="text-xs text-secondary">/ {maxScore}</span>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-lg font-bold" style={{ color }}>{grade}</span>
        <Trophy className="w-4 h-4" style={{ color }} />
      </div>
    </div>
  );
}

function ScoreBar({ name, score, maxScore }: { name: string; score: number; maxScore: number }) {
  const pct = (score / maxScore) * 100;
  const barColor = pct >= 80 ? '#059669' : pct >= 60 ? '#F59E0B' : '#EF4444';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{name}</span>
        <span className="text-sm font-semibold" style={{ color: barColor }}>
          {score}/{maxScore}
        </span>
      </div>
      <div className="h-2.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
            animation: 'score-fill 1s ease-out forwards',
          }}
        />
      </div>
    </div>
  );
}

export default function VibeGradingView() {
  const [criteria, setCriteria] = useState<RubricCriterion[]>(defaultRubricCriteria);
  const [essayText, setEssayText] = useState('');
  const [isLoadingEssay, setIsLoadingEssay] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [result, setResult] = useState<GradingResult>(mockGradingResult);
  const [isDemoResult, setIsDemoResult] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const addCriterion = () => {
    const newId = String(Date.now());
    setCriteria([...criteria, { id: newId, name: '', maxScore: 10, score: 0 }]);
  };

  const removeCriterion = (id: string) => {
    if (criteria.length <= 1) return;
    setCriteria(criteria.filter((c) => c.id !== id));
  };

  const updateCriterion = (id: string, field: 'name' | 'maxScore', value: string | number) => {
    setCriteria(criteria.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleLoadSample = () => {
    setIsLoadingEssay(true);
    setTimeout(() => {
      setEssayText(sampleEssay);
      setIsLoadingEssay(false);
    }, 1500);
  };

  const validationHint = (() => {
    if (!essayText.trim()) return 'Paste or load a student essay to begin.';
    if (essayText.trim().length < MIN_ESSAY_LENGTH)
      return `Essay is too short — at least ${MIN_ESSAY_LENGTH} characters needed for meaningful grading.`;
    if (criteria.some((c) => !c.name.trim())) return 'Name all rubric criteria before grading.';
    return null;
  })();

  const handleRunGrading = async () => {
    if (validationHint) return;
    setIsGrading(true);
    setHasResult(false);
    setError(null);

    if (hasApiKey()) {
      try {
        const messages = buildGradingPrompt(essayText, criteria);
        const parsed = await callFireworksAIWithJsonRetry(
          messages,
          (raw) => parseGradingResponse(raw, criteria),
          { temperature: 0.3 },
        );
        setResult(parsed);
        setIsDemoResult(false);
        setHasResult(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred during grading.');
      } finally {
        setIsGrading(false);
      }
    } else {
      setTimeout(() => {
        setIsGrading(false);
        setHasResult(true);
        setResult(mockGradingResult);
        setIsDemoResult(true);
      }, 1500);
    }
  };

  const handleReset = () => {
    setHasResult(false);
    setEssayText('');
    setCriteria(defaultRubricCriteria);
    setResult(mockGradingResult);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">VibeGrading Simulator</h2>
        <p className="text-sm text-secondary mt-1">AI-powered essay evaluation with rubric-based scoring and constructive feedback</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Grading Inputs */}
        <div className="space-y-5">
          {/* Rubric Builder */}
          <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-foreground">Rubric Criteria</h3>
              <button
                onClick={addCriterion}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Criterion
              </button>
            </div>
            <div className="space-y-3">
              {criteria.map((c, i) => (
                <div key={c.id} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border/50 animate-fade-in">
                  <span className="text-xs text-secondary font-medium w-5">{i + 1}.</span>
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateCriterion(c.id, 'name', e.target.value)}
                    placeholder="Criterion name"
                    className="flex-1 px-3 py-1.5 rounded-md border border-border bg-white text-sm text-foreground placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-secondary">Max</span>
                    <input
                      type="number"
                      value={c.maxScore}
                      onChange={(e) => updateCriterion(c.id, 'maxScore', Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 px-2 py-1.5 rounded-md border border-border bg-white text-sm text-foreground text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
                      min={1}
                    />
                  </div>
                  <button
                    onClick={() => removeCriterion(c.id)}
                    className="p-1.5 rounded-md text-secondary hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-30"
                    disabled={criteria.length <= 1}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Essay Input */}
          <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
            <h3 className="text-base font-semibold text-foreground mb-3">Student Essay</h3>
            <textarea
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Paste the student's essay here for AI evaluation..."
              rows={8}
              className="w-full px-4 py-3 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all resize-none"
            />
            <div className="flex items-center justify-between mt-3">
              <button
                onClick={handleLoadSample}
                disabled={isLoadingEssay}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted text-secondary text-sm font-medium hover:bg-border transition-colors cursor-pointer disabled:opacity-50"
              >
                {isLoadingEssay ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                {isLoadingEssay ? 'Loading...' : 'Load Sample Essay'}
              </button>
              <span className="text-xs text-secondary">{essayText.length} characters</span>
            </div>
          </div>

          {/* Run Grading Button */}
          <button
            onClick={handleRunGrading}
            disabled={isGrading || !!validationHint}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white font-semibold text-base hover:from-emerald-700 hover:via-emerald-600 hover:to-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg active:scale-[0.98]"
          >
            {isGrading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                AI is analyzing semantic patterns...
              </>
            ) : (
              <>
                <BrainCircuit className="w-5 h-5" />
                Run AI Grading Engine
              </>
            )}
          </button>
          {validationHint && !isGrading && (
            <p className="text-xs text-secondary text-center -mt-2">{validationHint}</p>
          )}
        </div>

        {/* Right: AI Evaluation Results */}
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          {/* Error State */}
          {error && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Grading Failed</h3>
              <p className="text-sm text-secondary max-w-sm mb-5">{error}</p>
              <div className="flex gap-3">
                <button
                  onClick={handleRunGrading}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  Try Again
                </button>
                <button
                  onClick={() => setError(null)}
                  className="px-4 py-2 rounded-lg border border-border text-secondary text-sm font-medium hover:bg-muted transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Default Empty State */}
          {!error && !isGrading && !hasResult && (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-5">
                <BrainCircuit className="w-10 h-10 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">AI Evaluation Results</h3>
              <p className="text-sm text-secondary max-w-sm">
                Set up your rubric criteria, paste or load a student essay, then run the AI grading engine to see detailed evaluation results here.
              </p>
            </div>
          )}

          {/* Loading State */}
          {!error && isGrading && (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 animate-fade-in">
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-full border-4 border-emerald-100 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrainCircuit className="w-8 h-8 text-emerald-500 animate-pulse" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">AI is Evaluating…</h3>
              <p className="text-sm text-secondary max-w-sm">
                Analyzing semantic patterns, logical flow, and rubric alignment. This may take a moment.
              </p>
              <div className="flex gap-1.5 mt-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Result State */}
          {!error && !isGrading && hasResult && (
            <div ref={resultRef} className="animate-fade-in space-y-6">
              {isDemoResult && <DemoModeBadge />}
              {/* Export Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportGradingResultPDF(result)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Export PDF
                </button>
                <button
                  onClick={() => exportGradingResult(result)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Markdown
                </button>
              </div>
              {/* Top: Score Gauge */}
              <div className="flex flex-col items-center pb-5 border-b border-border">
                <ScoreGauge score={result.totalScore} maxScore={result.maxTotalScore} grade={result.grade} />
              </div>

              {/* Middle: Rubric Score Bars */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Rubric Breakdown</h4>
                <div className="space-y-3">
                  {result.criteria.map((c) => (
                    <ScoreBar key={c.id} name={c.name} score={c.score ?? 0} maxScore={c.maxScore} />
                  ))}
                </div>
              </div>

              {/* Bottom: Feedback Panel */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h4 className="text-sm font-semibold text-foreground">AI Constructive Feedback</h4>

                {/* Key Strengths */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-semibold text-emerald-800">Key Strengths</span>
                  </div>
                  <ul className="space-y-1.5">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-emerald-700 flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">✅</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Areas of Improvement */}
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-semibold text-amber-800">Areas of Improvement</span>
                  </div>
                  <ul className="space-y-1.5">
                    {result.improvements.map((imp, i) => (
                      <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                        <span className="text-amber-500 mt-0.5">⚠️</span>
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suggested Reading */}
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-800">Suggested Reading / References</span>
                  </div>
                  <ul className="space-y-1.5">
                    {result.references.map((ref, i) => (
                      <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                        <span className="text-blue-500 mt-0.5">📘</span>
                        {ref}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={handleReset}
                  data-html2canvas-ignore="true"
                  className="w-full py-2.5 rounded-lg border border-border text-secondary text-sm font-medium hover:bg-muted transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Grade Another Essay
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}