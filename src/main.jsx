import { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Crown,
  Gamepad2,
  GraduationCap,
  LayoutDashboard,
  Lock,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import "./styles.css";

const levels = [
  {
    id: "level-1",
    title: "Level 1: Scale Factors",
    badge: "Start",
    passMark: 3,
    note: "Similar figures have the same shape. Their matching sides are multiplied by the same scale factor.",
    questions: [
      {
        prompt: "Shape A has a side of 4 cm. The matching side on Shape B is 12 cm. What is the scale factor from A to B?",
        options: ["3", "8", "16", "1/3"],
        answer: "3",
      },
      {
        prompt: "A triangle is enlarged by scale factor 2. A side was 7 cm. What is the new length?",
        options: ["9 cm", "14 cm", "3.5 cm", "49 cm"],
        answer: "14 cm",
      },
      {
        prompt: "Two similar rectangles have matching sides 15 cm and 5 cm. What is the scale factor from the smaller to larger rectangle?",
        options: ["10", "20", "3", "1/3"],
        answer: "3",
      },
      {
        prompt: "If the scale factor is 4 and the original side is 6 cm, what is the enlarged side?",
        options: ["10 cm", "24 cm", "2 cm", "18 cm"],
        answer: "24 cm",
      },
    ],
  },
  {
    id: "level-2",
    title: "Level 2: Missing Lengths",
    badge: "Upgrade",
    passMark: 3,
    note: "To find a missing side, compare matching sides first. Use multiply or divide by the scale factor.",
    questions: [
      {
        prompt: "Two similar triangles have matching sides 6 cm and 18 cm. Another side on the small triangle is 5 cm. Find the matching large side.",
        options: ["15 cm", "23 cm", "30 cm", "11 cm"],
        answer: "15 cm",
      },
      {
        prompt: "A large rectangle is similar to a small rectangle. The scale factor from small to large is 5. A large side is 40 cm. What was the small side?",
        options: ["8 cm", "35 cm", "45 cm", "200 cm"],
        answer: "8 cm",
      },
      {
        prompt: "A shape is reduced by scale factor 1/2. A side was 18 cm. What is the new side?",
        options: ["9 cm", "16 cm", "36 cm", "20 cm"],
        answer: "9 cm",
      },
      {
        prompt: "Two similar figures have scale factor 3 from A to B. A side on B is 27 cm. Find the matching side on A.",
        options: ["81 cm", "30 cm", "9 cm", "24 cm"],
        answer: "9 cm",
      },
    ],
  },
  {
    id: "level-3",
    title: "Level 3: Perimeter and Area",
    badge: "Boss",
    passMark: 4,
    note: "Lengths and perimeter use the scale factor. Area uses the square of the scale factor.",
    questions: [
      {
        prompt: "Two similar shapes have scale factor 3. The smaller area is 10 cm2. What is the larger area?",
        options: ["30 cm2", "60 cm2", "90 cm2", "100 cm2"],
        answer: "90 cm2",
      },
      {
        prompt: "A rectangle is enlarged by scale factor 4. Its original perimeter is 18 cm. What is the new perimeter?",
        options: ["22 cm", "36 cm", "72 cm", "288 cm"],
        answer: "72 cm",
      },
      {
        prompt: "Two similar shapes have areas 12 cm2 and 108 cm2. What is the length scale factor from smaller to larger?",
        options: ["3", "6", "9", "96"],
        answer: "3",
      },
      {
        prompt: "A shape is enlarged by scale factor 5. Its area becomes how many times larger?",
        options: ["5 times", "10 times", "20 times", "25 times"],
        answer: "25 times",
      },
      {
        prompt: "Two similar triangles have perimeters 14 cm and 42 cm. A small side is 8 cm. Find the matching large side.",
        options: ["16 cm", "20 cm", "24 cm", "28 cm"],
        answer: "24 cm",
      },
    ],
  },
];

async function readApiJson(response) {
  const text = await response.text();

  if (!text) {
    throw new Error(
      "API did not respond. Run with `npx vercel dev` for database saving, not only `npm run dev`."
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      "API returned a non-JSON response. Check that the Vercel API is running and MySQL environment variables are set."
    );
  }
}

function App() {
  const [view, setView] = useState("learn");
  const [studentName, setStudentName] = useState("");
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [activeLevelIndex, setActiveLevelIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [saveStatus, setSaveStatus] = useState("");
  const activeLevel = levels[activeLevelIndex];

  const score = useMemo(() => {
    return activeLevel.questions.reduce((total, question, index) => {
      return total + (answers[index] === question.answer ? 1 : 0);
    }, 0);
  }, [activeLevel, answers]);

  const selectLevel = (index) => {
    if (index + 1 > unlockedLevel) return;
    setActiveLevelIndex(index);
    setAnswers({});
    setResult(null);
    setSaveStatus("");
    setView("quiz");
  };

  const submitQuiz = async () => {
    const nextResult = {
      score,
      total: activeLevel.questions.length,
      passed: score >= activeLevel.passMark,
    };
    setResult(nextResult);

    if (nextResult.passed && activeLevelIndex + 1 < levels.length) {
      setUnlockedLevel(Math.max(unlockedLevel, activeLevelIndex + 2));
    }

    if (!studentName.trim()) {
      setSaveStatus("Add the student name to save this attempt.");
      return;
    }

    try {
      setSaveStatus("Saving attempt...");
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          levelId: activeLevel.id,
          levelTitle: activeLevel.title,
          score,
          total: activeLevel.questions.length,
          answers: activeLevel.questions.map((question, index) => ({
            prompt: question.prompt,
            selected: answers[index] || "",
            correct: question.answer,
            isCorrect: answers[index] === question.answer,
          })),
        }),
      });
      const data = await readApiJson(response);

      if (!response.ok) {
        throw new Error(data.error || "Could not save attempt.");
      }

      setSaveStatus("Attempt saved to database.");
    } catch (error) {
      setSaveStatus(`Save failed: ${error.message}`);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={26} />
          </div>
          <div>
            <span>Edexcel Form 3</span>
            <strong>Similar Figures Lab</strong>
          </div>
        </div>

        <label className="student-field">
          Student name
          <input
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Type student name"
          />
        </label>

        <nav>
          <button className={view === "learn" ? "active" : ""} onClick={() => setView("learn")}>
            <BookOpen size={18} />
            Notes
          </button>
          <button className={view === "quiz" ? "active" : ""} onClick={() => setView("quiz")}>
            <Gamepad2 size={18} />
            Quiz Game
          </button>
          <button className={view === "teacher" ? "active" : ""} onClick={() => setView("teacher")}>
            <LayoutDashboard size={18} />
            Teacher View
          </button>
        </nav>

        <div className="level-list">
          {levels.map((level, index) => (
            <button
              key={level.id}
              className={`level-button ${index === activeLevelIndex ? "selected" : ""}`}
              disabled={index + 1 > unlockedLevel}
              onClick={() => selectLevel(index)}
            >
              <span>{level.badge}</span>
              <strong>{level.title}</strong>
              {index + 1 > unlockedLevel ? <Lock size={16} /> : <ChevronRight size={16} />}
            </button>
          ))}
        </div>
      </aside>

      <main>
        {view === "learn" && <LearnView onStart={() => setView("quiz")} />}
        {view === "quiz" && (
          <QuizView
            activeLevel={activeLevel}
            activeLevelIndex={activeLevelIndex}
            answers={answers}
            result={result}
            saveStatus={saveStatus}
            score={score}
            setAnswers={setAnswers}
            submitQuiz={submitQuiz}
            reset={() => {
              setAnswers({});
              setResult(null);
              setSaveStatus("");
            }}
          />
        )}
        {view === "teacher" && <TeacherView />}
      </main>
    </div>
  );
}

function LearnView({ onStart }) {
  return (
    <section className="page">
      <div className="hero">
        <div>
          <p className="eyebrow">Student notes</p>
          <h1>Similar figures, scale factor, perimeter and area</h1>
          <p>
            Similar figures have the same shape. Their angles stay equal, and
            matching sides grow or shrink by the same scale factor.
          </p>
          <button className="primary-action" onClick={onStart}>
            <Gamepad2 size={18} />
            Start Level 1
          </button>
        </div>
        <div className="figure-board" aria-label="Similar rectangles visual">
          <div className="shape small-shape">A</div>
          <div className="scale-arrow">scale factor 2</div>
          <div className="shape large-shape">B</div>
        </div>
      </div>

      <div className="notes-grid">
        <NoteCard
          icon={<CircleHelp size={20} />}
          title="How to find scale factor"
          body="Divide a matching side on the new figure by the matching side on the original figure."
          example="12 cm / 4 cm = 3"
        />
        <NoteCard
          icon={<Sparkles size={20} />}
          title="Missing side"
          body="Once the scale factor is known, multiply or divide matching lengths."
          example="Small side 5 cm, scale factor 3, large side 15 cm"
        />
        <NoteCard
          icon={<Trophy size={20} />}
          title="Area warning"
          body="Area does not use the normal scale factor. It uses the scale factor squared."
          example="Scale factor 4 gives area factor 16"
        />
      </div>

      <div className="formula-strip">
        <strong>Key formulas</strong>
        <span>Scale factor = new length / original length</span>
        <span>New length = original length x scale factor</span>
        <span>Area scale factor = scale factor x scale factor</span>
      </div>
    </section>
  );
}

function NoteCard({ icon, title, body, example }) {
  return (
    <article className="note-card">
      <div className="note-icon">{icon}</div>
      <h2>{title}</h2>
      <p>{body}</p>
      <code>{example}</code>
    </article>
  );
}

function QuizView({
  activeLevel,
  activeLevelIndex,
  answers,
  result,
  saveStatus,
  score,
  setAnswers,
  submitQuiz,
  reset,
}) {
  const complete = Object.keys(answers).length === activeLevel.questions.length;

  return (
    <section className="page">
      <div className="quiz-header">
        <div>
          <p className="eyebrow">Quiz Game</p>
          <h1>{activeLevel.title}</h1>
          <p>{activeLevel.note}</p>
        </div>
        <div className="score-box">
          <Crown size={22} />
          <strong>{score}</strong>
          <span>/ {activeLevel.questions.length}</span>
        </div>
      </div>

      <div className="progress-track">
        {levels.map((level, index) => (
          <div key={level.id} className={index <= activeLevelIndex ? "progress-dot done" : "progress-dot"} />
        ))}
      </div>

      <div className="question-stack">
        {activeLevel.questions.map((question, questionIndex) => (
          <article className="question-card" key={question.prompt}>
            <div className="question-title">
              <span>Q{questionIndex + 1}</span>
              <p>{question.prompt}</p>
            </div>
            <div className="options-grid">
              {question.options.map((option) => (
                <button
                  key={option}
                  className={answers[questionIndex] === option ? "option selected" : "option"}
                  onClick={() =>
                    setAnswers((current) => ({
                      ...current,
                      [questionIndex]: option,
                    }))
                  }
                >
                  {option}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="quiz-actions">
        <button className="secondary-action" onClick={reset}>
          <RefreshCw size={18} />
          Reset
        </button>
        <button className="primary-action" disabled={!complete} onClick={submitQuiz}>
          <Save size={18} />
          Submit and Save
        </button>
      </div>

      {result && (
        <div className={result.passed ? "result-banner passed" : "result-banner"}>
          <CheckCircle2 size={22} />
          <div>
            <strong>
              {result.passed ? "Level cleared" : "Try this level again"}: {result.score}/{result.total}
            </strong>
            <span>{saveStatus}</span>
          </div>
        </div>
      )}
    </section>
  );
}

function TeacherView() {
  const [pin, setPin] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const filteredAttempts = attempts.filter((attempt) =>
    attempt.studentName.toLowerCase().includes(search.toLowerCase())
  );

  const loadAttempts = async () => {
    try {
      setStatus("Loading results...");
      const response = await fetch("/api/attempts", {
        headers: { "x-admin-pin": pin },
      });
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Could not load results.");
      setAttempts(data.attempts);
      setStatus(`Loaded ${data.attempts.length} attempts.`);
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <section className="page">
      <div className="teacher-header">
        <div>
          <p className="eyebrow">Teacher View</p>
          <h1>Student quiz attempts</h1>
          <p>View saved answers, levels, scores and submission times from MySQL.</p>
        </div>
        <Users size={44} />
      </div>

      <div className="teacher-tools">
        <label>
          Admin PIN
          <input value={pin} onChange={(event) => setPin(event.target.value)} type="password" />
        </label>
        <button className="primary-action" onClick={loadAttempts}>
          <Search size={18} />
          Load Results
        </button>
        <label>
          Search student
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Student name" />
        </label>
      </div>

      <p className="status-line">{status}</p>

      <div className="results-table-wrap">
        <table className="results-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Level</th>
              <th>Score</th>
              <th>Saved</th>
            </tr>
          </thead>
          <tbody>
            {filteredAttempts.map((attempt) => (
              <tr key={attempt.id}>
                <td>{attempt.studentName}</td>
                <td>{attempt.levelTitle}</td>
                <td>
                  {attempt.score}/{attempt.total}
                </td>
                <td>{new Date(attempt.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
