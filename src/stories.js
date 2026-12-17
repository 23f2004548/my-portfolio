// Each section is a heading followed by paragraphs in reading order.
export const stories = {
  'retail-ai': {
    category: 'AI automation',
    intro:
      'How I connected Claude to a retail inventory of more than 500 products and helped store teams answer routine questions themselves.',
    sections: [
      [
        'When a stock question reaches HQ',
        'Imagine a store associate who needs to check an item while a customer waits. The product already exists in the inventory system. The hard part is finding the right record, interpreting the fields and knowing when to escalate the question.',
        'I built a retail assistant around three tasks that staff could ask for in plain language. It could look up a stock keeping unit (SKU), retrieve a procedure in either of two languages, or create an incident ticket. Each task had a different consequence, so I gave each one a separate tool.',
      ],
      [
        'Turning exports into answers',
        'The inventory covered five divisions, more than 500 SKUs and 63 ERP attributes. I used Python to move CSV exports into SQLite. That gave the lookup tool one place to search and the analysis tool a consistent set of columns to query.',
        'I connected Claude to the Python functions through a FastMCP server. Consider two requests. “Find this SKU” needs a specific product record. “Which products have too many days of inventory?” calls for a comparison across rows. A read-only SQL tool supported that second question across an inventory portfolio worth ₹95.16 lakh.',
      ],
      [
        'Drawing the line at permissions',
        'A stock lookup reads a record. An incident request creates one. I kept ticket creation in its own workflow, which returns a reference in the form INC-XXX so a staff member can follow up.',
        'I used three levels of access, JWT authentication and financial data masking. Even when the assistant can understand a question, the application still decides which information the person asking it can see. I deployed the backend on Railway and the web interface on Vercel.',
      ],
      [
        'What changed for store teams',
        'Store-to-HQ escalations fell by 80%. That figure describes the number of issues passed up to headquarters. It does not measure the accuracy of every individual response.',
        'The next thing I would measure is repeat contact. If someone asks the same question twice or opens a ticket after a lookup, that sequence can reveal where a technically correct answer still left the user unsure what to do.',
      ],
    ],
  },
  'restaurant-analytics': {
    category: 'Business data management',
    intro: 'Seven tables, a quiet lunch shift and a rush at 7 pm. I used 703 orders to work out where Handi Masters could earn more without slowing down dinner.',
    sections: [
      [
        'Inside a seven-table restaurant',
        'Imagine a customer ordering Chicken Handi at 7 pm. The dish takes about 20–30 minutes. If they ask for more bread near the end of the meal, another 10–15 minutes can pass. With only seven tables, even a short delay matters to the next family waiting for a seat.',
        'That was the problem I wanted to understand at Handi Masters, a North Indian restaurant in Varanasi now called The Rasoi Family Restaurant. Could the kitchen use its quiet hours better? Could it give diners something to eat while the Handi cooked? And why did some ingredients run low while others piled up?',
        'For my Business Data Management capstone, I connected three views of the business. Sales told me when customers came and what they bought. October stock balances showed what the kitchen had on hand. The menu sheet let me estimate how much each dish contributed.',
        { table: 'sources' },
        'I prepared the records in Python with pandas and NumPy. I filled missing table numbers with zero as a placeholder and checked repeated IDs with the owner. One order could occupy several rows, and a returning customer could appear on several bills. Deleting those rows would have erased real purchases. I counted distinct order IDs for bills and summed line amounts for revenue.',
        'I checked stock records for missing values, duplicates and negative quantities, then reconciled opening stock plus purchases less usage against the closing balance. The sales outlier check using the interquartile range flagged no observations. Those checks still left one important pricing question.',
        'The recorded sales total was ₹4,73,927. Subtracting ₹2,85,770 in cost of goods sold left ₹1,88,157, or 39.70%, before wages, rent and other overhead. Applying the menu sheet prices to the units sold gives ₹4,40,702. Twelve dishes had different prices across the two sources. I used recorded sales for the business totals and menu prices for dish comparisons.',
      ],
      [
        'When the tables filled up',
        'I grouped sales by the hour of the day across August, September and October 2025. At noon I counted ten distinct customers across the period. At 7 pm I counted 135. That number describes three months of bills at that hour, so it tells me when to prepare for demand, not how many people were seated at once.',
        { figure: 1 },
        'I checked whether the busiest hours also paid the bills. The 6 pm hour brought in ₹82,721, followed by ₹93,611 at 7 pm and ₹91,234 at 8 pm. Together those three hours generated ₹2,67,566, or 56.5% of all sales. The four hours starting at noon generated just ₹28,424.',
        { figure: 2 },
        'I would start by cleaning and portioning the most frequently ordered Handi ingredients before the evening rush. The order records cannot tell me the exact cooking time. I would log order, first plate and main-course times separately to see whether the change actually helped.',
        'I also checked the weekly pattern. Friday led with 83 distinct customers. Tuesday had 53. Someone who visited on both days appears in both counts, so adding weekday bars would overstate the number of distinct people.',
        { figure: 3 },
        'Friday through Sunday contributed ₹2,23,316, or 47.1% of revenue. Thursday had the lowest sales at ₹50,087 even though it attracted more customers than Tuesday. That made me wary of choosing a promotion day on footfall alone. I would compare each lunch shift with previous lunches on the same weekday.',
        { figure: 4 },
      ],
      [
        'What the kitchen bought',
        'I started with a question the owner could ask at the end of each month. For each unit the kitchen bought, how much did it use? Wheat flour and rice reached 420% and refined oil reached 300% in the report’s chart. The kitchen could consume more than it bought by drawing down stock it already held.',
        { figure: 5 },
        'The denominator matters here. The chart compares consumption with purchases. Dividing consumption by all available stock, including the opening balance, answers a different question. I used the chart convention here so the values can be compared with the PDF.',
        'At the other extreme, the kitchen bought 32 litres of curd and used four. The gap was 28 litres, equal to 87.5% of purchases. That was my strongest reason to review the next delivery. I would need a discard log to know how much actually spoiled.',
        { figure: 6 },
        { table: 'stock' },
        'For curd, I would check the physical balance and how the kitchen records consumption before placing another large order. The same check applies to tomatoes and paneer. A recipe that uses an ingredient without recording it could create a very similar gap on paper.',
      ],
      [
        'How much stock was enough?',
        'I calculated monthly turnover by dividing October usage by average opening and closing stock. Beetroot turned over 52 times, carrot 43, cauliflower 22, fish 21.5 and peas 18. The report also identifies slow movement for curd (0.27×), peanuts (0.29×), ginger (0.35×), tomatoes (0.50×) and paneer (0.63×).',
        { figure: 7 },
        'Turnover describes the month. To decide what to order tomorrow, I needed the closing balance. I divided that balance by average daily usage over 31 days. Beetroot had 1.19 days of cover and carrots had 1.44. A delivery delay of two days could leave the kitchen short of either.',
        { figure: 8 },
        'Curd showed 224.8 days of theoretical supply at October’s rate of use. The figure estimates how long the quantity would last mathematically. It says nothing about shelf life. Tomatoes showed about 116 days, paneer 98.3, peanuts 93 and ginger 72.3.',
        { figure: 9 },
        'I proposed a daily stock sheet with a minimum and maximum for each ingredient. For fast movers I would cover expected use during delivery time plus a small buffer. For perishables I would cap purchases at what the kitchen could reasonably use before expiry and arrange smaller deliveries more often. I would track both stockouts and discarded quantities so that reducing one problem did not create the other.',
      ],
      [
        'Which dishes earned their space?',
        'To compare the 42 menu items I calculated rupees earned per unit after food cost, then multiplied that amount by units sold. The distinction changes the menu decision. A small Chicken Handi sold 129 times at ₹200. After ₹125 in food cost, each sale contributed ₹75. The Non-Veg Thali sold only 59 times but contributed ₹220 each.',
        { figure: 10 },
        'I used the menu matrix to decide what to feature. Stars combine popularity and a strong contribution per sale. Puzzles earn well but need more people to try them. Plowhorses sell frequently with a smaller contribution. Dogs fall low on both measures. Select a dish in the matrix to inspect its economics.',
        { table: 'menu' },
        'The thali earned ₹3,305 more in total gross profit than Chicken Handi 250 g despite selling 70 fewer units. I would put the thali where a diner looking for a complete meal can find it, and keep the smaller Handi as the accessible signature dish.',
        { figure: 14 },
        'I would keep rice and roti available as complements and review slower chicken and fish fry variants with margins around 20–25%. Before removing a dish, I would check what customers order with it and whether the kitchen already prepares its ingredients for a stronger seller.',
      ],
      [
        'What came with a Handi?',
        'I rebuilt each bill from its line items. Of 703 orders, 606 included mains or Handi dishes (86.2%), 211 included roti or rice (30.0%) and 287 included starters, drinks or other items (40.8%). These groups overlap. Another useful count was the 126 single-item orders, about 17.9% of all bills.',
        { figure: 11 },
        'Customers bought 869 half or 250 g portions across 479 orders and 775 full or 500 g portions across 446 orders. The smaller size accounted for about 53% of portion units. Some bills contained both sizes. That slight preference gave me a reason to test smaller portions at lunch.',
        { table: 'channels' },
        'I calculated average order value by dividing each channel’s revenue by its unique bills. A dine-in bill was worth 2.73 times a takeaway bill. I would test a ₹299–349 takeaway combination on WhatsApp and check the cost of packaging and sides. At ₹299, the bundle could actually lower the current average ticket.',
        'Among 207 Handi orders, 19.8% included a starter and 15.5% included a drink. I would offer a quick papad, a ready-to-serve side or a drink when taking the order. Over four weeks I would compare the share of Handi bills with starters, profit per bill and time to the main course. The offer only helps if the kitchen can keep up.',
      ],
      [
        'Checkout and nearby competition',
        'The payment figure uses a later window than my dinner comparison. From 7 through 9:59 pm it shows 425 UPI entries, 237 cash entries and 24 card entries. That is 62.0%, 34.5% and 3.5% respectively.',
        { figure: 12 },
        'The chart contains 686 entries, more than the 505 distinct dine-in orders in the study. I would check how the payment field repeats across bill lines before drawing conclusions about individual diners. A visible UPI QR code and a cash option are simple changes to test. Timing checkout would show whether either saves time.',
        { figure: 13 },
        'Across Chunar Road, Khana Khazana offers a vegetarian alternative. About 1.1 km away, Kalika competes for Champaran-style non-vegetarian meals. Matching a mutton discount would be expensive. Mutton Dehati Full cost ₹280 against a ₹350 selling price. A ₹35 discount would halve the ₹70 left to cover overhead.',
        'I would feature signature Handi cooking alongside Mushroom and Paneer dishes. Vegetarian mains already accounted for 683 units and ₹1,98,110 in recorded sales. The kitchen should only promise separate vegetarian preparation if it can guarantee it on every shift.',
      ],
      [
        'My first 100 days',
        'I turned the analysis into six recommendations. I would begin with kitchen timing and purchasing, then test lunch and takeaway separately. Staggering the changes makes it easier to see which one affects a bill.',
        { table: 'plan' },
        'For Express Lunch, I would offer three or four combinations from noon to 4 pm using ingredients already on hand. Chicken Handi 250 g with rice or roti, a paneer or mushroom combination and the existing thalis are candidates. The Veg Thali contributes ₹110 per unit on the menu sheet. That gives me a starting point for checking a lunch price.',
        'I would compare gross profit on matching weekdays before and during each trial, including the evening shift. If diners simply switch from a full-price dinner to a cheaper lunch, lunch sales could rise while daily profit falls.',
        'The project ended with a plan for the owner to test. The clearest lesson for me was how often a second number changed the decision. The most popular dish did not earn the most total profit. A short wait for a starter could still delay dinner. And a full refrigerator could be a reason to pause an order.',
      ],
      ['Six questions from the case', 'Tap a card to reveal the calculation or decision behind it. Tap again to try it from memory.', { cards: true }],
    ],
  },
  linuxmaster: {
    category: 'Learning platform',
    intro:
      'I built a browser-based Linux practice space where students can type a command, see the result and try again without installing anything.',
    sections: [
      [
        'The first exercise should be easy to start',
        'A learner trying to understand directories can spend a surprising amount of time just getting to a command prompt. I wanted LinuxMaster to let students begin with the skill they came to practice.',
        'I put a virtual terminal alongside quizzes in a Vue 3 interface. Students can work through a command exercise, answer a multiple-choice question or enter a numerical result. Each format gives me a different way to check understanding.',
      ],
      [
        'A short trip through the terminal',
        'Take a directory exercise like the one in the video. Start with pwd to check the current location. Use ls to find a directory named data, move into it with cd data, then run pwd again. The last line gives the learner a way to verify what changed.',
        'The example uses an illustrative file tree. The learning goal is the relationship between the commands. Listing a directory shows what is available, changing directories updates the working location, and printing that location checks the result.',
      ],
      [
        'Connecting practice to assessment',
        'The browser handles the interaction. On the backend, I organized Flask REST endpoints around the assessment workflow, used Marshmallow for data validation and SQLAlchemy to work with stored records. JWT authentication connects requests with the signed-in user.',
        'Automatic grading closes the loop while the student can still remember the command they tried. A student can use the immediate result to decide whether to try again or move to a quiz.',
      ],
      [
        'Shipping the learning environment',
        'I used Docker for the application environment, Vercel for the web interface and Railway for the backend service. The split let me work on the terminal experience separately from the grading endpoints.',
        'One improvement I would explore is a hint system that responds to repeated mistakes. If a learner keeps listing files when the exercise asks them to move, a prompt to check their current path would leave the solution in their hands.',
      ],
    ],
  },
  trekking: {
    category: 'Full-stack development',
    intro:
      'How I designed a booking system that keeps remaining places in sync as trekkers reserve trips, cancel plans and make room for someone else.',
    sections: [
      [
        'One trip, three perspectives',
        'I built the trekking management system for my application development capstone between January and April 2024. A trekker wants to know whether there is a place left. A guide needs to know who is coming. An administrator needs to see what is happening across routes.',
        'Those questions all depend on the same booking records. I used Flask, SQLite and SQLAlchemy for the application and Jinja2 to render the pages.',
      ],
      [
        'Keeping capacity consistent',
        'Consider a trek with one place left. A successful reservation should take availability to zero. If that reservation is cancelled, the place should become available again. Separating the booking change from the capacity change creates a risk that only one of them succeeds.',
        'I put the reservation change and slot recalculation in the same database transaction. The two updates can then commit together or roll back together. This is the part of the booking flow that connects an individual action with the figure the next visitor sees.',
      ],
      [
        'Different permissions for different roles',
        'I used Flask-Login to manage signed-in sessions and custom authorization decorators to distinguish administrators, staff guides and trekkers. That let me check permissions at the route handling the request.',
        'A useful design question is what should happen if a trekker visits an administrative URL directly. The permission check belongs on that request even when the administrative link is hidden from the trekker’s page.',
      ],
      [
        'Reading the dashboard',
        'The dashboard in the video shows a demonstration dataset with 18 routes, 12 bookings and six active trekkers. Ten bookings are confirmed and two are cancelled. Counting all 12 as participants would give a guide the wrong picture.',
        'The report also groups treks by difficulty. In this sample, moderate trips make up the largest group. The distinction I would keep visible in any future version is the difference between the routes offered, the bookings made and the people actually expected to attend.',
      ],
    ],
  },
  'transformer-attention-4d': {
    category: 'Transformer attention',
    intro:
      'A visual thought experiment about how a word draws information from other words in a sentence.',
    sections: [
      [
        'Start with an ambiguous word',
        'Consider “The crane lifted a beam.” The word crane could refer to a bird or a machine. The words lifted and beam offer useful context. This concept explores how a transformer can combine information from those positions.',
      ],
      [
        'From comparisons to weights',
        'A transformer projects each token representation into a query, a key and a value. A query is compared with the available keys. After scaling and any masking, softmax converts the scores into weights that sum to one.',
        'The output for a position is a weighted sum of the value vectors. Multiple heads can perform different comparisons before the model combines their outputs.',
      ],
      [
        'What the projection means',
        'The proposed visualization gives each token a node. An interactive version could let a visitor select a head and watch edge widths change between tokens. The moving graph here illustrates the idea with a schematic network. It does not display measurements from a trained model.',
      ],
    ],
  },
  'latent-diffusion-studio': {
    category: 'Image generation',
    intro:
      'A concept for following an image from a text prompt through noise, denoising and the final conversion to pixels.',
    sections: [
      [
        'Hold the prompt still',
        'Imagine asking for a small red boat on a foggy lake. How much of the result comes from the words, and how much comes from the random starting point? This study separates those two inputs.',
      ],
      [
        'Working in a latent space',
        'A text encoder represents the description as conditioning information. In a latent diffusion pipeline, the image starts as noise in a compressed representation. The denoising model uses the current sample, the timestep and the text conditioning to guide each update.',
        'A decoder then maps the resulting representation into pixels. The intermediate numbers need decoding before a visitor can interpret them as an image.',
      ],
      [
        'A comparison worth making',
        'A useful experiment would hold the initial noise constant and change one adjective. A second pass would keep the text fixed and change the seed. The proposed studio would show those pairs together. This is an interface concept with an illustrated process, without a live image model.',
      ],
    ],
  },
  'autonomous-code-agent': {
    category: 'Developer tools',
    intro:
      'A proposed coding assistant that makes the path from a task description to a reviewed change visible.',
    sections: [
      [
        'Give the agent a small task',
        'Suppose a project list sorts titles inconsistently. The useful context is the sorting function, the data it receives and the behavior the tests expect. A focused task gives the assistant a concrete place to begin.',
      ],
      [
        'Make each decision visible',
        'The proposed workflow gathers relevant files and asks the model to describe a change. The interface would put the proposed patch beside that description so a developer can compare the plan with the actual edit.',
        'A test runner would then return its results. A failing case can provide a new example for the next revision. A passing result only covers the behaviors the suite checks.',
      ],
      [
        'Where the loop should stop',
        'I would limit retries and let the developer inspect the change, outstanding questions and test output before accepting it. This study illustrates that review loop. It does not run an autonomous agent or modify repositories.',
      ],
    ],
  },
  'neural-shader-engine': {
    category: 'Real-time graphics',
    intro:
      'A rendering concept that asks whether a small network could reproduce how a surface changes as a viewer moves.',
    sections: [
      [
        'Follow a moving highlight',
        'Look at the reflection on the laptop’s trackpad while orbiting the desk. The surface stays in place, but the highlight changes with the viewing angle. This concept uses that familiar effect to explain a learned shading function.',
      ],
      [
        'From a point to a color',
        'A proposed model could take a surface position, its normal and the viewing direction as inputs. A small multilayer perceptron would estimate a color for that sample, using training examples rendered under a chosen lighting setup.',
        'A renderer could then combine the estimates into a frame. The interesting question is whether the learned response stays consistent between the viewpoints used during training.',
      ],
      [
        'How I would evaluate it',
        'I would compare reference images with predictions at unseen angles, inspect moving highlights for flicker and measure frame time. This is a design study. The desk itself uses standard Three.js materials, and the animation illustrates the proposed pipeline.',
      ],
    ],
  },
}
