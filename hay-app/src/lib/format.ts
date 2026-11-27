export const money = (n: number): string => '$' + Math.round(n).toLocaleString('en-US')

export type Trend = 'up' | 'down' | 'flat'

export const trend = (cur: number, prev: number): Trend =>
  cur > prev ? 'up' : cur < prev ? 'down' : 'flat'

export const delta = (cur: number, prev: number, label: string): string => {
  const d = cur - prev
  if (d === 0) return `No change vs ${label}`
  return `${d > 0 ? '▲ +' : '▼ −'}${money(Math.abs(d))} vs ${label}`
}

export const pricePerBale = (pricePerTon: number, weightLb: number): string => {
  const per = (pricePerTon / 2000) * weightLb
  return per < 20 ? '$' + per.toFixed(2) : money(per)
}
