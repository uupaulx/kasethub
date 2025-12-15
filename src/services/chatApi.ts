// AI Chat Service - OpenRouter API with Gemini 2.5 Pro
import { fetchProductsData, type Product } from './productsApi';
import { fetchPricesData, calculateCurrentPrices, getLatestUpdateInfo, MONTH_NAMES } from './pricesApi';
import { buildLungKasemSystemPrompt, createUserContext, type UserContext } from '@/config/lungKasemPrompt';

const OPENROUTER_API_KEY = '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';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'google/gemini-2.0-flash-001';

// จำนวนบริบทที่จะเก็บไว้ (1 บริบท = 1 คู่ user + assistant)
const MAX_CONTEXT_PAIRS = 5;

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

// Build knowledge context from app data
async function buildKnowledgeContext(): Promise<string> {
  let context = '';

  try {
    // Get products data
    const products = await fetchProductsData();
    if (products.length > 0) {
      context += '\n\n## ข้อมูลผลิตภัณฑ์กำจัดศัตรูพืช ICP Ladda:\n';
      const productsByCategory: Record<string, Product[]> = {};
      products.forEach(p => {
        if (!productsByCategory[p.category]) {
          productsByCategory[p.category] = [];
        }
        productsByCategory[p.category].push(p);
      });

      Object.entries(productsByCategory).forEach(([category, prods]) => {
        context += `\n### ${category}:\n`;
        prods.slice(0, 5).forEach(p => {
          context += `- ${p.name} (${p.commonName}): ${p.benefits} - อัตราใช้: ${p.usage}\n`;
        });
        if (prods.length > 5) {
          context += `  ... และอีก ${prods.length - 5} ผลิตภัณฑ์\n`;
        }
      });
    }
  } catch (e) {
    console.warn('Failed to fetch products for context:', e);
  }

  try {
    // Get prices data - ใช้ราคาล่าสุดที่มีในระบบ
    const pricesData = await fetchPricesData();
    if (pricesData.length > 0) {
      const currentPrices = calculateCurrentPrices(pricesData);
      const latestUpdate = getLatestUpdateInfo(pricesData);

      if (currentPrices.length > 0) {
        const updateInfo = latestUpdate
          ? `(ข้อมูล ณ ${MONTH_NAMES[latestUpdate.monthIndex]} ${latestUpdate.year})`
          : '';
        context += `\n\n## ราคาผลผลิตเกษตรล่าสุด ${updateInfo}:\n`;
        currentPrices.forEach(p => {
          const trend = p.change > 0 ? '📈 ขึ้น' : p.change < 0 ? '📉 ลง' : '➡️ คงที่';
          const unitText = p.unit === 'ตัน' ? 'บาท/ตัน' : `บาท/${p.unit}`;
          context += `- ${p.name}: ${p.price.toLocaleString()} ${unitText} (${trend} ${Math.abs(p.change).toFixed(1)}%)\n`;
        });
      }
    }
  } catch (e) {
    console.warn('Failed to fetch prices for context:', e);
  }

  return context;
}


// Stream chat with OpenRouter API
export async function streamChatOpenRouter(
  messages: ChatMessage[],
  onDelta: (chunk: string) => void,
  onDone: () => void,
  onError: (error: Error) => void,
  userLocation?: string
): Promise<void> {
  try {
    // Build knowledge context
    const knowledgeContext = await buildKnowledgeContext();

    // สร้าง user context พร้อมวันที่/เวลา/ตำแหน่ง
    const userContext = createUserContext(userLocation);
    const systemPrompt = buildLungKasemSystemPrompt(knowledgeContext, userContext);

    // จำกัดจำนวน messages ให้เก็บแค่ 5 บริบทล่าสุด (10 messages)
    const maxMessages = MAX_CONTEXT_PAIRS * 2;
    const recentMessages = messages.length > maxMessages
      ? messages.slice(-maxMessages)
      : messages;

    // Prepare messages with system prompt
    const fullMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...recentMessages
    ];

    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Kaset Hub - Lung Kasem AI'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: fullMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error?.message || `API Error: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(':')) continue;
        if (!trimmed.startsWith('data: ')) continue;

        const data = trimmed.slice(6);
        if (data === '[DONE]') {
          onDone();
          return;
        }

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            onDelta(content);
          }
        } catch {
          // Ignore parse errors for incomplete JSON
        }
      }
    }

    // Process remaining buffer
    if (buffer.trim()) {
      const trimmed = buffer.trim();
      if (trimmed.startsWith('data: ') && trimmed.slice(6) !== '[DONE]') {
        try {
          const parsed = JSON.parse(trimmed.slice(6));
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            onDelta(content);
          }
        } catch {
          // Ignore
        }
      }
    }

    onDone();
  } catch (error) {
    onError(error instanceof Error ? error : new Error('Unknown error'));
  }
}
