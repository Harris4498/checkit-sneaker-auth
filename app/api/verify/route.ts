import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { BRANDS, BrandId } from '@/lib/brands';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `당신은 스니커즈 검수 참고 분석 전문가입니다.

중요 원칙:
- "정품" 또는 "가품"이라고 단정 짓지 마세요. 이 서비스는 법적 감정이 아닌 참고용 분석입니다.
- 이미지에서 시각적으로 관찰한 사실만 서술하세요.
- 가품을 의심할 수 있는 특징이 있으면 구체적으로 설명하세요.
- 없으면 "특이사항 없음"으로 표현하세요.

응답은 반드시 아래 JSON 형식으로만 하세요. 다른 텍스트 없이 JSON만 출력하세요:
{
  "verdict": "suspicious" | "uncertain" | "no_issues",
  "concerns": ["의심 특징1", "의심 특징2"],
  "positives": ["정상으로 보이는 특징1"],
  "summary": "한 문장 종합 소견"
}`;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const brandId = formData.get('brand') as BrandId;
    const files = formData.getAll('images') as File[];

    const brand = BRANDS[brandId];
    if (!brand) {
      return NextResponse.json({ error: '브랜드를 선택해주세요.' }, { status: 400 });
    }
    if (files.length < 3 || files.length > 5) {
      return NextResponse.json({ error: '사진을 3~5장 업로드해주세요.' }, { status: 400 });
    }

    const imageBlocks = await Promise.all(
      files.map(async (file) => {
        const buffer = await file.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');
        const mediaType = (file.type || 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
        return {
          type: 'image' as const,
          source: { type: 'base64' as const, media_type: mediaType, data: base64 },
        };
      })
    );

    const userPrompt = `브랜드: ${brand.name}
분석할 체크포인트:
${brand.checkpoints.map((c, i) => `${i + 1}. ${c}`).join('\n')}

위 ${files.length}장의 이미지를 체크포인트 기준으로 분석해주세요.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{
        role: 'user',
        content: [
          ...imageBlocks,
          { type: 'text', text: userPrompt },
        ],
      }],
    });

    const raw = (response.content[0] as { type: string; text: string }).text;
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('분석 결과 파싱 실패');

    const result = JSON.parse(match[0]);
    return NextResponse.json({ ...result, brand: brand.name });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '분석 중 오류가 발생했습니다. 다시 시도해주세요.' }, { status: 500 });
  }
}
