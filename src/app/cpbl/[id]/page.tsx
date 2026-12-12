'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { unwrapApiData } from '@/lib/api-response'
import { NpbSourceNote } from '@/components/SourceAttribution'

type Row = Record<string, any>

function ip(ipOuts: number | null): string {
  if (ipOuts === null || ipOuts === undefined) return '—'
  return `${Math.floor(ipOuts / 3)}.${ipOuts % 3}`
}
function v(x: any, d = 3): string {
  if (x === null || x === undefined) return '—'
  if (typeof x === 'number' && d >= 0 && Math.abs(x) < 10 && String(x).includes('.')) return x.toFixed(d)
  return String(x)
}

export default function CpblPlayerDetailPage() {
  const params = useParams<{ id: string }>()
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = decodeURIComponent(params.id)
    fetch(`/api/full/players/${encodeURIComponent(id)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((payload) => {
        const d = unwrapApiData<any>(payload)
        if (!d?.player) setError('找不到這位球員')
        else setData(d)
      })
      .catch(() => setError('資料載入失敗'))
  }, [params.id])

  if (error) return <main className="mx-auto max-w-4xl px-4 pb-16"><p className="text-red-300">{error}</p></main>
  if (!data) return <main className="mx-auto max-w-4xl px-4 pb-16"><p className="text-stone-gray">載入中…</p></main>

  const p = data.player
  const batting: Row[] = data.batting || []
  const pitching: Row[] = data.pitching || []

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <Link href="/cpbl" className="text-sm text-ocean-foam hover:underline">← 回 CPBL 全量數據</Link>
      <h1 className="mt-3 text-2xl font-black text-shell-white">{p.name_zh || p.name_en}</h1>
      <p className="mt-1 text-sm text-stone-gray">
        {[p.primary_league, p.birth_date ? `出生 ${p.birth_date}` : null, p.bats || p.throws ? `投打 ${p.bats ?? '?'}/${p.throws ?? '?'}` : null]
          .filter(Boolean).join(' ・ ')}
      </p>

      {batting.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-bold text-shell-white">打擊成績（逐季）</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[900px] text-sm">
              <thead><tr className="bg-ocean-deep text-left text-stone-gray">
                {['球季', '聯盟', '球隊', '場次', '打席', '打數', '安打', '二壘', '三壘', '全壘', '打點', '盜壘', '盜壘刺', '四壞', '三振', '打擊率', '上壘率', '長打率', 'OPS'].map((h) => <th key={h} className="px-2 py-2">{h}</th>)}
              </tr></thead>
              <tbody>
                {batting.map((r) => (
                  <tr key={r.season + r.league + r.team_name} className="border-t border-white/5 text-shell-white">
                    <td className="px-2 py-2">{r.season}</td><td className="px-2 py-2">{r.league || '—'}</td><td className="px-2 py-2">{r.team_name}</td>
                    <td className="px-2 py-2">{v(r.g, -1)}</td><td className="px-2 py-2">{v(r.pa, -1)}</td><td className="px-2 py-2">{v(r.ab, -1)}</td>
                    <td className="px-2 py-2">{v(r.h, -1)}</td><td className="px-2 py-2">{v(r.doubles, -1)}</td><td className="px-2 py-2">{v(r.triples, -1)}</td>
                    <td className="px-2 py-2">{v(r.hr, -1)}</td><td className="px-2 py-2">{v(r.rbi, -1)}</td>
                    <td className="px-2 py-2">{v(r.sb, -1)}</td><td className="px-2 py-2">{v(r.cs, -1)}</td><td className="px-2 py-2">{v(r.bb, -1)}</td>
                    <td className="px-2 py-2">{v(r.so, -1)}</td><td className="px-2 py-2">{v(r.avg)}</td><td className="px-2 py-2">{v(r.obp)}</td>
                    <td className="px-2 py-2">{v(r.slg)}</td><td className="px-2 py-2">{v(r.ops)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-stone-gray">「—」表示來源未提供該欄位（如 NPB 逐季成績的上壘率／OPS／盜壘／盜壘刺），不以 0 或推測值代替。</p>
        </>
      )}

      {pitching.length > 0 && (
        <>
          <h2 className="mt-8 text-lg font-bold text-shell-white">投球成績（逐季）</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[740px] text-sm">
              <thead><tr className="bg-ocean-deep text-left text-stone-gray">
                {['球季', '聯盟', '球隊', '場次', '先發', '局數', '被安', '被全壘', '四壞', '三振', '失分', '自責', 'ERA', 'WHIP'].map((h) => <th key={h} className="px-2 py-2">{h}</th>)}
              </tr></thead>
              <tbody>
                {pitching.map((r) => (
                  <tr key={r.season + r.league + r.team_name} className="border-t border-white/5 text-shell-white">
                    <td className="px-2 py-2">{r.season}</td><td className="px-2 py-2">{r.league || '—'}</td><td className="px-2 py-2">{r.team_name}</td>
                    <td className="px-2 py-2">{v(r.g, -1)}</td><td className="px-2 py-2">{v(r.gs, -1)}</td><td className="px-2 py-2">{ip(r.ip_outs)}</td>
                    <td className="px-2 py-2">{v(r.ha, -1)}</td><td className="px-2 py-2">{v(r.hr, -1)}</td><td className="px-2 py-2">{v(r.bb, -1)}</td>
                    <td className="px-2 py-2">{v(r.so, -1)}</td><td className="px-2 py-2">{v(r.r, -1)}</td><td className="px-2 py-2">{v(r.er, -1)}</td>
                    <td className="px-2 py-2">{v(r.era, 2)}</td><td className="px-2 py-2">{v(r.whip, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-stone-gray">本表未列投手勝／敗／救援；CPBL 來源逐場資料未提供該等欄位，不推測。「—」表示來源未提供，不以 0 代替。</p>
        </>
      )}

      <footer className="mt-8 border-t border-white/10 pt-4 text-xs leading-relaxed text-stone-gray">
        {(data.attribution || []).map((a: string) => <p key={a}>{a}</p>)}
        {[...batting, ...pitching].some((r) => r.league === 'NPB') && <NpbSourceNote className="mt-1" />}
      </footer>
    </main>
  )
}
