import { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, Loader2, Download, FileDown, Sparkles } from 'lucide-react';
import { SyllabusWeek } from '../../types';
import { mockSyllabusData } from '../../data/mockData';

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

  const handleGenerate = () => {
    if (!courseTitle || !department || !academicYear || !objectives) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setSyllabusGenerated(true);
    }, 2000);
  };

  const handleReset = () => {
    setSyllabusGenerated(false);
    setCourseTitle('');
    setDepartment('');
    setAcademicYear('');
    setObjectives('');
  };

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
          {!syllabusGenerated ? (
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
          ) : (
            /* Syllabus Preview */
            <div className="animate-fade-in">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-foreground">{mockSyllabusData.courseTitle}</h3>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-semibold">
                      {mockSyllabusData.duration} Weeks
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-secondary">
                    <span>{mockSyllabusData.department}</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{mockSyllabusData.academicYear}</span>
                  </div>
                  <p className="text-sm text-secondary mt-2 max-w-md">{mockSyllabusData.objectives}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors cursor-pointer">
                  <FileDown className="w-3.5 h-3.5" />
                  Export PDF
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-secondary text-xs font-medium hover:bg-border transition-colors cursor-pointer">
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

              <WeeklyAccordion weeks={mockSyllabusData.weeks} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}