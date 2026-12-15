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
    category: 'Business analytics',
    intro:
      'A restaurant had a busy dinner service, a quiet lunch shift and too much of one perishable ingredient. I used more than 700 orders to decide what to test first.',
    sections: [
      [
        'Finding the hours that mattered',
        'A daily sales total can hide a very uneven day. For my business data management capstone, I studied orders representing ₹4.74 lakh in sales. I wanted to understand when the kitchen was busy, what it was buying and which dishes customers ordered together.',
        'I grouped orders by hour and day with Python, Pandas and NumPy. The clearest pattern was a three-hour window. Between 6 pm and 9 pm, the restaurant received 78% of its footfall. Adding another dinner promotion would put more pressure on the busiest part of the day.',
      ],
      [
        'A lunch offer with a testable goal',
        'I proposed an Express Lunch for the quieter afternoon hours. A short menu could make preparation predictable while giving customers a reason to visit earlier.',
        'For a pilot, I would compare lunch orders and gross profit on the same weekdays before and during the offer. I would also track dinner sales. A busier lunch shift is less useful if the same diners simply move their evening purchase to a discounted meal.',
      ],
      [
        'Why purchasing needed its own analysis',
        'Stock turnover and days of inventory outstanding gave me a second view of the business. The restaurant bought curd at eight times the rate it consumed it. The figures implied 224 days of inventory for a perishable ingredient, even as other items ran out.',
        'That estimate signals a mismatch between buying and usage. It does not tell us how long any single batch actually sat in storage. I recommended minimum and maximum stock levels by ingredient so purchasing decisions could account for both consumption and spoilage risk.',
      ],
      [
        'What the baskets suggested',
        'I paired menu engineering with basket analysis. Fewer than one in five orders included a starter. That made a targeted pairing with a main dish a practical experiment.',
        'I would compare the share of orders with a starter, average order value and contribution margin. The lunch menu, stock limits and meal bundles were recommendations from the analysis. Their impact would need to be measured in a live trial.',
      ],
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
