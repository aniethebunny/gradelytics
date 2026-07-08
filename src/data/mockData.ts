import { GradingRecord, RubricCriterion, SyllabusData, GradeDistribution } from '../types';

export const mockGradingRecords: GradingRecord[] = [
  { id: '1', studentName: 'Emma Thompson', course: 'CS 301 - Algorithms', score: 88, grade: 'A', date: '2025-06-05' },
  { id: '2', studentName: 'James Chen', course: 'CS 301 - Algorithms', score: 74, grade: 'B', date: '2025-06-05' },
  { id: '3', studentName: 'Sofia Patel', course: 'MATH 201 - Calculus II', score: 92, grade: 'A', date: '2025-06-04' },
  { id: '4', studentName: 'Liam O\'Brien', course: 'MATH 201 - Calculus II', score: 65, grade: 'C', date: '2025-06-04' },
  { id: '5', studentName: 'Olivia Kim', course: 'ENG 105 - Composition', score: 78, grade: 'B', date: '2025-06-03' },
  { id: '6', studentName: 'Noah Williams', course: 'CS 301 - Algorithms', score: 81, grade: 'B', date: '2025-06-03' },
  { id: '7', studentName: 'Aisha Mohammed', course: 'ENG 105 - Composition', score: 95, grade: 'A', date: '2025-06-02' },
  { id: '8', studentName: 'Ethan Brown', course: 'MATH 201 - Calculus II', score: 58, grade: 'D', date: '2025-06-02' },
];

export const mockGradeDistribution: GradeDistribution[] = [
  { grade: 'A', count: 24, fill: '#059669' },
  { grade: 'B', count: 38, fill: '#10B981' },
  { grade: 'C', count: 22, fill: '#F59E0B' },
  { grade: 'D', count: 10, fill: '#F97316' },
  { grade: 'F', count: 6, fill: '#EF4444' },
];

export const mockTrendData = [
  { day: 'Mon', essays: 12 },
  { day: 'Tue', essays: 18 },
  { day: 'Wed', essays: 15 },
  { day: 'Thu', essays: 22 },
  { day: 'Fri', essays: 20 },
  { day: 'Sat', essays: 8 },
  { day: 'Sun', essays: 10 },
];

export const defaultRubricCriteria: RubricCriterion[] = [
  { id: '1', name: 'Critical Thinking', maxScore: 40, score: 34 },
  { id: '2', name: 'Argumentation & Evidence', maxScore: 40, score: 32 },
  { id: '3', name: 'Structure & Grammar', maxScore: 20, score: 16 },
];

export const sampleEssay = `The Role of Artificial Intelligence in Modern Education

Artificial Intelligence has emerged as one of the most transformative technologies of the 21st century, reshaping industries ranging from healthcare to finance. However, perhaps nowhere is its potential more profound and consequential than in the field of education. This essay argues that AI, when thoughtfully integrated into educational systems, can personalize learning experiences, automate administrative tasks, and provide real-time feedback—ultimately creating a more equitable and effective educational landscape.

First, AI-powered adaptive learning platforms have demonstrated remarkable success in personalizing instruction to individual student needs. Unlike traditional one-size-fits-all approaches, systems like Carnegie Learning and DreamBox analyze student performance patterns in real time, adjusting difficulty levels and content delivery accordingly. Research by the Bill & Melinda Gates Foundation found that students using AI-adaptive platforms showed a 34% improvement in mathematical proficiency compared to control groups. This data suggests that AI can address one of education's most persistent challenges: accommodating diverse learning styles within a single classroom.

Second, AI automation can significantly reduce the administrative burden on educators, allowing them to focus on what matters most—teaching. According to a 2023 survey by the National Education Association, teachers spend an average of 12 hours per week on grading, lesson planning, and administrative paperwork. AI tools can automate routine grading tasks, generate personalized lesson plans, and even handle parent communication. A study at Georgia State University found that AI-assisted administrative workflows saved faculty an average of 8 hours per week, which was reinvested into student mentorship and curriculum development.

However, critics raise valid concerns about equity and accessibility. The digital divide remains a significant barrier, with students from lower-income households having less access to AI-enabled tools. Additionally, there are legitimate concerns about data privacy and the potential for algorithmic bias to perpetuate existing educational inequalities. These challenges must be addressed through thoughtful policy and inclusive design.

In conclusion, while AI is not a panacea for education's complex challenges, its potential to personalize learning, reduce administrative burdens, and provide actionable insights is undeniable. The path forward requires balanced implementation that prioritizes equity, privacy, and the irreplaceable human elements of teaching.`;

export const mockSyllabusData: SyllabusData = {
  courseTitle: 'Introduction to Artificial Intelligence',
  department: 'Computer Science',
  academicYear: '2025-2026',
  duration: 16,
  objectives: 'Understand fundamental AI concepts including search algorithms, knowledge representation, machine learning basics, and ethical considerations in AI development.',
  weeks: [
    {
      week: 1,
      topic: 'Foundations of AI & Historical Context',
      readings: [
        'Russell & Norvig — Chapter 1: Introduction',
        'Turing, A. (1950) — "Computing Machinery and Intelligence"',
      ],
      assignments: [
        'Reading response: "What is Intelligence?" (500 words)',
        'Timeline of AI milestones research task',
      ],
      rubric: [
        'Demonstrates understanding of key historical developments',
        'Engages critically with Turing\'s arguments',
        'Clear and concise written expression',
      ],
    },
    {
      week: 2,
      topic: 'Search Algorithms & Problem Solving',
      readings: [
        'Russell & Norvig — Chapter 3: Solving Problems by Searching',
        'Dijkstra, E. (1959) — "A Note on Two Problems in Connexion with Graphs"',
      ],
      assignments: [
        'Implement BFS and DFS for a maze-solving problem',
        'Problem set: Heuristic search analysis',
      ],
      rubric: [
        'Correct implementation of search algorithms',
        'Analysis of time/space complexity',
        'Quality of heuristic function design',
      ],
    },
    {
      week: 3,
      topic: 'Knowledge Representation & Logic',
      readings: [
        'Russell & Norvig — Chapter 7: Logical Agents',
        'McCarthy, J. (1959) — "Programs with Common Sense"',
      ],
      assignments: [
        'Propositional logic problem set',
        'Build a simple knowledge base using first-order logic',
      ],
      rubric: [
        'Accuracy of logical representations',
        'Correct application of inference rules',
        'Completeness of knowledge base design',
      ],
    },
    {
      week: 4,
      topic: 'Machine Learning Fundamentals',
      readings: [
        'Mitchell, T. (1997) — Chapter 1: Concept Learning',
        'Domingos, P. (2012) — "A Few Useful Things to Know About Machine Learning"',
      ],
      assignments: [
        'Implement a decision tree classifier',
        'Data preprocessing and feature selection exercise',
      ],
      rubric: [
        'Correct implementation of learning algorithm',
        'Quality of data preparation and analysis',
        'Interpretation of model performance metrics',
      ],
    },
  ],
};

export const mockGradingResult = {
  totalScore: 82,
  maxTotalScore: 100,
  grade: 'B+',
  criteria: [
    { id: '1', name: 'Critical Thinking', maxScore: 40, score: 34 },
    { id: '2', name: 'Argumentation & Evidence', maxScore: 40, score: 32 },
    { id: '3', name: 'Structure & Grammar', maxScore: 20, score: 16 },
  ],
  strengths: [
    'Strong thesis statement with a clear, defensible position throughout the essay',
    'Excellent use of empirical evidence and citations to support claims (Gates Foundation, NEA survey data)',
    'Well-structured argument that acknowledges counterarguments before reinforcing the main thesis',
  ],
  improvements: [
    'Consider deepening the analysis of algorithmic bias—mention specific case studies for stronger impact',
    'The conclusion could be more forward-looking; suggest concrete policy recommendations',
    'Some paragraphs exceed 5-6 sentences; breaking them up would improve readability and flow',
  ],
  references: [
    'Luckin, R. (2018). "Machine Learning and Human Intelligence: The Future of Education"',
    'Holmes, W. et al. (2019). "Artificial Intelligence in Education: Promises and Implications for Teaching and Learning"',
    'Pedró, F. et al. (2021). "AI and Education: Guidance for Policy-Makers" — UNESCO Report',
  ],
};

export const analyticsHistoryData: GradingRecord[] = [
  { id: 'a1', studentName: 'Emma Thompson', course: 'CS 301 - Algorithms', score: 88, grade: 'A', date: '2025-06-05' },
  { id: 'a2', studentName: 'James Chen', course: 'CS 301 - Algorithms', score: 74, grade: 'B', date: '2025-06-05' },
  { id: 'a3', studentName: 'Sofia Patel', course: 'MATH 201 - Calculus II', score: 92, grade: 'A', date: '2025-06-04' },
  { id: 'a4', studentName: 'Liam O\'Brien', course: 'MATH 201 - Calculus II', score: 65, grade: 'C', date: '2025-06-04' },
  { id: 'a5', studentName: 'Olivia Kim', course: 'ENG 105 - Composition', score: 78, grade: 'B', date: '2025-06-03' },
  { id: 'a6', studentName: 'Noah Williams', course: 'CS 301 - Algorithms', score: 81, grade: 'B', date: '2025-06-03' },
  { id: 'a7', studentName: 'Aisha Mohammed', course: 'ENG 105 - Composition', score: 95, grade: 'A', date: '2025-06-02' },
  { id: 'a8', studentName: 'Ethan Brown', course: 'MATH 201 - Calculus II', score: 58, grade: 'D', date: '2025-06-02' },
  { id: 'a9', studentName: 'Mia Johnson', course: 'CS 301 - Algorithms', score: 71, grade: 'B', date: '2025-06-01' },
  { id: 'a10', studentName: 'Lucas Garcia', course: 'MATH 201 - Calculus II', score: 45, grade: 'F', date: '2025-06-01' },
  { id: 'a11', studentName: 'Charlotte Lee', course: 'ENG 105 - Composition', score: 83, grade: 'B', date: '2025-05-31' },
  { id: 'a12', studentName: 'Benjamin Taylor', course: 'CS 301 - Algorithms', score: 90, grade: 'A', date: '2025-05-31' },
];