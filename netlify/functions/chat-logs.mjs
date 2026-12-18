// /api/chat-logs — 관리자만 AI 상담 기록을 보거나 삭제합니다 (Supabase 로그인 토큰으로 확인)
import { getStore } from '@netlify/blobs'
import { handleLogs } from '../lib/chat-core.js'
import { SB_URL, SB_KEY } from '../lib/supabase.js'

async function isAdmin(authorization) {
  if (!/^Bearer \S+$/.test(authorization || '')) return false
  const r = await fetch(`${SB_URL}/rest/v1/rpc/is_admin`, { method: 'POST', headers: { apikey: SB_KEY, authorization, 'content-type': 'application/json' }, body: '{}' })
  return r.ok && (await r.json()) === true
}

export default async (req) => {
  try {
    return await handleLogs(req, { store: getStore('ai-chat'), isAdmin })
  } catch (e) {
    console.error('chat-logs', e?.message || e)
    return new Response('{"error":"server"}', { status: 500, headers: { 'content-type': 'application/json' } })
  }
}

export const config = { path: '/api/chat-logs' }
