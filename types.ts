
export interface Calculation {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  explanation?: string;
}

export enum CalcMode {
  STANDARD = 'STANDARD',
  SCIENTIFIC = 'SCIENTIFIC',
  AI_SOLVER = 'AI_SOLVER'
}
