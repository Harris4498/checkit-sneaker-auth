'use client';

import { useState, useCallback, useRef } from 'react';
import { BRANDS, BrandId, Brand } from '@/lib/brands';

type Verdict = 'suspicious' | 'uncertain' | 'no_issues';

interface AnalysisResult {
  verdict: Verdict;
  concerns: string[];
  positives: string[];
  summary: string;
  brand: string;
}

const VERDICT_CONFIG = {
  suspicious: {
    label: '의심 정황 발견',
    sublabel: 'Suspicious',
    stamp: '!',
    stampBg: 'bg-[#FF4651]',
    stampText: 'text-white',
    tagBg: 'bg-[#FFF0F0]',
    tagText: 'text-[#FF4651]',
    tagBorder: 'border-[#FFD0D0]',
    headerBg: 'bg-[#FFF5F5]',
  },
  uncertain: {
    label: '일부 확인 필요',
    sublabel: 'Uncertain',
    stamp: '?',
    stampBg: 'bg-[#FF8A00]',
    stampText: 'text-white',
    tagBg: 'bg-[#FFF8ED]',
    tagText: 'text-[#FF8A00]',
    tagBorder: 'border-[#FFE4B0]',
    headerBg: 'bg-[#FFFBF0]',
  },
  no_issues: {
    label: '특이사항 없음',
    sublabel: 'No Issues',
    stamp: '✓',
    stampBg: 'bg-[#00C37D]',
    stampText: 'text-white',
    tagBg: 'bg-[#F0FFF8]',
    tagText: 'text-[#00A86B]',
    tagBorder: 'border-[#B0EEDD]',
    headerBg: 'bg-[#F5FFFB]',
  },
};

function ResultView({ result, brand, onReset }: { result: AnalysisResult; brand: Brand; onReset: () => void }) {
  const cfg = VERDICT_CONFIG[result.verdict];
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="bg-white min-h-screen">
      {/* Verdict Hero */}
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

      {/* Disclaimer */}
      <div className="px-5 py-3 border-b border-[#EEEEEE] bg-[#FAFAFA]">
        <p className="text-[11px] text-[#8D8D8D] leading-relaxed">
          본 결과는 AI 참고용 분석으로 법적 효력이 없습니다. 정확한 감정은 공인 검수 기관을 이용하세요.
        </p>
      </div>

      {/* Concerns */}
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

      {/* Positives */}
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

      {/* Guide accordion */}
      <div className="border-b border-[#EEEEEE]">
        <button
          onClick={() => setGuideOpen(v => !v)}
          className="w-full flex items-center justify-between px-5 py-4"
        >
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

      {/* Reset */}
      <div className="px-5 py-5">
        <button
          onClick={onReset}
          className="w-full py-4 rounded-xl border-2 border-[#111111] text-[#111111] font-bold text-sm tracking-tight hover:bg-[#111111] hover:text-white transition-all duration-150"
        >
          다시 분석하기
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [selectedBrand, setSelectedBrand] = useState<BrandId | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addImages = useCallback((files: File[]) => {
    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    setImages(prev => {
      const next = [...prev, ...imageFiles].slice(0, 5);
      setPreviews(next.map(f => URL.createObjectURL(f)));
      return next;
    });
  }, []);

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addImages(Array.from(e.dataTransfer.files));
  }, [addImages]);

  const handleSubmit = async () => {
    if (!selectedBrand || images.length < 3) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('brand', selectedBrand);
    images.forEach(img => formData.append('images', img));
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
    setImages([]);
    setPreviews([]);
    setResult(null);
    setError(null);
  };

  const brand = selectedBrand ? BRANDS[selectedBrand] : null;
  const canSubmit = !!(selectedBrand && images.length >= 3 && !loading);

  if (result && brand) {
    return <ResultView result={result} brand={brand} onReset={reset} />;
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Header */}
      <header className="bg-white border-b border-[#EEEEEE] sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-5 h-14 flex items-center justify-between">
          <span className="text-[17px] font-black text-[#111111] tracking-tight">CheckIt</span>
          <span className="text-[11px] font-bold text-[#FF4651] bg-[#FFF0F0] border border-[#FFD0D0] px-2.5 py-1 rounded-full">
            AI 참고용
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto">
        {/* Hero strip */}
        <div className="bg-white px-5 pt-6 pb-5 border-b border-[#EEEEEE]">
          <h1 className="text-[22px] font-black text-[#111111] leading-snug">
            스니커즈 정가품<br />참고 분석
          </h1>
          <p className="text-xs text-[#8D8D8D] mt-1.5 leading-relaxed">
            브랜드를 선택하고 사진 3~5장을 올리면<br />AI가 가품 의심 정황을 분석해드립니다.
          </p>
        </div>

        {/* Disclaimer bar */}
        <div className="bg-[#FAFAFA] border-b border-[#EEEEEE] px-5 py-2.5">
          <p className="text-[11px] text-[#8D8D8D]">
            본 서비스는 참고용이며 법적 효력이 있는 정품 감정이 아닙니다.
          </p>
        </div>

        {/* STEP 1 — Brand */}
        <div className="bg-white mt-2 border-y border-[#EEEEEE]">
          <div className="px-5 pt-5 pb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">1</span>
            <span className="text-[13px] font-bold text-[#111111]">브랜드 선택</span>
          </div>
          {/* Horizontal scroll tabs */}
          <div className="flex gap-2 px-5 pb-5 overflow-x-auto scrollbar-hide">
            {(Object.values(BRANDS) as Brand[]).map((b) => {
              const active = selectedBrand === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBrand(b.id as BrandId)}
                  className={`shrink-0 flex flex-col items-start px-4 py-3 rounded-xl border transition-all text-left w-[140px] ${
                    active
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-white border-[#DDDDDD] text-[#111111] hover:border-[#999]'
                  }`}
                >
                  <span className={`text-[13px] font-bold leading-tight ${active ? 'text-white' : 'text-[#111111]'}`}>{b.name}</span>
                  <span className={`text-[11px] mt-1 leading-snug ${active ? 'text-[#AAAAAA]' : 'text-[#8D8D8D]'}`}>
                    {b.popular.slice(0, 2).join('\n')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 2 — Upload */}
        <div className="bg-white mt-2 border-y border-[#EEEEEE]">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[11px] font-bold flex items-center justify-center">2</span>
              <span className="text-[13px] font-bold text-[#111111]">사진 업로드</span>
            </div>
            <span className={`text-[12px] font-semibold tabular-nums ${images.length >= 3 ? 'text-[#00C37D]' : 'text-[#8D8D8D]'}`}>
              {images.length} / 5
              {images.length >= 3 && <span className="ml-1">✓</span>}
            </span>
          </div>

          <div className="px-5 pb-5 space-y-3">
            {images.length < 5 && (
              <div
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl py-8 text-center cursor-pointer transition-all ${
                  dragging
                    ? 'border-[#111111] bg-[#F5F5F5]'
                    : 'border-[#DDDDDD] hover:border-[#999]'
                }`}
              >
                <p className="text-2xl mb-2">📷</p>
                <p className="text-[13px] font-semibold text-[#222222]">사진 드래그 또는 탭해서 선택</p>
                <p className="text-[11px] text-[#8D8D8D] mt-1">최소 3장, 최대 5장 · JPG / PNG / WEBP</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={e => addImages(Array.from(e.target.files || []))}
                />
              </div>
            )}

            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {previews.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-[#F5F5F5]">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white text-xs flex items-center justify-center"
                    >
                      ×
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold bg-black/60 text-white px-1.5 py-0.5 rounded">대표</span>
                    )}
                  </div>
                ))}
                {images.length < 5 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-[#DDDDDD] flex items-center justify-center text-[#BBBBBB] hover:border-[#999] transition-colors"
                  >
                    <span className="text-2xl">+</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* STEP 3 — Checkpoints preview */}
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
          {selectedBrand && images.length < 3 && (
            <p className="text-center text-[12px] text-[#8D8D8D] mb-3">사진을 {3 - images.length}장 더 추가해주세요</p>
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
            ) : (
              '검수 시작'
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
