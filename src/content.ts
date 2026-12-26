// Every fact on the site lives here. Empty links are not rendered.
export const profile = {
  name: 'Sheikh Abdullah',
  login: 'Sheikhabdullah02',
  github: 'https://github.com/Sheikhabdullah02',
  linkedin: '',
  email: '',
}

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'tools', label: 'Tools' },
  { id: 'projects', label: 'Projects' },
  { id: 'github', label: 'GitHub' },
  { id: 'contact', label: 'Contact' },
] as const

export const path = [
  { verb: 'Measure', fields: ['Internet of Things', 'Industrial automation'], text: 'Sensors and machines turn the physical world into data.' },
  { verb: 'Move', fields: ['Software development', 'Cloud computing'], text: 'Software and cloud systems carry that data where it is needed.' },
  { verb: 'Learn', fields: ['Data analytics', 'Machine learning', 'Artificial intelligence'], text: 'Models find the pattern inside the noise.' },
  { verb: 'Protect', fields: ['Cybersecurity'], text: 'Security keeps the whole path trustworthy.' },
]

export const channels = [
  { name: 'Programming languages', tools: ['Python', 'C++', 'C#', 'SQL', 'MATLAB', 'Java', 'JavaScript', 'TypeScript', 'PHP'] },
  { name: 'Data and AI', tools: ['Machine learning', 'scikit-learn', 'XGBoost', 'TensorFlow', 'pandas', 'PySpark', 'Tableau', 'PostgreSQL', 'Excel'] },
  { name: 'Cloud and infrastructure', tools: ['Linux', 'Docker', 'Azure', 'Railway'] },
  { name: 'Security and networks', tools: ['Cisco Packet Tracer', 'Snort', 'Hydra', 'SQLMap'] },
  { name: 'IoT and circuits', tools: ['Arduino', 'ESP32', 'Simulink', 'Ansys HFSS', 'Multisim'] },
  { name: 'Development tools', tools: ['React', 'Node.js', 'MySQL', 'Git', 'GitHub'] },
  { name: 'Project management', tools: ['Jira', 'Trello', 'MS Project'] },
] as { name: string; tools: string[] }[]

export type Status = 'Completed' | 'In progress' | 'Research' | 'Prototype' | 'Private code'

export type Project = {
  title: string
  what: string
  status: Status
  summary: string
  stack: string[]
  /** Repository name. Linked once the daily build finds it public on GitHub. */
  repo?: string
  /** A live version people can open. */
  live?: string
  /** A real figure or screenshot in public/. Without one, a drawing is shown. */
  image?: { src: string; alt: string; caption: string; width: number; height: number }
}

export const projects: Project[] = [
  {
    title: 'Socratide',
    what: 'Python tutor that hints first',
    status: 'Completed',
    repo: 'socratide',
    summary: 'Answers questions about your notes with a nudge, then a stronger hint, and always names the section it came from. When the notes do not cover something, it says so. Built with AI assistance and checked by 152 tests.',
    stack: ['Python', 'JavaScript'],
    image: { src: './projects/socratide.webp', width: 1280, height: 800, alt: 'The tutor answers a question about for loops with a first hint and a link to its source.', caption: 'The tutor giving a first hint' },
  },
  {
    title: 'Clausewright',
    what: 'Policy answers with proof',
    status: 'Completed',
    repo: 'clausewright',
    summary: 'Answers questions about policy documents, and every sentence points to its clause. On 34 hand-labelled questions, the right clause was in the top three 96% of the time. Built with AI assistance.',
    stack: ['Python', 'BM25 search', 'Gemini'],
    image: { src: './projects/clausewright.webp', width: 1280, height: 800, alt: 'A policy question answered in short sentences, each with a numbered link to its clause.', caption: 'An answer linked to its clauses' },
  },
  {
    title: 'Proofreel',
    what: 'Video summaries you can check',
    status: 'Completed',
    repo: 'proofreel',
    summary: 'Summarises a video and checks every key point against the words that were actually said. Unsupported statements are rejected and listed. Built with AI assistance and checked by 143 tests.',
    stack: ['Python', 'Streamlit'],
    image: { src: './projects/proofreel.webp', width: 1280, height: 800, alt: 'Key points from a transcript, each with a timestamp and a strong support label.', caption: 'Key points with their evidence' },
  },
  {
    title: 'Ripplecortex',
    what: 'Brain ripples in epilepsy',
    status: 'Research',
    repo: 'ripplecortex',
    summary: 'Cleans sleep EEG from 30 patients in a public dataset, finds fast 80 to 250 Hz ripples and compares two types of epilepsy. Ripples looked more frequent in the focal group, but the difference was not statistically significant.',
    stack: ['MATLAB', 'EEGLAB'],
    image: { src: './projects/eeg-ripple-map.webp', width: 1280, height: 640, alt: 'Two scalp maps of ripple rate. Focal epilepsy is warmer overall, strongest at the front left. Generalized epilepsy is cooler, with one peak in the centre.', caption: 'Ripple rate across the scalp. Focal on the left, generalized on the right' },
  },
  {
    title: 'Glucosentinel',
    what: 'Diabetes risk models',
    status: 'Completed',
    repo: 'glucosentinel',
    summary: 'Repairs messy patient measurements, then compares Random Forest with XGBoost on patients neither has seen. On 154 test patients, ROC AUC was 0.83 and 0.85. Built with AI assistance.',
    stack: ['Python', 'scikit-learn', 'XGBoost'],
    image: { src: './projects/diabetes-precision-recall.webp', width: 859, height: 716, alt: 'Precision-recall curves. XGBoost has average precision 0.773 and Random Forest 0.696, against a baseline of 0.35.', caption: 'Precision against recall on the test patients' },
  },
  {
    title: 'Mirrorbeat',
    what: 'Why a 99% score was wrong',
    status: 'Completed',
    repo: 'mirrorbeat',
    summary: 'A popular heart disease file makes a model look 99.5% accurate. The file repeats the same patients: only 302 of its 1,025 rows are different people. Count each patient once and the score drops to 82%.',
    stack: ['Python', 'scikit-learn'],
    image: { src: './projects/mirrorbeat.webp', width: 1200, height: 630, alt: 'Bar chart of six models. Scores near 99% with repeated patients fall to between 73% and 83% when each patient is counted once.', caption: 'Scores with and without the repeats' },
  },
  {
    title: 'Exitlume',
    what: 'Why staff are leaving',
    status: 'Completed',
    repo: 'exitlume',
    summary: 'A Tableau dashboard on 1,455 employees, of whom 19.3% left in a year. People working overtime left three times as often as those who did not.',
    stack: ['Tableau'],
    image: { src: './projects/exitlume.webp', width: 1280, height: 800, alt: 'Staff turnover dashboard with headline numbers and charts by department, overtime, job role, age, time at the company and satisfaction.', caption: 'The dashboard' },
  },
  {
    title: 'Intruvane',
    what: 'Rules plus AI for intrusions',
    status: 'Research',
    repo: 'intruvane',
    summary: 'Tests whether Snort alerts improve a machine learning model on 91,830 network connections. They did not: the model alone scored best, and a careless mix raised false alarms from 3% to 64%.',
    stack: ['Python', 'XGBoost', 'Snort'],
    image: { src: './projects/intruvane.webp', width: 1186, height: 1408, alt: 'Bar chart of the network measurements the model relies on most. Packet length and window size lead.', caption: 'What the model looks at' },
  },
  {
    title: 'Meshwright',
    what: 'Cisco networks and IoT',
    status: 'In progress',
    repo: 'meshwright',
    summary: 'Three Cisco Packet Tracer designs: a smart home that reacts to smoke and movement, a smoke alarm, and an office network split by department. The office setup is written but not yet run in Packet Tracer.',
    stack: ['Cisco Packet Tracer', 'VLANs', 'IoT'],
    image: { src: './projects/meshwright.webp', width: 913, height: 606, alt: 'Packet Tracer drawing of a smart home. Lamps, a siren, a webcam, a thermostat and other devices connect to one gateway.', caption: 'The smart home in Packet Tracer' },
  },
  {
    title: 'Crestfall',
    what: 'A rally car over a crest',
    status: 'Completed',
    repo: 'crestfall',
    summary: 'A MATLAB model of a car leaving the ground at 120 km/h, used to choose its suspension. The chosen settings cut the highest pitch by 79% and soften the rear landing by 16%.',
    stack: ['MATLAB'],
    image: { src: './projects/crestfall.webp', width: 1170, height: 806, alt: 'Two line charts over four seconds. With the chosen suspension the car pitches far less and its rear tyre lands with less force.', caption: 'Default and chosen suspension' },
  },
  {
    title: 'Garment care app',
    what: 'Loyalty for repairing clothes',
    status: 'Prototype',
    summary: 'A loyalty app concept for a sustainable fashion label. Customers earn access to events by registering, repairing and reselling clothes, not by spending more.',
    stack: ['Base44'],
    live: 'https://saha-circle-care.base44.app/',
    image: { src: './projects/circle-app-screens.webp', width: 1280, height: 384, alt: 'Five phone screens: home with points and tier, tag scan, repair booking, resale listing and rewards.', caption: 'Five screens from the prototype' },
  },
  {
    title: 'Na La Yuk Clothing',
    what: 'Design your own streetwear',
    status: 'Prototype',
    summary: 'A shop prototype for streetwear inspired by Pakistani and South Asian craft. Customers pick a piece, then choose its colour, words, pattern and trim, and see the design before adding it to the cart.',
    stack: [],
    image: { src: './projects/streetwear.webp', width: 695, height: 763, alt: 'The customiser: a grey hoodie with a design label beside choices of colour, text, pattern, trim and size.', caption: 'Choosing a design in the customiser' },
  },
  {
    title: 'Odoo KPI engine',
    what: 'Business figures on schedule',
    status: 'Private code',
    summary: 'An Odoo 17 module that calculates sales, stock and invoicing KPIs on a schedule, works out which figures depend on others, and stores snapshots for a dashboard to read.',
    stack: ['Python', 'PostgreSQL', 'JavaScript', 'Odoo'],
  },
]

/** Smaller repositories by area: name, then one line on what it does or found. */
export const more: { area: string; repos: [string, string][] }[] = [
  { area: 'Data and AI', repos: [
    ['foldatlas', 'Origami patterns turned into clean data for AI, in progress'],
    ['cartomancer', 'A Spark pipeline over 2.76 million shop events'],
    ['numeralith', 'Reading house numbers in street photos'],
    ['joulethrift', 'The energy cost of training six image models'],
    ['affectometer', 'How well Llama 3 reads emotions across five languages'],
    ['reelverdict', 'Film reviews: a classic model against two neural networks'],
    ['sextant', 'Six famous datasets and what a quick look gets wrong'],
    ['marginalia', 'What the settings of a support vector machine change'],
    ['motorvouch', 'Predicting which cars a buyer would accept'],
    ['tiltscape', 'Whether altered photos help a small image network'],
    ['cardiokin', 'Heart disease predictions from similar patients'],
    ['ionowarden', 'Telling useful radar echoes from useless ones'],
  ] },
  { area: 'Security and networks', repos: [
    ['palisentry', 'Finds and blocks known threats on Linux, with undo'],
    ['fiduciward', 'Guardrails for a chatbot at a bank'],
    ['wardencraft', 'Safe sign-in, password-guessing alerts and file checks'],
    ['breachwright', 'Two web attacks, their fixes and tests that prove both'],
    ['ironquill', 'A vulnerable PHP blog rebuilt securely in Laravel'],
    ['packetarium', 'Ten attack detectors compared, where the simple one won'],
  ] },
  { area: 'MATLAB and engineering', repos: [
    ['siftwave', 'Digital filters designed in MATLAB and run in C'],
    ['crosstide', 'How two radios disturb each other'],
    ['voltreserve', 'Batteries for a car, a solar home and backup power'],
    ['gridloom', 'Finds and fixes weak spots in a power network'],
    ['fulgurguard', 'Lightning protection for solar power, in progress'],
    ['resonaforge', 'A 2.5 GHz antenna and an oscillator'],
    ['terravolt', 'A home energy meter and a self-watering system, in progress'],
    ['strataforge', 'Which 3D-print setting makes a part stronger'],
  ] },
  { area: 'Software, cloud and business', repos: [
    ['slotsmith', 'A Java booking system for a leisure centre'],
    ['weftmarket', 'A clothes shop with accounts, stock and staff pages'],
    ['courtlore', 'A basketball league site with teams, players and results'],
    ['nodeweaver', 'Three Azure machines working as one computer'],
    ['ledgersmith', 'Excel models and schedules for business decisions'],
    ['yarraledger', 'What really drives house prices in Melbourne'],
    ['tariffquake', 'The FTSE 100 through the April 2025 tariff shock'],
    ['hearthcount', 'A town census turned into planning facts'],
  ] },
]
