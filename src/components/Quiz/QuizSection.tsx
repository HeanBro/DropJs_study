import { useState } from 'react';
import './QuizSection.css';

/* ── Types ── */
export interface QuizQuestion {
  id: string;
  type: 'choice' | 'multi-choice' | 'code-fill' | 'design' | 'essay';
  difficulty: 1 | 2 | 3 | 4 | 5;
  question: string;
  code?: string;
  options?: string[];
  answer: string | string[];
  explanation: string;
  tags?: string[];
}

interface QuizSectionProps {
  title: string;
  questions: QuizQuestion[];
  onComplete?: (score: number) => void;
}

/* ── Component ── */
export default function QuizSection({ title, questions, onComplete }: QuizSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const current = questions[currentIndex];

  function handleSelectAnswer(questionId: string, answer: string) {
    if (showResult[questionId]) return;
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  }

  function handleCheckAnswer(questionId: string) {
    setShowResult(prev => ({ ...prev, [questionId]: true }));
  }

  function handleSubmitAll() {
    let correct = 0;
    questions.forEach(q => {
      if (q.type === 'choice' || q.type === 'code-fill') {
        if (answers[q.id] === q.answer) correct++;
      }
    });
    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);
    onComplete?.(finalScore);
  }

  function getDifficultyStars(d: number) {
    return '★'.repeat(d) + '☆'.repeat(5 - d);
  }

  if (submitted) {
    return (
      <div className="quiz-section">
        <div className="quiz-result">
          <div className="quiz-result__icon">{score >= 80 ? '🎉' : score >= 60 ? '👍' : '💪'}</div>
          <h3 className="quiz-result__title">
            {score >= 80 ? '太棒了！' : score >= 60 ? '不错！' : '继续加油！'}
          </h3>
          <div className="quiz-result__score">
            <span className="quiz-result__number">{score}</span>
            <span className="quiz-result__unit">分</span>
          </div>
          <p className="quiz-result__desc">
            答对 {questions.filter(q => answers[q.id] === q.answer).length} / {questions.length} 题
          </p>
          <button
            className="btn btn--primary"
            onClick={() => { setSubmitted(false); setAnswers({}); setShowResult({}); setCurrentIndex(0); }}
          >
            重新挑战
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-section">
      <div className="quiz-section__header">
        <h3 className="quiz-section__title">📝 {title}</h3>
        <div className="quiz-section__progress">
          {currentIndex + 1} / {questions.length}
        </div>
      </div>

      <div className="quiz-card animate-fade-in" key={current.id}>
        <div className="quiz-card__meta">
          <span className={`badge badge--level-${current.difficulty}`}>
            {getDifficultyStars(current.difficulty)}
          </span>
          <span className="quiz-card__type">
            {current.type === 'choice' ? '选择题' : current.type === 'code-fill' ? '代码填空' : current.type === 'design' ? '设计题' : current.type === 'essay' ? '论述题' : '多选题'}
          </span>
        </div>

        <p className="quiz-card__question">{current.question}</p>

        {current.code && (
          <pre className="quiz-card__code"><code>{current.code}</code></pre>
        )}

        {current.options && (
          <div className="quiz-card__options">
            {current.options.map((opt, i) => {
              const letter = String.fromCharCode(65 + i);
              const isSelected = answers[current.id] === letter;
              const isRevealed = showResult[current.id];
              const isCorrect = current.answer === letter;

              return (
                <button
                  key={i}
                  className={`quiz-card__option ${isSelected ? 'quiz-card__option--selected' : ''} ${isRevealed && isCorrect ? 'quiz-card__option--correct' : ''} ${isRevealed && isSelected && !isCorrect ? 'quiz-card__option--wrong' : ''}`}
                  onClick={() => handleSelectAnswer(current.id, letter)}
                >
                  <span className="quiz-card__option-letter">{letter}</span>
                  <span className="quiz-card__option-text">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {(current.type === 'code-fill' || current.type === 'essay' || current.type === 'design') && !current.options && (
          <textarea
            className="quiz-card__textarea"
            placeholder={current.type === 'code-fill' ? '在此输入代码...' : '在此输入你的答案...'}
            value={answers[current.id] || ''}
            onChange={(e) => handleSelectAnswer(current.id, e.target.value)}
            rows={current.type === 'code-fill' ? 6 : 4}
          />
        )}

        <div className="quiz-card__actions">
          {!showResult[current.id] && answers[current.id] && (
            <button className="btn btn--secondary" onClick={() => handleCheckAnswer(current.id)}>
              查看答案
            </button>
          )}
        </div>

        {showResult[current.id] && (
          <div className="quiz-card__explanation animate-fade-in">
            <div className="quiz-card__answer-label">📖 解析</div>
            <p>{current.explanation}</p>
          </div>
        )}
      </div>

      <div className="quiz-section__nav">
        <button
          className="btn btn--secondary"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex(i => i - 1)}
        >
          ← 上一题
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            className="btn btn--primary"
            onClick={() => setCurrentIndex(i => i + 1)}
          >
            下一题 →
          </button>
        ) : (
          <button className="btn btn--success" onClick={handleSubmitAll}>
            提交全部
          </button>
        )}
      </div>
    </div>
  );
}
