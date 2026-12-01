export type Product = 'shampoo' | 'serum';
export interface SimulationState {
  step: number; highlight: string | null; focus: string | null;
  factors: string[]; aging: number; labels: boolean;
}
export interface CareState {
  product: Product; stage: number; playing: boolean; mode: 'play' | 'ba'; after: boolean;
}
export interface SimulationController {
  goStep(step: number): void;
  setAging(percent: number): void;
  setFactors(keys: string[]): void;
  focusPart(part: string): void;
  clearFocus(overview?: boolean): void;
  highlight(key: string): void;
  toggleLabels(): void;
  resetCamera(): void;
  setProduct(product: Product): void;
  setStage(stage: number): void;
  togglePlaying(): void;
  compare(after: boolean): void;
  dispose(): void;
}
export interface SimulationOptions {
 onState(state: SimulationState): void;
 onCare(state: CareState): void;
 onError(message: string): void;
}
