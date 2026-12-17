import { menu } from './bdmData.js'
import data from './bdmSales.json' with { type: 'json' }

export const months = ['August','September','October']
export const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
export const channels = ['Dine-in','Takeaway']
export const dishes = data.dishes
export const money = n => '₹' + n.toLocaleString('en-IN', {maximumFractionDigits:2})
const unitCost = new Map(menu.map(d => [d.name, d.cost/d.units]))

// Month, weekday and channel partition bills. Dish counts overlap across dishes.
export const sales = [], totals = []
for (const [month, day, channel, orders, units, revenue, rows] of data.groups) {
  const base = {month:months[month-8], weekday:days[day], channel:channels[channel]}
  let cost = 0
  for (const [id, count, qty, amount] of rows) {
    const dish = dishes[id], food = qty * unitCost.get(dish)
    cost += food
    sales.push({...base,dish,orders:count,units:qty,revenue:amount,cost:food})
  }
  totals.push({...base,orders,units,revenue,cost})
}

export const fields = {month:months,weekday:days,channel:channels,dish:dishes}
export function filterSales(filters) {
  return (filters.dish ? sales : totals).filter(row =>
    Object.entries(filters).every(([k,v])=>!v || row[k]===v))
}
export function summarize(rows) {
  let orders=0, units=0, revenue=0, cost=0
  for(const r of rows) {
    orders+=r.orders
    units+=r.units
    revenue+=r.revenue
    cost+=r.cost
  }
  return {orders,units,revenue,cost,profit:revenue-cost}
}
export function project(base, [price,food,volume]) {
  const orders=Math.round(base.orders*(1+volume/100))
  const scale=base.orders ? orders/base.orders : 0
  const revenue=base.revenue*(1+price/100)*scale
  const cost=base.cost*(1+food/100)*scale
  return {orders,revenue,cost,profit:revenue-cost}
}

export const queries = {
  'Monthly results': `SELECT month, SUM(orders) AS bills,
  SUM(revenue) AS sales,
  SUM(revenue - cost) AS profit
FROM totals GROUP BY month
ORDER BY CASE month WHEN 'August' THEN 1
  WHEN 'September' THEN 2 ELSE 3 END`,
  'Average bill': `SELECT channel, SUM(orders) AS bills,
  ROUND(1.0 * SUM(revenue) / SUM(orders), 2) AS avg_bill
FROM totals GROUP BY channel
ORDER BY avg_bill DESC`,
  'Top selling dishes': `SELECT dish, SUM(units) AS units,
  SUM(revenue) AS sales
FROM sales GROUP BY dish
ORDER BY units DESC, dish LIMIT 10`,
  'Weekday margins': `SELECT weekday, SUM(revenue) AS sales,
  ROUND(100.0 * SUM(revenue - cost)
    / SUM(revenue), 2) AS margin_pct
FROM totals GROUP BY weekday
ORDER BY margin_pct DESC`,
  'Most profitable dishes': `SELECT dish, SUM(units) AS units,
  SUM(revenue - cost) AS profit
FROM sales GROUP BY dish
ORDER BY profit DESC, dish LIMIT 10`,
  'Browse sales': 'SELECT * FROM sales ORDER BY dish, month, weekday, channel',
  'Browse totals': 'SELECT * FROM totals ORDER BY month, weekday, channel',
}

export function runQuery(SQL, key) {
  if (!Object.hasOwn(queries,key)) throw Error('Unknown analysis')
  const db = new SQL.Database()
  try {
    for(const [name,rows] of Object.entries({sales,totals})) {
      const cols=Object.keys(rows[0])
      db.run('CREATE TABLE '+name+' ('+cols.join(', ')+')')
      const stmt=db.prepare('INSERT INTO '+name+' VALUES ('+cols.map(()=>'?').join(', ')+')')
      try { for (const row of rows) stmt.run(Object.values(row)) }
      finally { stmt.free() }
    }
    return db.exec(queries[key])[0]
  } finally { db.close() }
}
