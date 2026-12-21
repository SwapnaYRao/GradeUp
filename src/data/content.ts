// Shared copy used across pages. Edit here and every page that uses it updates.

export const pillars = [
  {
    name: 'Discover' as const,
    slug: 'discover',
    scene: 'climb',
    question: 'What makes your business tick, and where are the opportunities?',
    promise: 'Understand the business, customers, audience and opportunities.',
    services: ['Research', 'Insights', 'Customer journey mapping', 'Experience audits', 'Business discovery'],
    example: 'A guest house owner who can’t see why direct bookings have dropped. We read the reviews, walk the booking path on a phone and look at what nearby places offer, then show where the biggest opportunity is.',
    outcomes: ['A clear picture of your customers and what they need', 'Opportunities ranked by the difference they’ll make', 'Decisions based on evidence, not guesswork'],
  },
  {
    name: 'Experience' as const,
    slug: 'experience',
    scene: 'journey',
    question: 'What is it really like to be your customer?',
    promise: 'Rethink how customers interact with the business and improve every touchpoint.',
    services: ['Customer experience strategy', 'Service design', 'Digital experience', 'Customer journeys', 'Immersive experiences'],
    example: 'A guest house where guests ring to ask the same five questions. We redesign the journey from booking to arrival, with a pre-arrival email and an arrivals page that answer them before they’re asked.',
    outcomes: ['Fewer lost bookings and enquiries', 'Fewer repetitive calls and emails', 'Customers who arrive already knowing what to expect'],
  },
  {
    name: 'Design' as const,
    slug: 'design',
    scene: 'design',
    question: 'What should they see, read and use?',
    promise: 'Turn insights into distinctive, useful and engaging visual and digital experiences.',
    services: ['Brand identity', 'UX/UI', 'Website design', 'Creative direction', 'Visual communication', 'Immersive digital design'],
    example: 'A charity whose website buries its impact. We restructure the site around the three things visitors come to do (get help, give, volunteer) and tell the impact story on the home page.',
    outcomes: ['A website that explains you in five seconds', 'A look that matches the quality of what you do', 'Pages your team can update themselves'],
  },
  {
    name: 'Growth' as const,
    slug: 'growth',
    scene: 'growth',
    question: 'How do more of the right people find you and come back?',
    promise: 'Use better experiences and meaningful marketing to help businesses attract, engage and retain customers.',
    services: ['Marketing strategy', 'Content', 'Campaigns', 'Digital visibility', 'Customer engagement', 'Conversion optimisation'],
    example: 'A café that is busy with locals and invisible to visitors. We fix its Google profile, photos and opening hours, and plan a simple monthly content rhythm the owner can keep up.',
    outcomes: ['More direct bookings and enquiries', 'Being found by visitors searching nearby', 'A content plan you can actually keep up'],
  },
];

export const climb = [
  { name: 'Understand', what: 'We walk your journey the way a customer does, on a phone, from first search to after the visit.', get: 'a journey map' },
  { name: 'Identify', what: 'We find where people hesitate, get lost or leave, and the opportunities hiding in plain sight.', get: 'a ranked list of opportunities' },
  { name: 'Design', what: 'We design the fix: pages, flows, messages, materials.', get: 'designs you can see and test' },
  { name: 'Improve', what: 'We build and launch it, or hand it to your team ready to go.', get: 'the improvement, live' },
  { name: 'Grow', what: 'We measure what changed and bring more people to the better experience.', get: 'before and after, and what next' },
];

export const swaps = [
  { we: 'A POV and a new café menu', you: 'coffee, and a room for our first meet-up' },
  { we: 'A refreshed website', you: 'photography for our portfolio' },
  { we: 'A charity website', you: 'a case study and permission to share it' },
  { we: 'A booking journey review', you: 'introductions to three local owners' },
];

export const povSections = [
  { name: 'What we noticed', text: 'One or two specific observations, with annotated screenshots or photos. We always start with something you do well.' },
  { name: "Through your customer's eyes", text: 'The moment written from your guest, visitor or donor’s point of view.' },
  { name: 'The opportunity', text: 'Why it matters, in plain commercial terms.' },
  { name: "What we'd do", text: 'The improvement we recommend, shown as a quick visual concept.' },
  { name: 'What it could be worth', text: 'A realistic, clearly labelled estimate. Never a promise.' },
  { name: 'How we can help', text: 'One suggested next step, and what it would involve.' },
];

