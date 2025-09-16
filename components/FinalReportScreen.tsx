
import React from 'react';
import { Button } from './Button';

interface FinalReportScreenProps {
  score: number;
  onRestart: () => void;
}

export const FinalReportScreen: React.FC<FinalReportScreenProps> = ({ score, onRestart }) => {
  const isApproved = score >= 60;

  return (
    <div className="flex flex-col items-center justify-center gap-6 min-h-[400px]">
      <h2 className="text-3xl md:text-4xl font-bold text-slate-800">¡Desafío Completado!</h2>
      <h3 className="text-2xl font-semibold">
        Tu puntaje final es de <span className="font-extrabold text-blue-600">{score}</span>/100 puntos.
      </h3>
      <p className={`text-2xl font-bold py-3 px-6 rounded-lg transition-all duration-500 ${isApproved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        {isApproved ? "¡Felicidades! Has APROBADO el desafío." : "Lo siento, has REPROBADO el desafío."}
      </p>
      <div className="flex gap-4">
        <Button onClick={onRestart}>Reiniciar Quiz</Button>
      </div>
    </div>
  );
};
