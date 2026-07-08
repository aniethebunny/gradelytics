import { useState, useRef } from 'react';
import { FileText, ChevronDown, ChevronUp, Loader2, Download, FileDown, Sparkles, AlertCircle } from 'lucide-react';
import { SyllabusWeek, SyllabusData } from '../../types';
import { mockSyllabusData } from '../../data/mockData';
import { hasApiKey, buildSyllabusPrompt, parseSyllabusResponse, callFireworksAI } from '../../utils/api';
import { exportSyllabus, printElement } from '../../utils/export';

function WeeklyAccordion({ weeks }: { weeks: SyllabusWeek[] }) {
  const [openWeeks, setOpenWeeks] = useState<number[]>([1]);

  const toggleWeek = (week: number) => {
    setOpenWeeks((prev) =>
      prev.includes(week) ? prev.filter((w) => w !== week) : [...prev, week]
    );
  };

  return (
    <div className="space-y-3">
      {weeks.map((w) => {
        const isOpen = openWeeks.includes(w.week);
        return (
          <div
            key={w.week}
            className="border border-border rounded-xl overflow-hidden bg-white transition-all duration-200"
          >
            <button
              onClick={() => toggleWeek(w.week)}
              className="w-full flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold">
                  {w.week}
                </span>
                <div className="text-left">
                  <p className="font-semibold text-foreground text-sm">Week {w.week}</p>
                  <p className="text-xs text-secondary">{w.topic}</p>
                </div>
              </div>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-secondary" />
              ) : (
                <ChevronDown className="w-4 h-4 text-secondary" />
              )}
            </button>
            {isOpen && (
              <div className="px-5 pb-5 space-y-4 animate-fade-in">
                <div>
                  <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">📖 Readings</h4>
                  <ul className="space-y-1">
                    {w.readings.map((r, i) => (
                      <li key={i} className="text-sm text-secondary flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">📝 Assignments</h4>
                  <ul className="space-y-1">
                    {w.assignments.map((a, i) => (
                      <li key={i} className="text-sm text-secondary flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">📋 Assessment Rubric</h4>
                  <ul className="space-y-1">
                    {w.rubric.map((r, i) => (
                      <li key={i} className="text-sm text-secondary flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function SyllabusArchitectView() {
  const [courseTitle, setCourseTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [duration, setDuration] = useState(8);
  const [objectives, setObjectives] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [syllabusGenerated, setSyllabusGenerated] = useState(false);
  const [syllabusData, setSyllabusData] = useState<SyllabusData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!courseTitle || !department || !academicYear || !objectives) return;
    setIsGenerating(true);
    setSyllabusGenerated(false);
    setError(null);

    if (hasApiKey()) {
      try {
        const messages = buildSyllabusPrompt(courseTitle, department, academicYear, duration, objectives);
        const raw = await callFireworksAI(messages, { temperature: 0.7 });
        const parsed = parseSyllabusResponse(raw);
        setSyllabusData(parsed);
        setSyllabusGenerated(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred during syllabus generation.');
      } finally {
        setIsGenerating(false);
      }
    } else {
      setTimeout(() => {
        setIsGenerating(false);
        setSyllabusGenerated(true);
        setSyllabusData(mockSyllabusData);
      }, 1500);
    }
  };

  const handleReset = () => {
    setSyllabusGenerated(false);
    setSyllabusData(null);
    setError(null);
    setCourseTitle('');
    setDepartment('');
    setAcademicYear('');
    setObjectives('');
  };

  const displayData = syllabusData || mockSyllabusData;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Syllabus Architect</h2>
        <p className="text-sm text-secondary mt-1">Design structured, outcome-aligned course syllabi powered by AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input Form */}
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          <h3 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            Course Details
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Course Title</label>
              <input
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g., Introduction to Artificial Intelligence"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer"
                >
                  <option value="">Select department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="English Literature">English Literature</option>
                  <option value="Physics">Physics</option>
                  <option value="Biology">Biology</option>
                  <option value="History">History</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Academic Year</label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer"
                >
                  <option value="">Select year</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2026-2027">2026-2027</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Duration: <span className="text-emerald-600 font-semibold">{duration} Weeks</span>
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setDuration(8)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    duration === 8
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-muted text-secondary hover:bg-border'
                  }`}
                >
                  8 Weeks (Semester)
                </button>
                <button
                  onClick={() => setDuration(16)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    duration === 16
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-muted text-secondary hover:bg-border'
                  }`}
                >
                  16 Weeks (Full Year)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Core Learning Objectives & Competencies</label>
              <textarea
                value={objectives}
                onChange={(e) => setObjectives(e.target.value)}
                placeholder="Describe the key learning outcomes, skills, and competencies students will develop..."
                rows={5}
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all resize-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !courseTitle || !department || !academicYear || !objectives}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-sm hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Syllabus...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Syllabus
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Output Preview */}
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          {/* Error State */}
          {error && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Syllabus Generation Failed</h3>
              <p className="text-sm text-secondary max-w-sm mb-5">{error}</p>
              <div className="flex gap-3">
                <button
                  onClick={handleGenerate}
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

          {/* Loading State */}
          {!error && isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 animate-fade-in">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-emerald-100 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">AI is Crafting Your Syllabus…</h3>
              <p className="text-sm text-secondary max-w-sm">
                Designing week-by-week topics, readings, assignments, and assessment criteria.
              </p>
            </div>
          )}

          {!error && !isGenerating && !syllabusGenerated && (
            /* Empty State */
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-5">
                <FileText className="w-10 h-10 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Your Syllabus Will Appear Here</h3>
              <p className="text-sm text-secondary max-w-sm">
                Fill in the course details on the left and click "Generate Syllabus" to create a structured, week-by-week syllabus powered by AI.
              </p>
            </div>
          )}

          {!error && !isGenerating && syllabusGenerated && (
            /* Syllabus Preview */
            <div className="animate-fade-in" ref={previewRef}>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-foreground">{displayData.courseTitle}</h3>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-semibold">
                      {displayData.duration} Weeks
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-secondary">
                    <span>{displayData.department}</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{displayData.academicYear}</span>
                  </div>
                  <p className="text-sm text-secondary mt-2 max-w-md">{displayData.objectives}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => previewRef.current && printElement(previewRef.current)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Export PDF
                </button>
                <button
                  onClick={() => syllabusData && exportSyllabus(syllabusData)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Markdown
                </button>
                <button
                  onClick={handleReset}
                  className="ml-auto text-xs text-secondary hover:text-foreground underline cursor-pointer"
                >
                  Reset & New
                </button>
              </div>

              <WeeklyAccordion weeks={displayData.weeks} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}