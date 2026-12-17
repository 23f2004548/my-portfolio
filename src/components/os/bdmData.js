// Handi Masters, Aug–Oct 2025. Menu workbook: dish, units, price and cost per unit.
export const menu = [
  ["Bati",170,15,9],
  ["Butter Roti",136,12,6.5],
  ["Chicken Dehati (Full)",38,290,190],
  ["Chicken Dehati (Half)",35,150,110],
  ["Chicken Dum Biryani (Full)",55,270,200],
  ["Chicken Dum Biryani (Half)",49,180,120],
  ["Chicken Fry (Full)",38,200,160],
  ["Chicken Fry (Half)",56,100,80],
  ["Chicken Handi 250g",129,200,125],
  ["Chicken Handi 500g",43,400,235],
  ["Coffee",56,50,37],
  ["Dal Handi (Full)",41,170,95],
  ["Dal Handi (Half)",50,90,60],
  ["Dal Tadka (Full)",54,110,65],
  ["Dal Tadka (Half)",70,60,28],
  ["Egg Curry (Full)",78,180,90],
  ["Egg Curry (Half)",47,100,50],
  ["Fish Curry (Full)",46,310,200],
  ["Fish Curry (Half)",43,160,100],
  ["Fish Fry (Full)",44,200,150],
  ["Fish Fry (Half)",51,100,75],
  ["Ice Cream",56,40,30],
  ["Jeera Rice",147,60,30],
  ["Kadhai Paneer (Full)",62,320,220],
  ["Kadhai Paneer (Half)",55,180,110],
  ["Mushroom Dehati (Full)",61,340,190],
  ["Mushroom Dehati (Half)",63,195,100],
  ["Mushroom Kadhai (Full)",39,320,210],
  ["Mushroom Kadhai (Half)",59,180,120],
  ["Mutton Dehati (Full)",73,350,280],
  ["Mutton Dehati (Half)",56,180,140],
  ["Mutton Handi 250g",36,300,220],
  ["Mutton Handi 500g",44,600,420],
  ["Non-Veg Thali",59,550,330],
  ["Paneer Dehati (Full)",59,340,240],
  ["Paneer Dehati (Half)",70,195,125],
  ["Papad",55,10,5],
  ["Plain Rice",122,50,25],
  ["Salad",52,60,30],
  ["Tawa Roti",139,10,6],
  ["Tea",67,25,15],
  ["Veg Thali",48,280,170],
].map(([name, units, price, cost]) => {
  const margin = price - cost
  const group = units > 55.5 ? (margin >= 60 ? 'Star' : 'Plowhorse') : (margin >= 60 ? 'Puzzle' : 'Dog')
  return { name, units, margin, group, revenue: price * units, cost: cost * units, profit: margin * units }
})
const top = [...menu].sort((a,b) => b.profit - a.profit).slice(0,15)
const hours = Array.from({ length: 13 }, (_, i) => (10+i) + ':00')
const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const data = (labels, values, unit, label = '') => ({ labels, values, unit, label })
const series = (label, names, values, unit) => data(names.split('|'),values,unit,label)
// Printed figure values, including the report's rounding and zero-turnover convention.
export const figures = [
  ['Customers by hour',8,'The 7 pm hour drew 135 unique customers. Preparing the most popular Handi ingredients before dinner could shorten waits.',data(hours,[15,6,10,14,8,12,16,59,122,135,128,69,76],' customers')],
  ['Revenue by hour',8,'The 7 pm and 8 pm hours together brought in ₹1,84,845, or 39% of total sales.',data(hours,[9966,3765,8080,10305,4828,5211,14130,42656,82721,93611,91234,52796,54624],'₹')],
  ['Customers by weekday',9,'Friday drew 30 more unique customers than Tuesday. A customer can appear on more than one day.',data(weekdays,[71,53,74,61,83,74,77],' customers')],
  ['Revenue by weekday',9,'Friday led sales. Thursday had the lowest revenue, even though Tuesday had fewer customers.',data(weekdays,[66684,61158,72682,50087,82848,67760,72708],'₹')],
  ['Inventory efficiency',10,'The report’s index compares usage with purchases. A reading above 100% can reflect consumption of opening stock.',series('','Wheat flour|Rice|Refined oil|Aluminium foil|Cumin seeds|Packaging boxes|Cloves|Hing|Cow dung cake|Handi|Basmati rice|Paper cups (tea)|Butter|Mustard oil|Gas cylinder',[420,420,300,250,200,164,160,150,123.1,122.2,120,120,116.7,103.3,100],'%')],
  ['Wastage risk',11,'Curd purchases exceeded use by 28 litres. The unused share signals exposure to spoilage. Actual discards were not measured.',series('','Curd|Tomatoes|Paneer|Fresh cream|Maida|Chicken masala|Garbage plastic|Green cardamom|Meat masala|Paneer masala|Kasuri methi|Papad|Bay leaves|Mushroom|Besan',[87.5,77.8,75.9,37.5,30,26,25,25,23.6,21,20,20,20,20,20],'%')],
  ['Stock turnover',11,'Beetroot turned over 52 times in October. The source chart reports zero for five items. Check opening and closing balances before interpreting those zeros as low demand.',series('Fastest','Beetroot|Carrot|Cauliflower|Fish|Pea',[52,43,22,21.5,18],'×'),series('Lowest','Potato|Cucumber|Capsicum|Cabbage|Baking soda',[0,0,0,0,0],'×')],
  ['Days of inventory',12,'Closing stock divided by daily usage estimates days of cover. Each group has its own scale. Curd’s 224.8 days highlight a purchasing risk.',series('Low buffer','Cow dung cake|Carrot|Beetroot',[1.94,1.44,1.19],' days'),series('Overstock','Curd|Tomatoes|Paneer|Peanuts|Ginger',[224.8,116.2,98.3,93,72.3],' days')],
  ['Purchases versus usage',13,'The dashed line marks 1×, where buying matches use. The kitchen bought 32 litres of curd and used four.',series('','Maida|Fresh cream|Paneer|Tomatoes|Curd',[1.43,1.6,4.15,4.5,8],'×')],
  ['Menu engineering matrix',14,'The dashed lines separate dishes by sales volume and gross profit per unit. Promote stars, test bundles for puzzles and review costs for high-volume plowhorses.'],
  ['Order baskets',15,'Smaller portions made up 52.9% of portion units (869 of 1,644, rounded from the counts). Of 207 Handi orders, only 19.8% included starters. Categories can overlap.',series('Portions','Full / 500 g|Half / 250 g',[775,869],' units'),series('Revenue','Dine-in|Takeaway',[414374,59553],'₹'),series('Handi add-ons','Veg main course|Non-veg main course|Roti & rice|Starters|Drinks',[53.6,39.1,29.5,19.8,15.5],'%')],
  ['Peak dine-in payments',16,'The report’s 7–9:59 pm chart counts payment entries separately from unique orders. UPI accounts for 62% of the 686 entries.',series('','UPI|Cash|Card',[425,237,24],' entries')],
  ['Nearby competitors',17,'Handi Masters now trades as The Rasoi Family Restaurant. Compare the two locations shown in the report’s Google Maps screenshots.'],
  ['Top 15 dishes by profit',19,'Non-Veg Thali earned ₹12,980 in gross profit across 59 sales. The ranking stays fixed when you compare revenue and cost.',...['profit','revenue','cost'].map((key,i)=>data(top.map(d=>d.name),top.map(d=>d[key]),'₹',['Gross profit','Revenue','Cost'][i]))],
]
