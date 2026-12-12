// 資料來源標示（授權要求，勿刪）
// - KBO 王彥程成績：中文維基百科，CC BY-SA 4.0（2026-12-12 起取代 KBO 官網抓取）
// - NPB 逐季成績：底層數據 © Nippon Professional Baseball，由 yakyuu.jp 編纂，
//   非商業使用＋雙重標示（與 api-core full API attribution 字串對齊）

const linkCls = 'text-ocean-foam/80 underline decoration-ocean-foam/30 underline-offset-2 hover:text-ocean-foam'

export function KboSourceNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-stone-gray/60 ${className}`}>
      王彥程 KBO 成績來源：
      <a
        className={linkCls}
        href="https://zh.wikipedia.org/wiki/%E7%8E%8B%E5%BD%A5%E7%A8%8B"
        target="_blank"
        rel="noopener noreferrer"
      >
        中文維基百科〈王彥程〉
      </a>
      ，依{' '}
      <a
        className={linkCls}
        href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant"
        target="_blank"
        rel="noopener noreferrer"
      >
        CC BY-SA 4.0
      </a>{' '}
      授權使用；更新依維基編輯節奏，可能落後即時成績。
    </p>
  )
}

export function NpbSourceNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-stone-gray/60 ${className}`}>
      NPB 逐季成績：Data source: Nippon Professional Baseball; compilation:{' '}
      <a className={linkCls} href="https://yakyuu.jp/about" target="_blank" rel="noopener noreferrer">
        yakyuu.jp
      </a>{' '}
      (non-commercial use with attribution)。本站為非商業使用；OBP／OPS／盜壘／盜壘刺來源未提供，
      顯示「—」，不以 0 或推測值代替。
    </p>
  )
}

export default function SourceAttribution({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <KboSourceNote />
      <NpbSourceNote className="mt-1" />
    </div>
  )
}
