export type Reading = number | string;
export type Readings = Readonly<Record<string, Reading>>;

export type OperationInput =
  | { kind: 'choice'; label: string; options: readonly { id: string; label: string }[] }
  | { kind: 'quantity'; label: string; min: number; max: number; step: number };

type OperationContext = {
  attemptId: string;
  input: Reading | null;
  previous: Readings;
  variant: 'normal' | 'deviation';
};
type Observation = Readings | ((context: OperationContext) => Readings);

export type Operation = {
  id: string;
  label: string;
  evidence: string;
  input?: OperationInput;
  observe: Observation;
  check?: (context: OperationContext) => string | undefined;
};

export type Deviation = {
  operation: string;
  observation: string;
  corrections: readonly { id: string; label: string }[];
  allowedCorrection: string;
  recheck: string;
};

export type ActivityDefinition = {
  title: string;
  area: 'design' | 'pre' | 'formulation' | 'pilot' | 'testing' | 'stability' | 'review';
  equipment: readonly string[];
  brief: string;
  vira: string;
  operations: readonly Operation[];
  deviation: Deviation;
};

export function task(id: string, label: string, evidence: string, observe: Observation): Operation {
  return { id, label, evidence, observe };
}

export function choose(
  id: string,
  label: string,
  evidence: string,
  inputLabel: string,
  options: readonly (readonly [id: string, label: string])[],
  observe: Observation,
  expected?: readonly [value: string, message: string],
): Operation {
  return {
    id, label, evidence, observe,
    input: { kind: 'choice', label: inputLabel, options: options.map(([id, label]) => ({ id, label })) },
    check: expected ? ({ input }) => input === expected[0] ? undefined : expected[1] : undefined,
  };
}

export function adjust(
  id: string,
  label: string,
  evidence: string,
  inputLabel: string,
  range: readonly [min: number, max: number, step: number],
  observe: Observation,
): Operation {
  const [min, max, step] = range;
  return { id, label, evidence, observe, input: { kind: 'quantity', label: inputLabel, min, max, step } };
}

export function disturbance(
  operation: string,
  observation: string,
  correctiveAction: string,
  recheck: string,
  prematureAction: string,
): Deviation {
  return {
    operation, observation, recheck,
    corrections: [
      { id: 'continue', label: prematureAction },
      { id: 'correct', label: correctiveAction },
    ],
    allowedCorrection: 'correct',
  };
}

export const round = (value: number): number => Math.round(value * 100) / 100;
