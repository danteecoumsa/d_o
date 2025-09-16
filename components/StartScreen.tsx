
import React from 'react';
import { Graph } from './Graph';
import { Button } from './Button';

interface StartScreenProps {
  onStart: () => void;
  loading: boolean;
  error: string | null;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, loading, error }) => {
  return (
    <>
      <div className="flex flex-col items-center justify-center gap-4 min-h-[400px]">
        <h1 className="text-4xl md:text-5xl font-bold text-blue-600">Desafío: Desplazamientos de las Curvas</h1>
        <p className="text-lg text-slate-600 max-w-2xl">
          ¡Pon a prueba tus conocimientos sobre microeconomía! Responde a 5 preguntas aleatorias y visualiza cómo los eventos afectan las curvas de oferta y demanda.
        </p>
        <div className="w-full max-w-md h-64 my-4 bg-slate-50 border border-slate-200 rounded-xl p-2">
           <Graph isStatic={true} />
        </div>
        {error && <p className="text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}
        <Button onClick={onStart} disabled={loading}>
          {loading ? 'Generando Preguntas...' : 'Empezar Desafío'}
        </Button>
      </div>
    </>
  );
};
