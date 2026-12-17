import { fields, filterSales, summarize, money } from './bdmEngine.js'

// Labelled examples for a local, extractive nearest-neighbour classifier.
// The answer and its evidence travel together. No generated factual claims.
const topics = [
  [2,'When was the dinner rush?|What time was busiest?|peak hours hourly revenue sales highest demand|when should the kitchen prepare',
    'From 6 to 8:59 pm the restaurant earned ₹2,67,566, or 56.5% of sales. The peak was 7 pm at ₹93,611. I recommended portioning ingredients before the rush.'],
  [1,'How many customers came at peak time?|customer activity by hour footfall visitors',
    'The 7 pm hour had 135 distinct customers across the three months. A customer can appear in more than one hourly count.'],
  [4,'Which day had the most sales?|best day of the week weekday revenue|slowest day lowest sales weekend',
    'Friday led with ₹82,848. Thursday had the lowest sales at ₹50,087. Friday through Sunday generated 47.1% of sales.'],
  [3,'Which weekday had the most customers?|footfall by day fewest customers',
    'Friday drew 83 distinct customers and Tuesday drew 53. I counted each person once per weekday.'],
  [9,'Why buy less curd?|inventory wastage spoilage waste overstock surplus|why reduce purchases of tomatoes paneer|what was overbought',
    'October purchases were 8× usage for curd, 4.5× for tomatoes and 4.15× for paneer. The 28-litre curd gap signals spoilage risk. A discard log would tell us how much was actually wasted.'],
  [8,'Which ingredients ran low?|stockouts stock days of cover inventory buffer|beetroot carrot shortage reorder points',
    'Beetroot had 1.19 days of cover and carrot had 1.44. I divided closing stock by daily usage and proposed a buffer based on delivery times.'],
  [7,'How did you calculate stock turnover?|fastest moving inventory',
    'I divided monthly usage by average opening and closing stock. Beetroot turned over 52 times and carrots 43 times in October.'],
  [5,'Why is inventory efficiency above 100 percent?|rice oil wheat opening stock',
    'The chart divides usage by purchases. Flour and rice reached 420% because the kitchen could also use stock from the start of the month.'],
  [0,'most popular dish|best selling dish units sold|what sold the most by quantity|most ordered item',
    'Bati led by unit count with 170 sold, followed by Butter Roti at 136 and Chicken Handi 250 g at 129. In the dashboard choose Units sold and By dish.',{}],
  [14,'Which dish made the most profit?|most profitable menu item|most profitable product|top dish by profit|why feature thali|highest contribution',
    'At menu-sheet prices the Non-Veg Thali earned ₹220 per sale. Its 59 sales contributed ₹12,980, ahead of Chicken Handi 250 g at ₹9,675. Recorded prices differ for 12 dishes.'],
  [10,'How did you classify dishes?|menu engineering matrix stars dogs puzzles plowhorses|pricing discount mutton',
    'I compared units sold with profit per unit. Chicken Handi 250 g combined 129 sales with ₹75 per serving. Mutton Dehati Full left just ₹70 on a ₹350 price, so a discount would quickly erode its margin.'],
  [11,'How did dine in compare to takeaway?|average bill order value aov channel delivery bundles',
    'The average dine-in bill was ₹820.54 across 505 orders. Takeaway averaged ₹300.77 across 198 orders. I proposed checking packaging costs before testing a ₹299–349 bundle.'],
  [11,'What did Handi customers buy?|starters add ons waiting time delays service drinks|how can we reduce wait',
    'Of 207 Handi orders, 19.8% included starters and 15.5% included drinks. I would test a quick side for four weeks while tracking time to the main course.'],
  [11,'Why test express lunch?|half portions afternoon quiet hours smaller sizes lunch menu',
    'Smaller portions accounted for 869 of 1,644 portion units. I proposed three or four quick combinations from noon to 4 pm and a comparison of daily profit on matching weekdays.'],
  [12,'How did customers pay?|upi cash card payments checkout',
    'UPI accounted for 425 of 686 peak payment entries. Entries can repeat across a bill, so this is a share of entries, not unique diners.'],
  [13,'Who were the competitors?|location name restaurant city address where is it located',
    'Handi Masters now trades as The Rasoi Family Restaurant in Varanasi. Khana Khazana is across Chunar Road and Kalika is about 1.1 km away.'],
  [-1,'How did you clean the data?|methods tools used python pandas sources missing duplicates data quality|dataset analysis methodology',
    'I used pandas and NumPy, filled missing table numbers with a placeholder, checked repeated IDs with the owner and reconciled stock balances. Distinct bills give order counts. Line amounts give revenue.'],
  [-1,'What was the business problem?|project summary main findings key insights challenge objective goal overview',
    'Seven tables served 703 orders. Over half the sales came in three evening hours, while the kitchen bought eight times the curd it used. I focused on lunch demand, dinner service and purchasing.'],
  [-8,'How did you solve it?|what do you recommend|recommendations|solutions|impact results improvements|action plan next steps|did profit increase after implementation',
    'I proposed changes to prep, purchasing, lunch, takeaway, menu placement and positioning over 100 days. The report ends before implementation, so there is no measured uplift.'],
  [-1,'revenue|sales|profit|total profit|gross margin|food cost|money made|how many orders|number of orders|bills|sales by month',
    'Across 703 orders, recorded sales of ₹4,73,927 less ₹2,85,770 in food costs left ₹1,88,157 gross profit, a 39.70% margin before overhead.'],
]

const stop = new Set('which why how what were was with the and you your for did when most from that this about does can would are have much tell me please'.split(' '))
const tokens = s => s.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>2&&!stop.has(w)).map(w=>w.replace(/s$/,'')) || []
const examples=topics.flatMap(topic=>topic[1].split('|').map(line=>({topic,words:new Set(tokens(line))})))
const idf=new Map()
for(const {words} of examples) for(const w of words) idf.set(w,(idf.get(w)||0)+1)
const weight=w=>1+Math.log((1+examples.length)/(1+(idf.get(w)||0)))
const norm=words=>Math.sqrt([...words].reduce((a,w)=>a+weight(w)**2,0))
export function answer(question) {
  const q=question.toLowerCase().replace(/dine[ -]?in/g,'dine-in')
  if (/net profit|net margin|overhead|rent|wages|payroll/.test(q)) return [-1,'The report only covers gross profit. It does not include the overhead needed to calculate net profit.']
  if (/\b(january|february|march|april|may|june|july|november|december|20(?!25)\d\d)\b/.test(q)) return [null,'Sales data covers August through October 2025 only. Inventory records cover October 2025.']
  const filters={}
  let multiple=false
  for(const [k,options] of Object.entries(fields)) {
    const hits=options.filter(v=>q.includes(v.toLowerCase()))
    if(hits.length>1) multiple=true
    if(hits.length===1) filters[k]=hits[0]
  }
  if(!multiple && Object.keys(filters).length && /revenue|sales|units|bill|orders|profit|cost|margin/.test(q) && !/highest|most|lowest|why|best|compare|versus/.test(q)) {
    const a=summarize(filterSales(filters))
    return [0,Object.values(filters).join(' · ')+' — '+(a.orders ?
      a.orders+' orders, '+a.units+' units, '+money(a.revenue)+' in recorded sales and '+money(a.cost)+' in food cost. Gross profit was '+money(a.profit)+' ('+(100*a.profit/a.revenue).toFixed(1)+'%).' :
      'No matching sales in the workbook.'),filters]
  }
  const words=new Set(tokens(q))
  let best=.31, result
  for (const example of examples) {
    let dot=0
    for (const w of words) if (example.words.has(w)) dot+=weight(w)**2
    const score=dot/(norm(words)*norm(example.words))
    if(score>best) {
      best=score
      result=[example.topic[0],example.topic[2]]
    }
  }
  if(result?.[0]===0) result.push({})
  return result || [null,'I couldn’t match that to the report. Try a question about dinner, inventory, the most profitable dish or the 100-day plan.']
}
