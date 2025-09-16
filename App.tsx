
import React, { useState, useEffect, useCallback } from 'react';
import { StartScreen } from './components/StartScreen';
import { QuizScreen } from './components/QuizScreen';
import { FinalReportScreen } from './components/FinalReportScreen';
import { generateQuestions } from './services/geminiService';
import type { Question, Screen, Answer } from './types';
import { TOTAL_QUESTIONS } from './constants';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('start');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const newQuestions = await generateQuestions(TOTAL_QUESTIONS);
      if (newQuestions.length < TOTAL_QUESTIONS) {
        throw new Error('Failed to generate enough questions. Please try again.');
      }
      setQuestions(newQuestions);
    } catch (err) {
      console.error(err);
      setError('Could not generate questions. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const startGame = () => {
    if (questions.length > 0) {
      setScore(0);
      setCurrentQuestionIndex(0);
      setScreen('quiz');
    } else {
        fetchQuestions().then(() => {
            if(!error) {
                setScore(0);
                setCurrentQuestionIndex(0);
                setScreen('quiz');
            }
        })
    }
  };

  const handleAnswer = (answer: Answer) => {
    if (questions[currentQuestionIndex].correct === answer) {
      setScore(prev => prev + 20);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setScreen('report');
    }
  };

  const restartQuiz = async () => {
    setScreen('start');
    await fetchQuestions();
  };

  const renderScreen = () => {
    switch (screen) {
      case 'quiz':
        return (
          <QuizScreen
            question={questions[currentQuestionIndex]}
            onAnswer={handleAnswer}
            onNext={nextQuestion}
            score={score}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={TOTAL_QUESTIONS}
          />
        );
      case 'report':
        return (
          <FinalReportScreen
            score={score}
            onRestart={restartQuiz}
          />
        );
      case 'start':
      default:
        return (
          <StartScreen
            onStart={startGame}
            loading={loading}
            error={error}
          />
        );
    }
  };

  return (
    <div className="font-sans text-slate-800 flex justify-center items-center min-h-screen p-4 md:p-6">
      <main className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl shadow-slate-300/40 w-full max-w-4xl text-center flex flex-col gap-6 transition-all duration-300">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;
