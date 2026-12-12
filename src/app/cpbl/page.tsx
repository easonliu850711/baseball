'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { unwrapApiData } from '@/lib/api-response'

type Row = Record<string, any>

const TEAMS = ['中信兄弟', '統一7-ELEVEn獅', '味全龍', '富邦悍將', '樂天桃猿', '台鋼雄鷹']

function fmt(v: any, digits = 3): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'number' && digits >= 0 && v < 10 && String(v).includes('.')) return v.toFixed(digits)
  return String(v)
}
function ip(ipOuts: number | null): string {
  if (!ipOuts && ipOuts !== 0) return '—'
  return `${Math.floor(ipOuts / 3)}.${ipOuts % 3}`
}

export default function CpblFullDataPage() {
  const [season, setSeason] = useState<number>(new Date().getFullYear())
  const [seasons, setSeasons] = useState<number[]>([])
  const [type, setType] = useState<'batting' | 'pitching'>('batting')
  const [team, setTeam] = useState<string>('')
  const [q, setQ] = useState<string>('')
  const [rows, setRows] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [attribution, setAttribution] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    const params = new URLSearchParams({ league: 'CPBL', season: String(season), type, limit: '500' })
    if (team) params.set('team', team)
    if (q.trim()) params.set('q', q.trim())
    fetch(`/api/full/players?${params.toString()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((payload) => {
        if (!alive) return
        const data = unwrapApiData<any>(payload)
        setRows(Array.isArray(data?.players) ? data.players : [])
        setTotal(data?.total ?? 0)
        if (Array.isArray(data?.seasons) && data.seasons.length) {
          setSeasons(data.seasons)
          // Offseason/new year: if selected season has no data yet, fall
          // back to the most recent season the API actually has.
          if (!data.seasons.includes(season)) setSeason(Math.max(...data.seasons))
        }
        setAttribution(Array.isArray(data?.attribution) ? data.attribution : [])
        setError('')
      })
      .catch(() => { if (alive) setError('資料載入失敗，請稍後再試') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [season, type, team, q])

  const batCols: [string, (r: Row) => string][] = useMemo(() => [
    ['場次', (r) => fmt(r.g, -1)], ['打席', (r) => fmt(r.pa, -1)], ['打數', (r) => fmt(r.ab, -1)],
    ['得分', (r) => fmt(r.r, -1)], ['安打', (r) => fmt(r.h, -1)], ['二壘', (r) => fmt(r.doubles, -1)],
    ['三壘', (r) => fmt(r.triples, -1)], ['全壘', (r) => fmt(r.hr, -1)], ['打點', (r) => fmt(r.rbi, -1)],
    ['盜壘', (r) => fmt(r.sb, -1)], ['盜壘刺', (r) => fmt(r.cs, -1)], ['四壞', (r) => fmt(r.bb, -1)], ['三振', (r) => fmt(r.so, -1)],
    ['打擊率', (r) => fmt(r.avg)], ['上壘率', (r) => fmt(r.obp)], ['長打率', (r) => fmt(r.slg)], ['OPS', (r) => fmt(r.ops)],
  ], [])
  const pitCols: [string, (r: Row) => string][] = useMemo(() => [
    ['場次', (r) => fmt(r.g, -1)], ['先發', (r) => fmt(r.gs, -1)], ['勝', (r) => fmt(r.w, -1)], ['敗', (r) => fmt(r.l, -1)],
    ['救援', (r) => fmt(r.sv, -1)], ['局數', (r) => ip(r.ip_outs)], ['被安', (r) => fmt(r.ha, -1)],
    ['被全壘', (r) => fmt(r.hr, -1)], ['四壞', (r) => fmt(r.bb, -1)], ['三振', (r) => fmt(r.so, -1)],
    ['失分', (r) => fmt(r.r, -1)], ['自責', (r) => fmt(r.er, -1)], ['ERA', (r) => fmt(r.era, 2)], ['WHIP', (r) => fmt(r.whip, 2)],
  ], [])
  const cols = type === 'batting' ? batCols : pitCols

  const selectCls = 'rounded-lg border border-white/10 bg-ocean-deep px-3 py-2 text-sm text-shell-white'

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <h1 className="text-2xl font-black text-shell-white">中華職棒 CPBL 全量球員數據</h1>
      <p className="mt-2 text-sm text-stone-gray">
        {seasons.length ? `${Math.min(...seasons)}–${Math.max(...seasons)}` : ''} 全季一軍球員打擊／投球成績（由逐場 box score 彙總）。點球員姓名可看逐季紀錄。
        投手勝敗／救援成功在來源逐場資料中未提供，顯示「—」不推測；「—」一律表示來源未提供該欄位，不以 0 代替。
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <select className={selectCls} value={season} onChange={(e) => setSeason(Number(e.target.value))}>
          {seasons.map((s) => <option key={s} value={s}>{s} 球季</option>)}
        </select>
        <div className="flex overflow-hidden rounded-lg border border-white/10">
          {(['batting', 'pitching'] as const).map((t) => (
            <button key={t} onClick={() => setType(t)}
              className={`px-4 py-2 text-sm font-semibold ${type === t ? 'bg-ocean-wave text-ocean-abyss' : 'bg-ocean-deep text-stone-gray'}`}>
              {t === 'batting' ? '打擊' : '投球'}
            </button>
          ))}
        </div>
        <select className={selectCls} value={team} onChange={(e) => setTeam(e.target.value)}>
          <option value="">全部球隊</option>
          {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input className={selectCls + ' min-w-[180px]'} placeholder="搜尋球員姓名" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="text-xs text-stone-gray">共 {total} 筆</span>
      </div>

      {error && <p className="mt-6 text-sm text-red-300">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-stone-gray">載入中…</p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="bg-ocean-deep text-left text-stone-gray">
                <th className="px-3 py-2">球員</th><th className="px-3 py-2">球隊</th>
                {cols.map(([label]) => <th key={label} className="px-2 py-2 text-right">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.player_id + r.team_name} className="border-t border-white/5 text-shell-white hover:bg-white/5">
                  <td className="px-3 py-2 font-semibold">
                    <Link className="text-ocean-foam hover:underline" href={`/cpbl/${encodeURIComponent(r.player_id)}`}>
                      {r.name_zh || r.name_en}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-stone-gray">{r.team_name}</td>
                  {cols.map(([label, get]) => <td key={label} className="px-2 py-2 text-right tabular-nums">{get(r)}</td>)}
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={cols.length + 2} className="px-3 py-8 text-center text-stone-gray">查無資料</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <footer className="mt-8 border-t border-white/10 pt-4 text-xs leading-relaxed text-stone-gray">
        {attribution.map((a) => <p key={a}>{a}</p>)}
        <p>資料來源：野球革命 Rebas CPBL 開放資料（ODC-By 1.0），標註來源後可自由利用。</p>
      </footer>
    </main>
  )
}
