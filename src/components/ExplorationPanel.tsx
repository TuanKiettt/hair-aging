import { cn } from '@/lib/utils';
import { ArrowRight, Droplets, Scissors, Waves, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PARTS, MECH } from '@/data/content';
import { FactorSettings } from '@/components/SimulationSettings';
import type { SimulationController, SimulationState } from '@/engine/types';
type Props = { state: SimulationState; controller: SimulationController | null };
const ANATOMY = ['shaft', 'follicle', 'bulb', 'papilla', 'sebaceous', 'arrector', 'artery', 'vein', 'capillary', 'sweat', 'nerve'] as const;
const HAIR = ['cuticleH', 'cortexH', 'medullaH', 'cuticleD', 'cortexD', 'hollowD'] as const;
const LAYERS = [
  { key: 'epidermis', title: 'Biểu bì', detail: 'Hàng rào bảo vệ, giữ ẩm, ngăn tác nhân gây hại', color: '#F2C2AE' },
  { key: 'dermis', title: 'Trung bì', detail: 'Collagen, mạch máu, nang tóc, tuyến bã nhờn', color: '#F2A8A0' },
  { key: 'fat', title: 'Hạ bì', detail: 'Mô mỡ đệm, giữ nhiệt, dự trữ năng lượng', color: '#F2CD77' },
];
const OUTCOME_ICONS = [Scissors, Wind, Waves, Droplets];
function HairCycle() {
  return <div className="hair-cycle"><div className="cyc-l"><span>Chu kỳ tóc khỏe mạnh</span><span>(minh họa)</span></div><div className="cycle"><span style={{ width: '85%', background: '#2f8f6b' }}>Mọc (anagen)</span><span style={{ width: '3%', background: '#e5a23a' }} /><span style={{ width: '12%', background: '#b0613a' }}>Nghỉ</span></div><div className="cyc-l"><span>Chu kỳ tóc lão hóa</span></div><div className="cycle"><span style={{ width: '62%', background: '#2f8f6b' }}>Mọc ngắn lại</span><span style={{ width: '4%', background: '#e5a23a' }} /><span style={{ width: '34%', background: '#b0613a' }}>Nghỉ kéo dài</span></div></div>;
}
export function ExplorationPanel({ state, controller }: Props) {
  const mechanism = MECH.find((item) => item.k === state.highlight);
  if (state.step === 0) return <>
    <div className="kicker">Bước 1 · Cấu trúc</div><h2>Da đầu khỏe mạnh</h2><p className="lead">Da đầu là một hệ sinh thái nhiều lớp. Mỗi sợi tóc mọc lên từ một nang tóc nằm sâu trong trung bì, được nuôi dưỡng bởi mạng lưới mạch máu dày đặc.</p>
    <div className="stack">{LAYERS.map((layer) => <Button variant="outline" className="row" key={layer.key} onClick={() => controller?.focusPart(layer.key)}><span className="sw" style={{ background: layer.color }} /><span><b>{layer.title}</b><small>{layer.detail}</small></span></Button>)}</div>
    <h4>Các bộ phận quanh nang tóc</h4><div className="parts">{ANATOMY.map((key) => <Button key={key} variant="outline" onClick={() => controller?.focusPart(key)}>{PARTS[key].t}</Button>)}</div>
    <p className="tip">Kéo thanh “Mức độ lão hóa” bên dưới mô hình để xem da đầu thay đổi theo thời gian.</p>
  </>;
  if (state.step === 1) return <><div className="kicker">Bước 2 · Tác nhân</div><h2>Yếu tố thúc đẩy lão hóa</h2><p className="lead">Bật từng yếu tố để xem tác động lên da đầu. Các tác nhân cộng dồn làm quá trình lão hóa diễn ra nhanh hơn.</p><FactorSettings factors={state.factors} controller={controller} /></>;
  if (state.step === 2) return <>
    <div className="kicker">Bước 3 · Cơ chế</div><h2>Tác nhân gây hại như thế nào?</h2><p className="lead">Các tác nhân làm tăng gốc tự do và gây viêm, dẫn đến 4 cơ chế lão hóa chính. Chọn từng cơ chế để xem vị trí trên mô hình.</p>
    <div className="stack">{MECH.map((item, index) => <Button variant="outline" key={item.k} className={cn('row mech', state.highlight === item.k && 'on')} aria-pressed={state.highlight === item.k} onClick={() => controller?.highlight(item.k)}><span className="n">{index + 1}</span><span><b>{item.n}</b></span></Button>)}</div>
    {mechanism ? <div className="detail">{mechanism.d}{mechanism.k === 'dna' ? <HairCycle /> : null}{mechanism.k === 'protein' ? <div className="btns"><Button className="btn pri" onClick={() => controller?.goStep(4)}>Xem mặt cắt sợi tóc <ArrowRight data-icon="inline-end" /></Button></div> : null}<div className="out">Hệ quả: {mechanism.out}</div></div> : null}
  </>;
  if (state.step === 3) return <>
    <div className="kicker">Bước 4 · Hậu quả</div><h2>Từ cơ chế đến dấu hiệu nhìn thấy</h2><p className="lead">Mỗi cơ chế lão hóa để lại dấu hiệu riêng trên tóc và da đầu. Bấm từng dòng để xem trên mô hình.</p>
    <div className="stack">{MECH.map((item, index) => { const Icon = OUTCOME_ICONS[index]; return <Button variant="ghost" key={item.k} className={cn('flowbtn', state.highlight === item.k && 'on')} aria-pressed={state.highlight === item.k} onClick={() => controller?.highlight(item.k)}><span className="flow"><span className="a">{item.n}</span><span className="ar" aria-hidden="true">→</span><span className="c"><Icon /><span><b>{item.out}</b><small>{item.od}</small></span></span></span></Button>; })}</div>
  </>;
  return <>
    <div className="kicker">Bước 5 · Sợi tóc</div><h2>Mặt cắt sợi tóc</h2><p className="lead">Khi keratin bị oxy hóa, sợi tóc thay đổi từ ngoài vào trong. Bấm từng phần để xem cận cảnh vảy biểu bì, bó sợi keratin và lõi tóc.</p>
    <div className="cmp"><div className="g"><h5>Khỏe mạnh</h5><p><b>Biểu bì (cuticle)</b> khép kín, mịn màng, bảo vệ tóc.</p><p><b>Lõi tóc (cortex)</b> giàu protein, liên kết bền chặt và đàn hồi.</p></div><div className="b"><h5>Lão hóa</h5><p><b>Biểu bì</b> bong tróc, xơ rách, dễ mất nước.</p><p><b>Lõi tóc</b> bị đứt gãy liên kết, rỗng và dễ gãy rụng.</p></div></div>
    <div className="parts hair-parts">{HAIR.map((key) => <Button key={key} variant="outline" onClick={() => controller?.focusPart(key)}>{PARTS[key].t}</Button>)}</div>
  </>;
}
