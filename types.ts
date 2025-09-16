
export type Screen = 'start' | 'quiz' | 'report';
export type Answer = 'izquierda' | 'derecha' | 'no-mueve';
export type Curve = 'demanda' | 'oferta';

export interface Question {
  name: string;
  event: string;
  correct: Answer;
  explanation: string;
  curve: Curve;
}
