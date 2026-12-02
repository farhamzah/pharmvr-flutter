import {useEffect, useRef, useState} from 'react';
import type {DepartmentId} from '../components/lobby/factory/factoryLayout';
import {factoryPracticeQuestions} from './factoryPretestQuestions';
import './factoryPracticePretest.css';

export default function FactoryPracticePretest({department, hasDestination, onComplete, onClose}: {
  department: Exclude<DepartmentId, 'secondary_packing' | 'rnd'>;
  hasDestination: boolean;
  onComplete: () => void;
  onClose: () => void;
}) {
  const {title, questions} = factoryPracticeQuestions[department];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[step];
  const answered = Object.keys(answers).length;
  const last = step === questions.length - 1;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  useEffect(() => {
    heading.current?.focus();
  }, [step, finished]);

  const next = () => {
    if (answers[question.id] === undefined) return;
    if (!last) {
      setStep(step + 1);
      return;
    }
    if (answered === questions.length) {
      onComplete();
      setFinished(true);
    }
  };

  return <dialog className="factory-practice" ref={dialog} aria-labelledby="factory-practice-title"
    onCancel={event => {event.preventDefault(); onClose();}}>
    <header>
      <div>
        <small>PHARMVR · LATIHAN LOKAL</small>
        <h2 id="factory-practice-title">Pretest {title}</h2>
      </div>
      <button type="button" aria-label="Tutup pretest" onClick={onClose}>Tutup</button>
    </header>
    <div className="factory-practice-body">
      <p className="factory-practice-notice">Draf 10 soal untuk review. Jawaban latihan hanya berlaku di pratinjau ini.</p>
      {finished ? <>
        <h3 ref={heading} tabIndex={-1}>Latihan selesai</h3>
        <p>{hasDestination ? 'Kembali ke pintu dan tekan E atau sentuh Periksa akses untuk melanjutkan simulasi lokal.'
          : 'Soal latihan telah selesai. Ruang tujuan General Affair belum tersedia.'}</p>
      </> : <>
        <div className="factory-practice-progress">
          <span>Soal {step + 1} dari {questions.length}</span>
          <span>{answered}/{questions.length} dijawab</span>
        </div>
        <progress value={answered} max={questions.length} aria-label="Jumlah soal dijawab"/>
        <h3 ref={heading} id="factory-practice-question" tabIndex={-1}>{question.prompt}</h3>
        <fieldset aria-labelledby="factory-practice-question">
          {question.options.map((option, index) => <label key={option}>
            <input type="radio" name="factory-practice-choice" checked={answers[question.id] === index}
              onChange={() => setAnswers(previous => ({...previous, [question.id]: index}))}/>
            <span>{option}</span>
          </label>)}
        </fieldset>
      </>}
    </div>
    <footer>
      {finished ? <button type="button" className="factory-practice-primary" onClick={onClose}>Kembali ke pintu</button> : <>
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Sebelumnya</button>
        <button type="button" className="factory-practice-primary" onClick={next}
          disabled={answers[question.id] === undefined || (last && answered !== questions.length)}>
          {last ? 'Selesaikan latihan' : 'Lanjut'}
        </button>
      </>}
    </footer>
  </dialog>;
}
