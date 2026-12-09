// Sample resumes. Good ones follow a classic one-page business-school CV layout
// (centred name + contact line, ruled caps headings, bold organisation left,
// "City, Country | Mmm YYYY – Mmm YYYY" right, bullets). Bad ones are bad on purpose.
export const GOOD = [
  {
    n: 'Ada Pixelworth', role: 'Lead Product Designer', contact: '+44 7700 900123 | ada.pixelworth@example.com | /in/adapixelworth',
    edu: [['University of the Arts London', 'London, UK | Sep 2012 – Jun 2015', 'BA (Hons) Interaction Design (First Class)', 'Thesis: Designing for interrupted attention in finance tools']],
    exp: [
      ['Ledgerly', 'London, UK | Mar 2021 – Present', 'Lead Product Designer', ['Run a 140-component design system in Figma; adoption grew from 2 squads to 11 in 18 months', 'Redesign the mobile app with 3 squads; support tickets fell 31% in the first quarter after launch', 'Coach 4 designers through weekly critiques and a shared research repository']],
      ['Parcelo', 'Manchester, UK | Jun 2017 – Feb 2021', 'Product Designer', ['Ran 60+ user research interviews with small-business sellers to map checkout drop-off', 'Shipped a checkout redesign, tested in ProtoPie prototypes first, that lifted conversion 18%']],
      ['Brightside Studio', 'London, UK | Jul 2015 – May 2017', 'Junior Designer', ['Designed onboarding flows for 6 client apps; ran usability tests on each before handover']]
    ],
    ach: [['Ledgerly Design Award', 'London, UK | Dec 2023', 'Awarded for the accessibility audit that brought core flows to WCAG 2.2 AA']],
    tech: 'Figma, ProtoPie, Maze, usability testing, design tokens, WCAG 2.2 audits, HTML and CSS', lang: 'English (native), Spanish (conversational)',
    int: ['Run a monthly design crit night for 40 local designers', 'Restore 1980s synthesisers; 3 working so far, 2 that hum ominously']
  },
  {
    n: 'Priya Shipwright', role: 'Staff Product Designer', contact: '+44 7700 900456 | priya.shipwright@example.com | /in/priyaships',
    edu: [['Loughborough University', 'Loughborough, UK | Sep 2010 – Jun 2014', 'BA (Hons) Industrial Design and Technology (First Class)', 'Placement year: Dyson, research and prototyping team']],
    exp: [
      ['Harbourline', 'London, UK | Jan 2020 – Present', 'Staff Product Designer', ['Lead design for route planning used by 9,000 delivery drivers; average delivery time down 14%', 'Co-lead the design system with engineering; 60% fewer one-off components in 2 years', 'Set up weekly user research with drivers and dispatchers; 120 sessions to date']],
      ['Coinjar', 'London, UK | Aug 2016 – Dec 2019', 'Senior Product Designer', ['Shipped 40 releases across savings and payments; prototyped every major flow in Framer', 'Cut identity-check abandonment 22% by redesigning document capture after usability tests']],
      ['Moneyhub', 'Bristol, UK | Jul 2014 – Jul 2016', 'Product Designer', ['Launched the first budgeting dashboard; 50,000 users in the first 6 months']]
    ],
    ach: [['Design Week Awards, shortlist', 'London, UK | Oct 2022', 'Shortlisted for driver app work in the Digital Product category']],
    tech: 'Figma, Framer, ProtoPie, research ops, SQL, roadmapping, service blueprints', lang: 'English (native), Hindi (fluent), Gujarati (conversational)',
    int: ['Mentor 3 career-switchers a year through a design charity', 'Sail dinghies badly but often']
  },
  {
    n: 'Grace Kerning', role: 'Design Systems Lead', contact: '+351 900 000 451 | grace.kerning@example.com | /in/gracekerning',
    edu: [['University of Reading', 'Reading, UK | Sep 2014 – Sep 2015', 'MA Typeface Design (Distinction)', 'Designed a 4-weight variable typeface for small-screen interfaces'], ['University of Brighton', 'Brighton, UK | Sep 2011 – Jun 2014', 'BA (Hons) Graphic Design (2:1)', '']],
    exp: [
      ['Glyphworks', 'Lisbon, Portugal | Apr 2020 – Present', 'Design Systems Lead', ['Shipped a token pipeline and type scale now used in 9 products; UI bugs logged against styling fell 40%', 'Write design system documentation read by 300 engineers a month', 'Run usability sessions on components with screen-reader users every quarter']],
      ['Serif & Co', 'London, UK | Oct 2015 – Mar 2020', 'Product Designer', ['Launched the editor redesign after 5 rounds of usability testing; weekly active editors up 26%', 'Prototyped text-layout tools in Figma and Framer for the writing team']]
    ],
    ach: [['Type Directors Club, certificate', 'New York, USA | 2019', 'Recognised for the Serif & Co interface typeface']],
    tech: 'Figma, design tokens, variable fonts, prototyping, accessibility, Storybook', lang: 'English (native), Portuguese (professional working)',
    int: ['Hand-kerned this CV', 'Collect letterpress wood type; 41 drawers and counting']
  },
  {
    n: 'Sam Okafor', role: 'Product Designer', contact: '+44 7700 900789 | sam.okafor@example.com | /in/samokafor',
    edu: [['University of Bath', 'Bath, UK | Sep 2011 – Jun 2014', 'BSc (Hons) Psychology (2:1)', 'Dissertation: Decision fatigue in clinical scheduling']],
    exp: [
      ['Mapletree Health', 'Bristol, UK | Feb 2018 – Mar 2024', 'Product Designer', ['Ran user research with 200 clinicians across 14 hospitals to redesign rota planning', 'Shipped a scheduling tool that saved ward nurses about 3 hours a week each', 'Built the first shared component library in Figma for 3 product teams']],
      ['Kettle', 'London, UK | Sep 2014 – Jan 2018', 'UX Designer', ['Launched the Kettle smart-home app to 80,000 users; app store rating rose from 3.1 to 4.6']]
    ],
    ach: [['NHS Digital Hackathon, winner', 'Leeds, UK | May 2021', 'Prototyped a shift-swap service in 48 hours, later piloted by 2 trusts']],
    tech: 'Figma, user research, service design, prototyping, survey design', lang: 'English (native), Yoruba (conversational)',
    int: ['Coach an under-12s football team', 'Following up on this application since 2019, politely']
  },
  {
    n: "Robert'); DROP TABLE Candidates;--", role: 'Product Designer (goes by Bobby)', contact: '+44 7700 900321 | bobby.tables@example.com | /in/bobbytables',
    edu: [['University of Edinburgh', 'Edinburgh, UK | Sep 2012 – Jun 2016', 'BSc (Hons) Computer Science (First Class)', 'Prize for best final-year human-computer interaction project']],
    exp: [
      ['Tablesaw', 'Edinburgh, UK | May 2019 – Present', 'Product Designer', ['Shipped onboarding that raised activation 22%; prototyped every step in Framer before build', 'Pair with engineers on React components for the design system']],
      ['Querylabs', 'Glasgow, UK | Aug 2016 – Apr 2019', 'Design Engineer', ['Contributed 30 components to the design system; launched a query builder used by 4,000 analysts']]
    ],
    ach: [['Data Protection Officer\'s commendation', 'Edinburgh, UK | 2022', 'For "teaching the whole company about input sanitisation, involuntarily"']],
    tech: 'Figma, Framer, React, TypeScript, SQL (sanitised), usability testing', lang: 'English (native)',
    int: ['Volunteer at a code club for teenagers', 'Mum insists the name was not a prank']
  }
];

export const BAD = [
  {
    n: 'Chad Synergy', look: 'chad',
    html: `<div class="chad"><h2>CHAD SYNERGY</h2><p class="sub">Visionary Design Rockstar &amp; Growth Ninja &amp; Thought Leader</p>
<p>Disruptive thought leader living at the intersection of synergy and momentum. I do not design products. I design MOVEMENTS.</p>
<h3>~ My Journey ~</h3><p><b>Chief Vibes Officer</b>, Synergex (2023 to 2023, 4 amazing months)<br>Leveraged paradigms. Aligned verticals. Circled several backs.</p>
<p><b>Founder &amp; CEO &amp; CTO &amp; Janitor</b>, Chad Ventures (stealth, pre-idea)<br>Raised awareness. Did not raise money.</p>
<h3>~ Superpowers ~</h3><p>Leadership &#9733; Rockstar energy &#9733; Web3 &#9733; Web4 &#9733; Opened Figma once</p>
<h3>~ Education ~</h3><p>Self-taught (YouTube at 1.5x speed)</p><p class="ref">References: my mum, my other mum, my gym</p></div>`
  },
  {
    n: 'Your Name Here', look: 'template',
    html: `<div class="tpl"><h2>Your Name Here</h2><p>Job Title | City, Country | email@example.com | 555-0100</p>
<h3>Objective</h3><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Results-driven professional with a passion for replacing this text before sending.</p>
<h3>Experience</h3><p><b>Job Title</b>, Company Name, 20XX to Present</p><ul><li>Responsibility one.</li><li>Responsibility two.</li><li>Achievement that increased something by X percent.</li></ul>
<p><b>Job Title</b>, Previous Company, 20XX to 20XX</p><ul><li>Sed do eiusmod tempor incididunt ut labore.</li></ul>
<h3>Skills</h3><p>Skill, Skill, Skill, Microsoft Word (evidently)</p><h3>Education</h3><p>University of Template, Degree in Subject</p></div>`
  },
  {
    n: 'Max Overqualified', look: 'wall',
    html: `<div class="wall"><h2>DR DR DR MAX OVERQUALIFIED, PhD, PhD, PhD, FRSA, MBE (pending), Esq.</h2><p><i>Applying for: Junior Designer</i></p>
<p>Three PhDs, two Nobel nominations (self-nominated) and one Figma licence. Ready to learn from the ground up, starting with your ground. Professor of Everything at the Institute of Advanced Advancement, 2004 to now: published 212 papers, 3 of them on button padding, supervised 40 doctoral students, two of whom still speak to me. Visiting Genius at the CERN cafeteria, 2001 to 2004: collided some particles, recommended a better tray return flow, was asked to leave the tray return flow. Skills: quantum UX, Latin, Ancient Greek, Figma, interpretive spreadsheet dance, competitive crossword setting, 14 programming languages, 3 of them invented by me. Publications (selected, 1 of 212): "On the Ontology of the Hamburger Menu", Journal of Things, 2011. Awards: too many to list, see Appendix F.</p>
<p class="pg">Page 1 of 14</p></div>`
  },
  {
    n: 'Kevin Thoughtleader', look: 'linkedin',
    html: `<div class="li"><div class="lihead"><span class="liav">KT</span><div><b>Kevin Thoughtleader</b><br><small>Design Guru | LinkedIn Top Voice | Open to Work | Open to Vibes</small></div></div>
<p>I'm humbled to announce I'm applying for this role.</p><p>3 years ago I couldn't spell UX.</p><p>Today? I still can't.</p><p>But here's what my toddler taught me about B2B SaaS:</p>
<p>1. Ask why.<br>2. Ask why again.<br>3. Nap.</p><p>Posted 1,204 times. Made the logo bigger, many times.</p><p>Agree?</p><p class="tags">#hiring #passion #guru #grateful #rockstar</p>
<p class="li-r">&#128077; 4 reactions &middot; 1 comment (mine)</p></div>`
  },
  {
    n: 'Mittens', look: 'cat',
    html: `<div class="cat"><h2>MITTENS</h2><p class="sub">Senior Keyboard Walker (the intern's cat)</p><div class="stain"></div>
<p><b>EXPERIENCE</b><br>Office Cat, this office, 2022 to now. Sat on over 3,000 important documents. Reduced meeting attendance by 100% by lying on the mute button. Knocked 400 pens off desks. Launched a mug off a shelf with real velocity.</p>
<p><b>SKILLS</b><br>Napping. Staring at walls. Prototyping (boxes). Zero meetings.</p><p>jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj;;;;;;;;</p><p><b>EDUCATION</b><br>Street smart</p></div>`
  },
  {
    n: 'Dev Null', look: 'term',
    html: `<div class="term"><p>$ cat resume.txt</p><p>NAME: Dev Null</p><p>ROLE: Product Designer</p><p>PORTFOLIO: password protected</p><p>PASSWORD: in the portfolio</p>
<p>EXPERIENCE:<br>&nbsp; Voidworks, 2019 to now: redesigned the error states. Users enjoy them 12% more.<br>&nbsp; Blackhole Inc, 2017 to 2019: things went in, nothing came back.</p>
<p>SKILLS: Figma, empty states, existential dread</p><p>ERROR 404: education not found</p><p>$ <span class="cur">_</span></p></div>`
  },
  {
    n: 'Jordan Figmaster', look: 'bars',
    html: `<div class="bars"><h2>Jordan Figmaster</h2><p class="sub">Product Designer &middot; 14 years of Figma experience (Figma launched in 2016)</p>
<h3>Skills</h3>
<div class="bar"><span>Figma</span><i style="--w:100%"></i><em>110%</em></div><div class="bar"><span>Design system</span><i style="--w:90%"></i><em>9/10</em></div>
<div class="bar"><span>Teamwork</span><i style="--w:60%"></i><em>3 stars</em></div><div class="bar"><span>Humility</span><i style="--w:100%"></i><em>best in class</em></div><div class="bar"><span>Microsoft Paint</span><i style="--w:72%"></i><em>72</em></div>
<h3>Experience</h3><p>Brightfold, 2018 to now: owns the design system file nobody else dares open. Prototypes everything twice.</p><p>Peachy, 2015 to 2018: mostly Sketch. Do not tell anyone.</p></div>`
  }
];
