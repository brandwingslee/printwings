// POST /api/chat — AI 상담 답변 (스트리밍), GET /api/chat — 사용 가능 여부
// Netlify 환경 변수 ANTHROPIC_API_KEY 가 있을 때만 켜집니다. 없으면 채팅창은 기존 접수 방식으로 동작합니다.
import Anthropic from '@anthropic-ai/sdk'
import { getStore } from '@netlify/blobs'
import { handleChat } from '../lib/chat-core.js'
import { sb } from '../lib/supabase.js'

// Netlify AI Gateway 가 자동으로 넣는 키(ANTHROPIC_BASE_URL 동반)는 쓰지 않음: 사이트 주인이 넣은 키로만 과금
const key = process.env.ANTHROPIC_BASE_URL ? '' : process.env.ANTHROPIC_API_KEY
const client = key ? new Anthropic({ apiKey: key, timeout: 45_000, maxRetries: 1 }) : null

let cache = null
async function loadSite() {
  if (cache && Date.now() - cache.at < 5 * 60e3) return cache.data
  const [st, products, categories] = await Promise.all([
    sb('site_settings?select=data&id=eq.1'),
    sb('products?select=category,name,summary,base_price,min_qty&is_active=eq.true&order=sort,id'),
    sb('categories?select=slug,name&order=sort'),
  ])
  cache = { at: Date.now(), data: { settings: st[0]?.data, products, categories } }
  return cache.data
}

export default async (req, context) => {
  try {
    return await handleChat(req, { client, store: getStore('ai-chat'), loadSite, ip: context.ip || 'unknown' })
  } catch (e) {
    console.error('chat fatal', e?.message || e)
    return new Response('{"error":"server"}', { status: 500, headers: { 'content-type': 'application/json' } })
  }
}

export const config = {
  path: '/api/chat',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
