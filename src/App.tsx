import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Tags, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ExplorationPanel } from '@/components/ExplorationPanel';
import { AgeControl } from '@/components/SimulationSettings';
import SolutionSection from '@/components/SolutionSection';
import { PARTS, STEPS } from '@/data/content';
import type { CareState, SimulationController, SimulationState } from '@/engine/types';
import './app.css';

const INITIAL: SimulationState = { step: 0, highlight: null, focus: null, factors: [], aging: 0, labels: true };
const INITIAL_CARE: CareState = { product: 'shampoo', stage: 0, playing: true, mode: 'play', after: true };

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const [controller, setController] = useState<SimulationController | null>(null);
  const [state, setState] = useState(INITIAL);
  const [care, setCare] = useState(INITIAL_CARE);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    let instance: SimulationController | undefined;
    import('@/engine/simulation.js').then(({ createSimulation }) => {
      if (cancelled || !root.current) return;
      instance = createSimulation(root.current, {
        onState: (value) => { if (!cancelled) setState(value); },
        onCare: (value) => { if (!cancelled) setCare(value); },
        onError: (message) => { if (!cancelled) setError(message); },
      });
      setController(instance);
    }).catch((cause: unknown) => {
      console.error('Không thể khởi tạo mô hình 3D:', cause);
      if (!cancelled) setError('Không thể khởi tạo mô hình 3D. Hãy kiểm tra trình duyệt có hỗ trợ WebGL và bật tăng tốc phần cứng, sau đó tải lại trang.');
    });
    return () => { cancelled = true; instance?.dispose(); };
  }, []);
  const toSolution = () => document.getElementById('solution')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const focus = state.focus ? PARTS[state.focus as keyof typeof PARTS] : null;
  return <div ref={root} className="scalp-lab">
    <a href="#exploration-content" className="skip-link">Đến nội dung khám phá</a>
    <div className="app">
      <header><h1>Cơ chế lão hóa tóc &amp; da đầu</h1><p>Mô hình 3D tương tác · Kéo để xoay · Cuộn để phóng to · Bấm vào bộ phận để xem cận cảnh</p><Button variant="outline" className="solbtn" onClick={toSolution}>Giải pháp chăm sóc <ArrowDown data-icon="inline-end" /></Button></header>
      <section id="viewer" aria-label="Mô hình 3D cấu trúc tóc và da đầu" aria-busy={!controller && !error}>
        <div id="labels" />
        {!controller && !error ? <div className="model-loading" role="status"><span className="loading-orbit" aria-hidden="true" />Đang dựng mô hình 3D…</div> : null}
        {error ? <Alert variant="destructive" className="model-error"><AlertTitle>Chưa thể hiển thị mô hình</AlertTitle><AlertDescription>{error}</AlertDescription><Button variant="outline" onClick={() => location.reload()}>Tải lại trang</Button></Alert> : null}
        <div className="topbar"><Button variant={state.labels ? 'default' : 'outline'} className={cn('pill', state.labels && 'on')} aria-pressed={state.labels} onClick={() => controller?.toggleLabels()} disabled={!controller}><Tags data-icon="inline-start" />Chú thích</Button><Button variant="outline" className="pill" onClick={() => controller?.resetCamera()} disabled={!controller}><RotateCcw data-icon="inline-start" />Góc nhìn ban đầu</Button></div>
        {focus ? <div id="info" className="show" role="region" aria-label="Thông tin bộ phận"><Button variant="ghost" size="icon" className="x" aria-label="Đóng thông tin bộ phận" onClick={() => controller?.clearFocus(false)}><X /></Button><h3>{focus.t}</h3><p>{focus.d}</p><div className="ib"><Button variant="outline" className="btn" onClick={() => controller?.clearFocus(true)}><ArrowLeft data-icon="inline-start" />Xem toàn cảnh</Button></div></div> : null}
        {state.step !== 4 ? <AgeControl value={state.aging} controller={controller} /> : null}
      </section>
      <aside aria-label="Khám phá cơ chế lão hóa">
        <Tabs className="exploration-tabs" value={String(state.step)} onValueChange={(value) => controller?.goStep(Number(value))}>
          <TabsList className="tabs" aria-label="Các bước khám phá">{STEPS.map((step, index) => <TabsTrigger key={step.s} className={cn('tab', index === state.step && 'on', index < state.step && 'done')} value={String(index)} disabled={!controller}><i aria-hidden="true">{index + 1}</i>{step.s}</TabsTrigger>)}</TabsList>
          <div className="content" id="exploration-content" tabIndex={-1}>{STEPS.map((step, index) => <TabsContent key={step.s} value={String(index)} className="exploration-tab-content"><ExplorationPanel state={state} controller={controller} /></TabsContent>)}</div>
        </Tabs>
        <div className="nav"><Button variant="outline" className="btn" disabled={!controller || state.step === 0} onClick={() => controller?.goStep(state.step - 1)}><ArrowLeft data-icon="inline-start" />Trước</Button><span className="step-number" aria-live="polite">{state.step + 1} / {STEPS.length}</span><Button className="btn pri" disabled={!controller} onClick={() => state.step === STEPS.length - 1 ? toSolution() : controller?.goStep(state.step + 1)}>{state.step === STEPS.length - 1 ? 'Giải pháp' : 'Tiếp'}{state.step === STEPS.length - 1 ? <ArrowDown data-icon="inline-end" /> : <ArrowRight data-icon="inline-end" />}</Button></div>
      </aside>
    </div>
    <SolutionSection controller={controller} state={care} />
  </div>;
}
