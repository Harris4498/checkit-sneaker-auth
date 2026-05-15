'use client';

import { useState, useRef, useEffect } from 'react';
import { BRANDS, BrandId, Brand } from '@/lib/brands';

type Verdict = 'suspicious' | 'uncertain' | 'no_issues';
interface AnalysisResult {
  verdict: Verdict;
  concerns: string[];
  positives: string[];
  summary: string;
  brand: string;
}

// Shot slot definitions — logo hint is overridden per brand
type SlotId = 'side' | 'outsole' | 'logo' | 'label' | 'box';
interface Slot {
  id: SlotId;
  label: string;
  hint: string;
  tip: string;
  required: boolean;
  icon: string;
}

const BASE_SLOTS: Slot[] = [
  {
    id: 'side',
    label: '측면 전체',
    hint: '신발 옆면이 전부 나오게',
    tip: '바닥에 놓고 정측면에서 찍어주세요',
    required: true,
    icon: '👟',
  },
  {
    id: 'outsole',
    label: '밑창 (아웃솔)',
    hint: '신발을 뒤집어 밑창 전체',
    tip: '패턴과 재질이 선명하게 나오게',
    required: true,
    icon: '🔍',
  },
  {
    id: 'logo',
    label: '로고 클로즈업',
    hint: '브랜드 로고 부분',
    tip: '최대한 가까이, 흔들림 없이',
    required: true,
    icon: '🏷',
  },
  {
    id: 'label',
    label: '내부 라벨',
    hint: '안쪽 사이즈·SKU 라벨',
    tip: '설포(tongue) 안쪽 라벨이나 인솔',
    required: false,
    icon: '📋',
  },
  {
    id: 'box',
    label: '박스 라벨',
    hint: '박스 옆면 바코드 스티커',
    tip: '바코드와 폰트가 선명하게',
    required: false,
    icon: '📦',
  },
];

const BRAND_LOGO_HINTS: Record<BrandId, { hint: string; tip: string }> = {
  nike:       { hint: '스우시(Swoosh) 로고 클로즈업', tip: '로고 끝이 선명하게 나오게' },
  adidas:     { hint: '쓰리스트라이프 클로즈업',       tip: '세 줄 간격·각도가 모두 나오게' },
  newbalance: { hint: '"N" 로고 클로즈업',              tip: 'N 획 두께·기울기가 보이게' },
  jordan:     { hint: 'Jumpman 로고 클로즈업',          tip: '팔·다리 실루엣 비율이 보이게' },
};

function getSlots(brandId: BrandId | null): Slot[] {
  if (!brandId) return BASE_SLOTS;
  return BASE_SLOTS.map(s =>
    s.id === 'logo'
      ? { ...s, ...BRAND_LOGO_HINTS[brandId] }
      : s
  );
}

// ─── Verdict config ────────────────────────────────────────────
const VERDICT_CONFIG = {
  suspicious: {
    label: '의심 정황 발견', sublabel: 'Suspicious',
    stamp: '!', stampBg: 'bg-[#FF4651]', stampText: 'text-white',
    tagBg: 'bg-[#FFF0F0]', tagText: 'text-[#FF4651]', tagBorder: 'border-[#FFD0D0]',
    headerBg: 'bg-[#FFF5F5]',
  },
  uncertain: {
    label: '일부 확인 필요', sublabel: 'Uncertain',
    stamp: '?', stampBg: 'bg-[#FF8A00]', stampText: 'text-white',
    tagBg: 'bg-[#FFF8ED]', tagText: 'text-[#FF8A00]', tagBorder: 'border-[#FFE4B0]',
    headerBg: 'bg-[#FFFBF0]',
  },
  no_issues: {
    label: '특이사항 없음', sublabel: 'No Issues',
    stamp: '✓', stampBg: 'bg-[#00C37D]', stampText: 'text-white',
    tagBg: 'bg-[#F0FFF8]', tagText: 'text-[#00A86B]', tagBorder: 'border-[#B0EEDD]',
    headerBg: 'bg-[#F5FFFB]',
  },
};

// ─── Result view ───────────────────────────────────────────────
function ResultView({ result, brand, onReset }: { result: AnalysisResult; brand: Brand; onReset: () => void }) {
  const cfg = VERDICT_CONFIG[result.verdict];
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="bg-white min-h-screen">
      <div className={`${cfg.headerBg} px-5 pt-8 pb-6 border-b border-[#EEEEEE]`}>
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-16 h-16 rounded-2xl ${cfg.stampBg} flex items-center justify-center text-3xl font-black ${cfg.stampText} shrink-0`}>
            {cfg.stamp}
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#8D8D8D] uppercase tracking-widest mb-0.5">AI 분석 결과</p>
            <h2 className="text-2xl font-black text-[#111111] leading-tight">{cfg.label}</h2>
            <p className="text-xs text-[#8D8D8D] mt-0.5">{cfg.sublabel} · {result.brand}</p>
          </div>
        </div>
        <p className="text-sm text-[#333333] leading-relaxed bg-white/70 rounded-xl px-4 py-3 border border-[#EEEEEE]">
          {result.summary}
        </p>
      </div>

      <div className="px-5 py-3 border-b border-[#EEEEEE] bg-[#FAFAFA]">
        <p className="text-[11px] text-[#8D8D8D] leading-relaxed">
          본 결과는 AI 참고용 분석으로 법적 효력이 없습니다. 정확한 감정은 공인 검수 기관을 이용하세요.
        </p>
      </div>

      {result.concerns.length > 0 && (
        <div className="px-5 py-5 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cfg.tagBg} ${cfg.tagText} ${cfg.tagBorder}`}>의심 정황</span>
            <span className="text-[11px] text-[#8D8D8D]">{result.concerns.length}건</span>
          </div>
          <ul className="space-y-3">
            {result.concerns.map((c, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#FF4651] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                <span className="text-sm text-[#222222] leading-relaxed">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.positives.length > 0 && (
        <div className="px-5 py-5 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border bg-[#F0FFF8] text-[#00A86B] border-[#B0EEDD]">정상 확인</span>
            <span className="text-[11px] text-[#8D8D8D]">{result.positives.length}건</span>
          </div>
          <ul className="space-y-3">
            {result.positives.map((p, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#00C37D] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">✓</span>
                <span className="text-sm text-[#222222] leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-b border-[#EEEEEE]">
        <button onClick={() => setGuideOpen(v => !v)} className="w-full flex items-center justify-between px-5 py-4">
          <span className="text-sm font-bold text-[#111111]">{brand.name} 정가품 구별 가이드</span>
          <span className="text-[#8D8D8D] text-lg">{guideOpen ? '−' : '+'}</span>
        </button>
        {guideOpen && (
          <div className="px-5 pb-5 space-y-4">
            {brand.guide.map((g, i) => (
              <div key={i} className="flex gap-3">
                <span className="w-5 h-5 rounded-sm bg-[#111111] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                <div>
                  <p className="text-sm font-bold text-[#111111]">{g.title}</p>
                  <p className="text-xs text-[#666666] mt-0.5 leading-relaxed">{g.desc}</p>
                </div>
              </div>
            ))}
            <div className="mt-2 pt-3 border-t border-[#EEEEEE]">
              <p className="text-xs text-[#8D8D8D]"><span className="font-semibold text-[#444444]">공식 구매처</span> · {brand.official}</p>
            </div>
          </div>
        )}
      </div>

      <div className="px-5 py-5">
        <button onClick={onReset} className="w-full py-4 rounded-xl border-2 border-[#111111] text-[#111111] font-bold text-sm hover:bg-[#111111] hover:text-white transition-all duration-150">
          다시 분석하기
        </button>
      </div>
    </div>
  );
}

// ─── Shot slot card ────────────────────────────────────────────
function SlotCard({
  slot,
  preview,
  onClick,
  onRemove,
}: {
  slot: Slot;
  preview: string | null;
  onClick: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-stretch gap-3 bg-white border border-[#EEEEEE] rounded-xl overflow-hidden">
      {/* Photo area */}
      <button
        onClick={onClick}
        className="relative shrink-0 w-[88px] h-[88px] bg-[#F5F5F5] flex flex-col items-center justify-center gap-1"
      >
        {preview ? (
          <>
            <img src={preview} alt="" className="w-full h-full object-cover" />
            <button
              onClick={e => { e.stopPropagation(); onRemove(); }}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
            >
              ×
            </button>
          </>
        ) : (
          <>
            <span className="text-xl">{slot.icon}</span>
            <span className="text-[10px] text-[#AAAAAA] font-medium">탭하여 추가</span>
          </>
        )}
      </button>

      {/* Text area */}
      <div className="flex flex-col justify-center py-3 pr-3 flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-[13px] font-bold text-[#111111]">{slot.label}</span>
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
            slot.required
              ? 'bg-[#111111] text-white'
              : 'bg-[#F0F0F0] text-[#888888]'
          }`}>
            {slot.required ? '필수' : '선택'}
          </span>
          {preview && <span className="text-[10px] text-[#00C37D] font-bold ml-auto">완료 ✓</span>}
        </div>
        <p className="text-[12px] text-[#444444] font-medium leading-snug">{slot.hint}</p>
        <p className="text-[11px] text-[#AAAAAA] mt-0.5 leading-snug">{slot.tip}</p>
      </div>
    </div>
  );
}

// ─── Privacy consent text (개인정보보호법 기준) ─────────────────
const PRIVACY_TEXT = `■ 개인정보 수집·이용 동의서

CheckIt(이하 "서비스")은 대기 예약 및 서비스 출시 안내를 위해 아래와 같이 개인정보를 수집·이용합니다.

1. 수집 항목
   - 필수: 이름, 이메일 주소
   - 선택: 휴대폰 번호

2. 수집·이용 목적
   - 서비스 정식 출시 시 사전 안내 및 우선 초대
   - 대기 예약 현황 확인 및 관리
   - 서비스 관련 공지사항 발송

3. 보유·이용 기간
   - 서비스 정식 출시 후 1년, 또는 이용자가 동의를 철회하는 시점까지
   - 동의 철회 요청: checkit@sandburg.co.kr

4. 동의 거부 권리 및 불이익
   - 개인정보 수집·이용에 동의하지 않을 권리가 있습니다.
   - 다만, 동의 거부 시 대기 예약 등록이 제한됩니다.

5. 개인정보의 제3자 제공
   - 수집된 개인정보는 제3자에게 제공되지 않습니다.

본 동의서는 개인정보보호법 제15조에 따라 작성되었습니다.`;

// ─── Waitlist modal ────────────────────────────────────────────
function WaitlistModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Close on backdrop click / back gesture
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Sheet */}
      <div className="w-full max-w-lg bg-white rounded-t-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#DDDDDD]" />
        </div>

        {/* Header */}
        <div className="px-5 pt-2 pb-4 border-b border-[#EEEEEE] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[17px] font-black text-[#111111]">대기 예약</h2>
            <p className="text-[11px] text-[#8D8D8D] mt-0.5">출시 알림을 가장 먼저 받아보세요</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F5F5F5] text-[#666] text-lg">×</button>
        </div>

        <div className="overflow-y-auto flex-1">
          {success ? (
            /* Success state */
            <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#00C37D] flex items-center justify-center text-white text-3xl font-black mb-4">✓</div>
              <h3 className="text-[18px] font-black text-[#111111] mb-2">예약 완료!</h3>
              <p className="text-sm text-[#666666] leading-relaxed mb-1">
                <span className="font-semibold text-[#111111]">{email}</span>로
              </p>
              <p className="text-sm text-[#666666] leading-relaxed">출시 알림을 보내드릴게요.</p>
              <button
                onClick={onClose}
                className="mt-8 w-full py-4 rounded-xl bg-[#111111] text-white font-bold text-[15px]"
              >
                확인
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
              {/* Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[12px] font-bold text-[#444444] mb-1.5">
                    이름 <span className="text-[#FF4651]">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="홍길동"
                    required
                    className="w-full border border-[#DDDDDD] rounded-xl px-4 py-3 text-[14px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:border-[#111111] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#444444] mb-1.5">
                    이메일 <span className="text-[#FF4651]">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    required
                    className="w-full border border-[#DDDDDD] rounded-xl px-4 py-3 text-[14px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:border-[#111111] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#444444] mb-1.5">
                    휴대폰 번호 <span className="text-[#AAAAAA] font-normal">(선택)</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    className="w-full border border-[#DDDDDD] rounded-xl px-4 py-3 text-[14px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:border-[#111111] transition-colors"
                  />
                </div>
              </div>

              {/* Privacy consent */}
              <div className="bg-[#F9F9F9] border border-[#EEEEEE] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                >
                  <span className="text-[12px] font-bold text-[#333333]">개인정보 수집·이용 동의 내용 보기</span>
                  <span className="text-[#8D8D8D] text-base">{privacyOpen ? '−' : '+'}</span>
                </button>
                {privacyOpen && (
                  <div className="px-4 pb-4 border-t border-[#EEEEEE]">
                    <pre className="mt-3 text-[11px] text-[#555555] leading-relaxed whitespace-pre-wrap font-sans">
                      {PRIVACY_TEXT}
                    </pre>
                  </div>
                )}
              </div>

              {/* Consent checkbox */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={e => setConsent(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    consent ? 'bg-[#111111] border-[#111111]' : 'bg-white border-[#DDDDDD]'
                  }`}>
                    {consent && <span className="text-white text-[11px] font-bold">✓</span>}
                  </div>
                </div>
                <span className="text-[13px] text-[#333333] leading-snug">
                  개인정보 수집·이용에 동의합니다.{' '}
                  <span className="text-[#FF4651] font-semibold">(필수)</span>
                </span>
              </label>

              {error && (
                <div className="bg-[#FFF0F0] border border-[#FFD0D0] rounded-xl px-4 py-3 text-sm text-[#CC0000]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={!consent || !name || !email || loading}
                className={`w-full py-4 rounded-xl font-bold text-[15px] transition-all ${
                  consent && name && email && !loading
                    ? 'bg-[#111111] text-white active:scale-[0.98]'
                    : 'bg-[#DDDDDD] text-[#AAAAAA] cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2.5">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    등록 중...
                  </span>
                ) : '대기 예약 등록'}
              </button>

              <p className="text-center text-[11px] text-[#AAAAAA] pb-2">
                수집된 정보는 출시 안내 목적으로만 사용되며 제3자에게 제공되지 않습니다.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────
export default function Home() {
  const [selectedBrand, setSelectedBrand] = useState<BrandId | null>(null);
  const [slotFiles, setSlotFiles] = useState<Partial<Record<SlotId, File>>>({});
  const [slotPreviews, setSlotPreviews] = useState<Partial<Record<SlotId, string>>>({});
  const [activeSlot, setActiveSlot] = useState<SlotId | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slots = getSlots(selectedBrand);
  const filledCount = Object.keys(slotFiles).length;
  const requiredFilled = slots.filter(s => s.required).every(s => slotFiles[s.id]);

  const openSlot = (id: SlotId) => {
    setActiveSlot(id);
    setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSlot) return;
    const url = URL.createObjectURL(file);
    setSlotFiles(prev => ({ ...prev, [activeSlot]: file }));
    setSlotPreviews(prev => ({ ...prev, [activeSlot]: url }));
    e.target.value = '';
    setActiveSlot(null);
  };

  const removeSlot = (id: SlotId) => {
    setSlotFiles(prev => { const n = { ...prev }; delete n[id]; return n; });
    setSlotPreviews(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  // Drag-and-drop onto the overall upload section fills slots in order
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    const emptySlots = slots.filter(s => !slotFiles[s.id]);
    files.forEach((file, i) => {
      if (!emptySlots[i]) return;
      const id = emptySlots[i].id;
      setSlotFiles(prev => ({ ...prev, [id]: file }));
      setSlotPreviews(prev => ({ ...prev, [id]: URL.createObjectURL(file) }));
    });
  };

  const handleSubmit = async () => {
    if (!selectedBrand || !requiredFilled) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('brand', selectedBrand);
    slots.forEach(s => {
      if (slotFiles[s.id]) formData.append('images', slotFiles[s.id]!);
    });
    try {
      const res = await fetch('/api/verify', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '분석 실패');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedBrand(null);
    setSlotFiles({});
    setSlotPreviews({});
    setResult(null);
    setError(null);
  };

  const brand = selectedBrand ? BRANDS[selectedBrand] : null;
  const canSubmit = !!(selectedBrand && requiredFilled && !loading);

  if (result && brand) return <ResultView result={result} brand={brand} onReset={reset} />;

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {waitlistOpen && <WaitlistModal onClose={() => setWaitlistOpen(false)} />}

      {/* Header */}
      <header className="bg-white border-b border-[#EEEEEE] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-5 h-14 flex items-center justify-between">
          <span className="text-[17px] font-black text-[#111111] tracking-tight">CheckIt</span>
          <span className="text-[11px] font-bold text-[#FF4651] bg-[#FFF0F0] border border-[#FFD0D0] px-2.5 py-1 rounded-full">AI 참고용</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto">
        {/* Hero */}
        <div className="bg-white px-5 pt-6 pb-5 border-b border-[#EEEEEE]">
          <h1 className="text-[22px] font-black text-[#111111] leading-snug">스니커즈 정가품<br />참고 분석</h1>
          <p className="text-xs text-[#8D8D8D] mt-1.5 leading-relaxed">
            브랜드를 선택하고 안내에 따라 사진을 올리면<br />AI가 가품 의심 정황을 분석해드립니다.
          </p>
          {/* Waitlist CTA */}
          <button
            onClick={() => setWaitlistOpen(true)}
            className="mt-4 w-full flex items-center justify-between bg-[#111111] text-white rounded-xl px-4 py-3.5 hover:bg-[#333333] active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-3">
              <span className="text-base">🔔</span>
              <div className="text-left">
                <p className="text-[13px] font-bold leading-tight">정식 출시 알림 받기</p>
                <p className="text-[11px] text-[#AAAAAA] mt-0.5">대기 예약하고 우선 초대 받으세요</p>
              </div>
            </div>
            <span className="text-[#666666] text-lg shrink-0">›</span>
          </button>
        </div>
        <div className="bg-[#FAFAFA] border-b border-[#EEEEEE] px-5 py-2.5">
          <p className="text-[11px] text-[#8D8D8D]">본 서비스는 참고용이며 법적 효력이 있는 정품 감정이 아닙니다.</p>
        </div>

        {/* STEP 1 — Brand */}
        <div className="bg-white mt-2 border-y border-[#EEEEEE]">
          <div className="px-5 pt-5 pb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">1</span>
            <span className="text-[13px] font-bold text-[#111111]">브랜드 선택</span>
          </div>
          <div className="flex gap-2 px-5 pb-5 overflow-x-auto scrollbar-hide">
            {(Object.values(BRANDS) as Brand[]).map((b) => {
              const active = selectedBrand === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBrand(b.id as BrandId)}
                  className={`shrink-0 flex flex-col items-start px-4 py-3 rounded-xl border transition-all text-left w-[140px] ${
                    active ? 'bg-[#111111] border-[#111111]' : 'bg-white border-[#DDDDDD] hover:border-[#999]'
                  }`}
                >
                  <span className={`text-[13px] font-bold leading-tight ${active ? 'text-white' : 'text-[#111111]'}`}>{b.name}</span>
                  <span className={`text-[11px] mt-1 leading-snug ${active ? 'text-[#AAAAAA]' : 'text-[#8D8D8D]'}`}>{b.popular.slice(0, 2).join('\n')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 2 — Guided photo upload */}
        <div className="bg-white mt-2 border-y border-[#EEEEEE]">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">2</span>
              <span className="text-[13px] font-bold text-[#111111]">사진 업로드</span>
            </div>
            <span className={`text-[12px] font-semibold tabular-nums ${requiredFilled ? 'text-[#00C37D]' : 'text-[#8D8D8D]'}`}>
              {filledCount} / 5 {requiredFilled && '✓'}
            </span>
          </div>

          {/* Tip bar */}
          <div className="mx-5 mb-4 bg-[#F5F5F5] rounded-xl px-4 py-2.5 flex items-start gap-2">
            <span className="text-base shrink-0">💡</span>
            <p className="text-[11px] text-[#555555] leading-relaxed">
              각 칸을 탭해서 해당 부위를 찍어 올려주세요.
              한꺼번에 드래그해서 넣으면 순서대로 채워집니다.
            </p>
          </div>

          {/* Slot list */}
          <div
            className="px-5 pb-5 space-y-2.5"
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
          >
            {dragging && (
              <div className="border-2 border-dashed border-[#111111] rounded-xl py-4 text-center text-sm font-semibold text-[#111111] bg-[#F5F5F5]">
                여기에 놓으면 순서대로 채워집니다
              </div>
            )}
            {slots.map(slot => (
              <SlotCard
                key={slot.id}
                slot={slot}
                preview={slotPreviews[slot.id] ?? null}
                onClick={() => openSlot(slot.id)}
                onRemove={() => removeSlot(slot.id)}
              />
            ))}
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* STEP 3 — Checkpoints */}
        {brand && (
          <div className="bg-white mt-2 border-y border-[#EEEEEE]">
            <div className="px-5 pt-5 pb-3 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">3</span>
              <span className="text-[13px] font-bold text-[#111111]">분석 체크포인트 · {brand.name}</span>
            </div>
            <ul className="px-5 pb-5 space-y-2.5">
              {brand.checkpoints.map((c, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-4 h-4 rounded-sm bg-[#F0F0F0] text-[#666] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-[13px] text-[#333333] leading-snug">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mx-4 mt-3 bg-[#FFF0F0] border border-[#FFD0D0] rounded-xl px-4 py-3 text-sm text-[#CC0000]">
            {error}
          </div>
        )}

        {/* CTA */}
        <div className="px-4 pt-4 pb-8">
          {!selectedBrand && (
            <p className="text-center text-[12px] text-[#8D8D8D] mb-3">브랜드를 먼저 선택해주세요</p>
          )}
          {selectedBrand && !requiredFilled && (
            <p className="text-center text-[12px] text-[#8D8D8D] mb-3">
              필수 사진 {slots.filter(s => s.required && !slotFiles[s.id]).map(s => s.label).join(', ')}을 추가해주세요
            </p>
          )}
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`w-full py-4 rounded-xl font-bold text-[15px] tracking-tight transition-all duration-150 ${
              canSubmit
                ? 'bg-[#111111] text-white active:scale-[0.98] hover:bg-[#333333]'
                : 'bg-[#DDDDDD] text-[#AAAAAA] cursor-not-allowed'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2.5">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI 분석 중...
              </span>
            ) : '검수 시작'}
          </button>
        </div>
      </main>
    </div>
  );
}
