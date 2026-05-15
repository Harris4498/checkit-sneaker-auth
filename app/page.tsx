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
    icon: '⚠',
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconColor: 'text-red-500',
    labelColor: 'text-red-700',
    badge: 'bg-red-100 text-red-700',
  },
  uncertain: {
    label: '일부 확인 필요',
    icon: '◐',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    iconColor: 'text-amber-500',
    labelColor: 'text-amber-700',
    badge: 'bg-amber-100 text-amber-700',
  },
  no_issues: {
    label: '특이사항 없음',
    icon: '✓',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    iconColor: 'text-emerald-500',
    labelColor: 'text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-700',
  },
};

function ResultView({ result, brand, onReset }: { result: AnalysisResult; brand: Brand; onReset: () => void }) {
  const cfg = VERDICT_CONFIG[result.verdict];

  return (
    <div className="space-y-5">
      <div className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} p-6`}>
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-3xl ${cfg.iconColor}`}>{cfg.icon}</span>
          <div>
            <span className={`text-xs font-semibold uppercase tracking-widest ${cfg.labelColor}`}>분석 결과</span>
            <h2 className={`text-xl font-bold ${cfg.labelColor}`}>{cfg.label}</h2>
          </div>
        </div>
        <p className="text-gray-700 text-sm leading-relaxed">{result.summary}</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 leading-relaxed">
        ⚠ 이 분석은 AI 기반 참고용 서비스로, 법적 효력이 있는 감정 결과가 아닙니다. 정확한 판단은 공식 브랜드 검수 서비스를 이용하세요.
      </div>

      {result.concerns.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-red-500">!</span> 의심 정황
          </h3>
          <ul className="space-y-2">
            {result.concerns.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-red-400 mt-0.5 shrink-0">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.positives.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-emerald-500">✓</span> 정상으로 보이는 부분
          </h3>
          <ul className="space-y-2">
            {result.positives.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-emerald-400 mt-0.5 shrink-0">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <h3 className="font-semibold text-gray-900 mb-4">{brand.name} 정가품 구별 가이드</h3>
        <div className="space-y-3">
          {brand.guide.map((g, i) => (
            <div key={i} className="flex gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
              <div>
                <span className="font-semibold text-sm text-gray-900">{g.title}</span>
                <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600">
        <span className="font-semibold text-gray-800">공식 구매처 확인:</span> {brand.official}
      </div>

      <button
        onClick={onReset}
        className="w-full py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100 transition-colors"
      >
        새로 분석하기
      </button>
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
      const newPreviews = next.map(f => URL.createObjectURL(f));
      setPreviews(newPreviews);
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
  const canSubmit = selectedBrand && images.length >= 3 && !loading;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">CheckIt</h1>
            <p className="text-xs text-gray-500">스니커즈 정가품 참고 분석</p>
          </div>
          <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-medium">AI 참고용</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {result && brand ? (
          <ResultView result={result} brand={brand} onReset={reset} />
        ) : (
          <>
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 leading-relaxed">
              이 서비스는 AI 기반 참고용 분석이며, 법적 효력이 있는 정품 감정이 아닙니다.
            </div>

            {/* Brand Selection */}
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-3">브랜드 선택</h2>
              <div className="grid grid-cols-2 gap-3">
                {(Object.values(BRANDS) as Brand[]).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBrand(b.id as BrandId)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedBrand === b.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <span className="font-bold text-gray-900 block">{b.name}</span>
                    <span className="text-xs text-gray-500 mt-1 block leading-relaxed">
                      {b.popular.slice(0, 2).join(' · ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-700">사진 업로드</h2>
                <span className={`text-xs font-medium ${images.length >= 3 ? 'text-emerald-600' : 'text-gray-400'}`}>
                  {images.length}/5장 {images.length >= 3 ? '✓' : '(최소 3장)'}
                </span>
              </div>

              {images.length < 5 && (
                <div
                  onDrop={handleDrop}
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
                    dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'
                  }`}
                >
                  <div className="text-3xl mb-2">📷</div>
                  <p className="text-sm font-medium text-gray-700">사진을 드래그하거나 탭해서 선택</p>
                  <p className="text-xs text-gray-400 mt-1">3~5장 · JPG, PNG, WEBP</p>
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
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                      <img src={src} alt={`업로드 ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-black/80"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Checkpoints Preview */}
            {brand && (
              <div className="bg-white border border-gray-200 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">분석 체크포인트 ({brand.name})</h3>
                <ul className="space-y-2">
                  {brand.checkpoints.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-blue-400 mt-0.5 shrink-0 font-bold">{i + 1}</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`w-full py-4 rounded-2xl font-bold text-base transition-all ${
                canSubmit
                  ? 'bg-gray-900 text-white hover:bg-gray-800 active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  AI 분석 중...
                </span>
              ) : (
                '분석 시작'
              )}
            </button>

            {!selectedBrand && (
              <p className="text-center text-xs text-gray-400">브랜드를 먼저 선택해주세요</p>
            )}
            {selectedBrand && images.length < 3 && (
              <p className="text-center text-xs text-gray-400">사진을 {3 - images.length}장 더 추가해주세요</p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
