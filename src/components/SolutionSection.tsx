import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PRODUCTS } from '@/data/content';
import type { CareState, Product, SimulationController } from '@/engine/types';
import { cn } from '@/lib/utils';
import './solution.css';

interface SolutionSectionProps {
  controller: SimulationController | null;
  state: CareState;
}

function ProductIcon({ product }: { product: Product }) {
  return (
    <svg width="34" height="40" viewBox="0 0 34 40" fill="none" aria-hidden="true" className="product-icon">
      {product === 'shampoo' ? <>
        <rect x="12" y="2" width="10" height="6" rx="1.5" fill="#C2560E" />
        <path d="M10 8h14l3 6v22a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V14z" fill="#F8DDBD" stroke="#C2560E" strokeWidth="2" />
        <circle cx="15" cy="24" r="2.5" fill="#fff" stroke="#C2560E" />
        <circle cx="20" cy="29" r="1.8" fill="#fff" stroke="#C2560E" />
      </> : <>
        <rect x="13" y="1" width="8" height="9" rx="4" fill="#C2560E" />
        <rect x="15" y="10" width="4" height="5" fill="#C2560E" />
        <path d="M9 15h16v20a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#FFE2A6" stroke="#C2560E" strokeWidth="2" />
        <path d="M17 21c2 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.5 1-3 3-6z" fill="#F2A93B" />
      </>}
    </svg>
  );
}

export default function SolutionSection({ controller, state }: SolutionSectionProps) {
  const product = PRODUCTS[state.product];
  const stage = product.stages[state.stage] ?? product.stages[0];
  const comparing = state.mode === 'ba';
  const captionTitle = comparing
    ? state.after
      ? `Sau khi dùng ${state.product === 'shampoo' ? 'dầu gội' : 'tinh chất'}`
      : 'Trước khi dùng – da đầu lão hóa'
    : stage.t;
  const captionDescription = comparing
    ? state.after
      ? 'Kéo để xoay và quan sát toàn bộ thay đổi trên da đầu và sợi tóc.'
      : 'Dầu thừa, vảy gàu, gốc tự do, vi mạch thưa, nang tóc teo nhỏ.'
    : stage.d;

  return (
    <section id="solution" aria-labelledby="solution-title">
      <div className="sol-head">
        <div className="kicker">Giải pháp</div>
        <h2 className="sol-title" id="solution-title">Cơ chế tác động của sản phẩm chăm sóc tóc &amp; da đầu</h2>
        <p>Xem từng bước sản phẩm tác động lên da đầu và sợi tóc. Chọn sản phẩm, bấm vào từng bước hoặc để mô hình tự phát. Dùng nút “Trước / Sau” để so sánh toàn cảnh.</p>
        <ToggleGroup
          type="single"
          value={state.product}
          onValueChange={(value: string) => {
            if (value === 'shampoo' || value === 'serum') controller?.setProduct(value);
          }}
          disabled={!controller}
          className="prod"
          id="prodTabs"
          aria-label="Sản phẩm chăm sóc"
        >
          <ToggleGroupItem value="shampoo" className={cn(state.product === 'shampoo' && 'on')} aria-label="Dầu gội">
            <ProductIcon product="shampoo" />
            <span><b>Dầu gội</b><small>Làm sạch · Cân bằng · Bảo vệ sợi tóc</small></span>
          </ToggleGroupItem>
          <ToggleGroupItem value="serum" className={cn(state.product === 'serum' && 'on')} aria-label="Tinh chất dưỡng">
            <ProductIcon product="serum" />
            <span><b>Tinh chất dưỡng</b><small>Thẩm thấu · Chống oxy hóa · Nuôi dưỡng chân tóc</small></span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="sol-grid">
        <div id="viewer2" role="region" aria-label="Mô hình 3D tác động của sản phẩm chăm sóc">
          <div id="labels2" />
          <div className="cap" id="cap" role="status" aria-live="polite" aria-atomic="true">
            <span className="capn" aria-hidden="true">{comparing ? state.after ? '✓' : '!' : state.stage + 1}</span>
            <div><b>{captionTitle}</b><small>{captionDescription}</small></div>
          </div>
          <ToggleGroup
            type="single"
            value={comparing ? state.after ? 'after' : 'before' : ''}
            onValueChange={(value: string) => {
              if (value === 'before' || value === 'after') controller?.compare(value === 'after');
            }}
            disabled={!controller}
            className="ba"
            id="ba"
            aria-label="So sánh trước và sau chăm sóc"
          >
            <ToggleGroupItem value="before" className={cn(comparing && !state.after && 'on')}>Trước</ToggleGroupItem>
            <ToggleGroupItem value="after" className={cn(comparing && state.after && 'on')}>Sau</ToggleGroupItem>
          </ToggleGroup>
          <div className={cn('inset', state.product !== 'shampoo' && 'hidden')} id="inset">
            <span id="insetTxt">Cận cảnh sợi tóc</span>
          </div>
          <div className="stagebar" aria-hidden="true"><i id="stageProg" /></div>
        </div>

        <div className="sol-panel">
          <div className="sol-ctrl">
            <Button id="play" className="btn pri" onClick={() => controller?.togglePlaying()} disabled={!controller} aria-pressed={state.playing}>
              {state.playing ? <Pause data-icon="inline-start" /> : <Play data-icon="inline-start" />}
              {state.playing ? 'Tạm dừng' : 'Phát tự động'}
            </Button>
            <span id="prodLead">{product.lead}</span>
          </div>
          <div className="stack" id="stages" aria-label="Các bước tác động">
            {product.stages.map((item, index) => (
              <Button
                key={item.k}
                variant="outline"
                className={cn('row stg', !comparing && index === state.stage && 'on')}
                onClick={() => controller?.setStage(index)}
                disabled={!controller}
                aria-pressed={!comparing && index === state.stage}
                aria-label={`Bước ${index + 1}: ${item.t}`}
              >
                <span className="n" aria-hidden="true">{index + 1}</span>
                <span className="stage-copy"><b>{item.t}</b><small>{item.d}</small><span className="pbar" aria-hidden="true"><i /></span></span>
              </Button>
            ))}
          </div>
          <div className="combo"><b>Dùng kết hợp:</b> gội sạch giúp loại bỏ dầu thừa và vảy gàu, tạo điều kiện để tinh chất thẩm thấu tốt hơn xuống chân tóc.</div>
          <p className="note">Mô phỏng mang tính minh họa cơ chế. Hiệu quả thực tế phụ thuộc vào thành phần sản phẩm và tình trạng của từng người.</p>
        </div>
      </div>
    </section>
  );
}
