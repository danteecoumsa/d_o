import React, { useState, useEffect } from 'react';
import type { Question, Answer } from '../types';
import { Graph } from './Graph';
import { Button } from './Button';

interface QuizScreenProps {
  question: Question;
  onAnswer: (answer: Answer) => void;
  onNext: () => void;
  score: number;
  questionNumber: number;
  totalQuestions: number;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ question, onAnswer, onNext, score, questionNumber, totalQuestions }) => {
  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(null);
  const isAnswered = selectedAnswer !== null;

  useEffect(() => {
    setSelectedAnswer(null);
  }, [question]);

  const handleOptionClick = (answer: Answer) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    onAnswer(answer);
  };

  const isCorrect = isAnswered && selectedAnswer === question.correct;

  const options: Answer[] = ['izquierda', 'no-mueve', 'derecha'];

  return (
    <div className="flex flex-col gap-6 w-full">
      <h1 className="text-2xl md:text-3xl font-bold text-blue-600">Desafío: Desplazamientos de las Curvas</h1>
      <div className="flex justify-between w-full font-bold text-lg text-slate-600">
        <p>Puntos: <span className="text-blue-600">{score}</span></p>
        <p>Pregunta <span className="text-blue-600">{questionNumber}</span>/{totalQuestions}</p>
      </div>

      <div className="w-full text-left">
        <p className="text-xl text-slate-700 mb-4">{question.event} ¿Hacia dónde se trasladará la curva de <span className="font-bold">{question.curve}</span>?</p>
        <div className="flex flex-wrap gap-4">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => handleOptionClick(option)}
              disabled={isAnswered}
              className={`px-6 py-3 font-semibold rounded-lg border-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed
                ${isAnswered && option === question.correct ? 'bg-green-100 border-green-400 text-green-800' : ''}
                ${isAnswered && option !== question.correct && option === selectedAnswer ? 'bg-red-100 border-red-400 text-red-800' : ''}
                ${!isAnswered ? 'bg-slate-200 border-slate-300 hover:bg-slate-300 hover:border-slate-400 transform hover:-translate-y-0.5' : 'border-transparent'}`}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-center items-start gap-6 w-full">
        <div className="w-full md:w-1/2 h-80 bg-slate-50 border border-slate-200 rounded-xl p-2 flex-shrink-0">
          <Graph
            isStatic={false}
            curveToShift={question.curve}
            shiftDirection={selectedAnswer}
            key={questionNumber} // Re-mount component on new question
          />
        </div>
        <div className="w-full md:w-1/2 min-h-[10rem] flex-shrink-0">
          {isAnswered && (
            <div className={`p-4 rounded-lg text-left font-semibold transition-opacity duration-300 ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              <h3 className="text-lg font-bold mb-2">{isCorrect ? '¡Respuesta Correcta!' : 'Respuesta Incorrecta'}</h3>
              <p>{question.explanation}</p>
            </div>
          )}
        </div>
      </div>

      {isAnswered && <Button onClick={onNext}>Siguiente Pregunta</Button>}
    </div>
  );
};