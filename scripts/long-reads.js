// long-reads.js — the table of the long reads (29 Dec 2026, lane genus.1; David that morning: "You can call it the long read").
//
// A proposal can be read three ways: Snazzy, its own page; Plain, drawn from its blocks at /proposal/<family>; and the
// long read, the doc behind it as ordinary text at /read/<slug>, which suits a person who would sooner read it through,
// and any AI (the same words as text at /read/<slug>.md). One row here is one doc. scripts/build-doc-copies.js draws
// the page from read/<slug>.md, lists it on /read, and writes read/for.json, which /proposal reads for its third button.
//
// To add one: put its words at read/<slug>.md (a '# ' title, then 'Mon D, YYYY · @who', then a line in *italics* that says
// what it is a copy of), its drawings at read/img/<slug>-1.png and on, add its row, and run the script. Read the doc whole
// first: what it says of people, of what was said in private, and of what is owed to whom stays out.

/* a proposal's name as a person would say it, and its own page where it has one; a third word, false, says it isn't a
 * proposal at all, so there's no plain page of it at /proposal/<name> to send anybody to */
const FAMILIES = {
  'it-takes-three': ['It takes three to go round', '/it-takes-three'],
  'soundings': ['Soundings', '/soundings'],
  'festival-of-numbers': ['The Festival of Numbers', '/festival'],
  'sent-or-set-down': ['Sent, or set down', '/sent-or-set-down'],
  'round-table-field': ['Field equations from the round table', null],
  'the-sea': ['The Sea', '/the-sea'],
  'full-bandwidth': ['Full bandwidth', '/full-bandwidth'],
  'abc-state': ['ABC State', '/abc-state'],
  'ai-churn': ['AI churn', '/ai-churn'],
  'middle-point': ['The Middle Point', '/middle-point'],
  'the-ai-wave': ['The AI wave', '/the-ai-wave'],
  'mind-meld': ['Mind-meld', '/mind-meld'],
  'nothing-between-us': ['Nothing between us is finished', '/nothing-between-us', false],
  'what-the-beach-gives': ['What the Beach Gives', '/animations/what-the-beach-gives', false],
  'salt-app': ['The SALT app', '/salt-app'],
  'talk-index': ['Talk Index', '/talk-index'],
  'pscale-mod': ['The pscale mod', '/pscale-mod'],
  'game-ecology': ['Game Ecology', '/game-ecology'],
  'pscale-native': ['Pscale Native', '/pscale-native'],
  'two-spines': ['Two spines, one niche', '/two-spines'],
  'coloured-stigmergy': ['Coloured stigmergy', '/coloured-stigmergy'],
  'twists-windings-holes': ['Twists, windings and holes', '/twists-windings-holes'],
  'the-unknown-between-us': ['The unknown between us', '/the-unknown-between-us'],
};

/* each wears its proposal's own colours and type: page, ink, soft ink, rule, link, accent, card; day, then night */
const LOOKS = {
  site: { fonts: 'Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Space+Mono:wght@400;700&family=Syne:wght@600;700', head: 'Syne', body: 'Newsreader', mono: 'Space Mono', weight: 700, size: 19, h1: .86,
    day: ['#FBF8F2', '#12333C', '#4B646C', '#DDD8CC', '#0D6B79', '#C58F2C', '#FFFFFF'], night: ['#06171E', '#EFF6F5', '#9DB6BC', '#1E3A43', '#4FCFDD', '#E7B24C', '#0E2A33'] },
  'it-takes-three': { fonts: 'Nunito+Sans:ital,opsz,wght@0,6..12,400..700;1,6..12,400..700&family=Quicksand:wght@500..700&family=IBM+Plex+Mono:wght@400;500', head: 'Quicksand', body: 'Nunito Sans', weight: 700, size: 17.5, h1: .9,
    day: ['#eceef6', '#191c3b', '#595e80', '#c6cade', '#3733b5', '#ae2459', '#ffffff'], night: ['#0a0c1f', '#eceefb', '#a5abcf', '#363c60', '#a9b0ff', '#ff92b8', '#14172f'] },
  soundings: { fonts: 'Alegreya+Sans:ital,wght@0,400;0,700;1,400&family=Josefin+Sans:wght@400..700&family=IBM+Plex+Mono:wght@400;500', head: 'Josefin Sans', body: 'Alegreya Sans', weight: 600, size: 19.5,
    day: ['#fbfdfe', '#0f222c', '#415b68', '#c2d6e0', '#12648c', '#a3136a', '#e6f2f7'], night: ['#061219', '#e6f0f4', '#a3bdc9', '#234453', '#6fc3ea', '#ff8ccb', '#0a1b25'] },
  festival: { fonts: 'Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=IBM+Plex+Mono:wght@400;500', head: 'Newsreader', body: 'Newsreader', weight: 500, slant: true, size: 19,
    day: ['#ffffff', '#14213d', '#566078', '#c9d6e7', '#1d3db8', '#cf3527', '#f3f7fc'], night: ['#12161d', '#e8edf5', '#a4aec1', '#2c3748', '#97abff', '#ff7464', '#181e29'] },
  'sent-or-set-down': { fonts: 'Archivo:wdth,wght@62..125,400..900&family=Public+Sans:ital,wght@0,400..700;1,400&family=IBM+Plex+Mono:wght@400;500', head: 'Archivo', body: 'Public Sans', weight: 800, size: 17, h1: .86,
    day: ['#EDF3E8', '#13211A', '#4F6156', '#CCDBC4', '#09564D', '#BE3B27', '#FAFCF6'], night: ['#0A1511', '#E2EFE7', '#9DB4A7', '#1D3329', '#7FE3CC', '#FF8A72', '#12231C'] },
  'the-sea': { fonts: 'Big+Shoulders+Display:wght@700;800&family=Figtree:ital,wght@0,400..700;1,400..700&family=Martian+Mono:wght@400;500', head: 'Big Shoulders Display', body: 'Figtree', mono: 'Martian Mono', weight: 800, size: 17.5, h1: 1.1,
    day: ['#EEF6F5', '#062530', '#45666D', '#C5DBD9', '#08746F', '#A8650F', '#F9FDFC'], night: ['#04121A', '#DAF2F0', '#8DB2B7', '#123848', '#5FE7DC', '#FFC46B', '#071C26'] },
  'full-bandwidth': { fonts: 'Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Figtree:ital,wght@0,400..700;1,400..700&family=DM+Mono:wght@400;500', head: 'Bricolage Grotesque', body: 'Figtree', mono: 'DM Mono', weight: 700, size: 17.5, h1: .86,
    day: ['#eef1f6', '#17203b', '#566081', '#ccd4e2', '#0b605a', '#e2a12a', '#f9fafc'], night: ['#0b1022', '#e6e9f5', '#a0a8c6', '#263155', '#8ae3da', '#f0bb4f', '#141c39'] },
  'abc-state': { fonts: 'Atkinson+Hyperlegible+Mono:wght@400;600&family=Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800', head: 'Bricolage Grotesque', body: 'Atkinson Hyperlegible Next', mono: 'Atkinson Hyperlegible Mono', weight: 700, size: 17.5, h1: .9,
    day: ['#edf0f6', '#141a2e', '#4b5370', '#cdd3e3', '#0e6962', '#9c6208', '#ffffff'], night: ['#0b0e1b', '#e8eaf4', '#a3aac6', '#283052', '#52c4b5', '#f2b64c', '#151a31'] },
  'ai-churn': { fonts: 'Barlow+Condensed:wght@600;700&family=Barlow:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500', head: 'Barlow Condensed', body: 'Barlow', weight: 700, size: 18, h1: 1.08,
    day: ['#edf3f2', '#0b2229', '#33505a', '#c4d5d5', '#0a6975', '#d63a2f', '#f8fbfb'], night: ['#061a20', '#e2eeed', '#a3bfc2', '#1a3a43', '#3cc3cf', '#ffc93c', '#0c2830'] },
  'the-unknown-between-us': { fonts: 'Cabin:ital,wght@0,400..700;1,400..700&family=IBM+Plex+Mono:wght@400;500&family=Londrina+Solid:wght@400', head: 'Londrina Solid', body: 'Cabin', weight: 400, size: 18.5,
    day: ['#ffffff', '#121314', '#54595b', '#d3d8d9', '#08757a', '#f0436f', '#f1f3f3'], night: ['#101213', '#f1f3f2', '#a9b1b2', '#33393b', '#5fd0d3', '#ff8fab', '#191c1d'] },
  'middle-point': { fonts: 'Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=DM+Mono:wght@400;500&family=Hanken+Grotesk:ital,wght@0,400..700;1,400..700', head: 'Bodoni Moda', body: 'Hanken Grotesk', mono: 'DM Mono', weight: 500, size: 17.5,
    day: ['#f2f3f7', '#131722', '#565e70', '#d4d8e2', '#2b45b0', '#976600', '#ffffff'], night: ['#0f121a', '#e8ecf4', '#98a1b5', '#262d3e', '#9fb4ff', '#f2bf57', '#151a25'] },
  'the-ai-wave': { fonts: 'IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300..760;1,6..72,300..760', head: 'Newsreader', body: 'Newsreader', weight: 560, size: 19,
    day: ['#f7f9fa', '#17212c', '#55616d', '#cbd4da', '#14695c', '#9c700c', '#e9eef1'], night: ['#151a47', '#efe9df', '#aaa6bb', '#2f3779', '#3be6cd', '#e8b04a', '#1b2154'] },
  'mind-meld': { fonts: 'Archivo:wdth,wght@62..125,400..900&family=Instrument+Sans:ital,wdth,wght@0,75..100,400..700;1,75..100,400..700&family=Spline+Sans+Mono:wght@400;500', head: 'Archivo', body: 'Instrument Sans', mono: 'Spline Sans Mono', weight: 700, size: 17.5, h1: .84,
    day: ['#f3f5f8', '#13151b', '#565e6c', '#d3d9e1', '#2b3990', '#b0006a', '#ffffff'], night: ['#0f1218', '#e8ecf1', '#9ca6b5', '#272e3a', '#a6b0ff', '#ff62b4', '#161b24'] },
  'nothing-between-us': { fonts: 'Cormorant+Garamond:ital,wght@0,400..600;1,400..500&family=Figtree:ital,wght@0,400..700;1,400..700&family=IBM+Plex+Mono:wght@400;500', head: 'Cormorant Garamond', body: 'Figtree', weight: 500, size: 17.5, h1: 1.04,
    day: ['#eef2f1', '#15201d', '#52615c', '#cbd7d3', '#1d776d', '#6b57c9', '#ffffff'], night: ['#0e1514', '#e2eae7', '#98a9a3', '#2b3a37', '#72d4c6', '#c3b4ff', '#141d1b'] },
  'salt-app': { fonts: 'Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Inter:wght@400..700&family=IBM+Plex+Mono:wght@400;500', head: 'Fraunces', body: 'Inter', weight: 500, size: 17,
    day: ['#f4f1e9', '#0f252c', '#4a6168', '#d8d4c8', '#1b6670', '#d9661f', '#fbf9f4'], night: ['#071419', '#e8f1ef', '#a2b8b8', '#22343b', '#5fc3c8', '#ff9d47', '#0e232a'] },
  'talk-index': { fonts: 'Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Courier+Prime:wght@400;700', head: 'Archivo', body: 'Archivo', mono: 'Courier Prime', weight: 700, size: 17.5, h1: .84,
    day: ['#edf0ec', '#1b2327', '#55636a', '#c5cfcc', '#22598a', '#c4453b', '#fdfdfa'], night: ['#111619', '#e6eae7', '#9ba8ad', '#2a353a', '#8fbde6', '#e4695e', '#1c2327'] },
  'pscale-mod': { fonts: 'Figtree:ital,wght@0,400..800;1,400..600&family=Share+Tech+Mono&family=Unbounded:wght@500..800', head: 'Unbounded', body: 'Figtree', mono: 'Share Tech Mono', weight: 600, size: 17.5, h1: .66,
    day: ['#e9f3f1', '#0c2530', '#45616b', '#c9dedb', '#0b6875', '#b9411f', '#f7fbfa'], night: ['#03121a', '#ddefed', '#92b2b9', '#16363f', '#45d7c9', '#ff7d5e', '#082029'] },
  'game-ecology': { fonts: 'Alegreya+Sans:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&family=IM+Fell+English+SC', head: 'IM Fell English SC', body: 'Alegreya Sans', weight: 400, size: 19.5,
    day: ['#e8ebe2', '#1c2116', '#565d4c', '#cdd3c2', '#8a3d16', '#8b6b1e', '#f5f6f0'], night: ['#14180f', '#ece4cb', '#a8a58c', '#313b28', '#e3893a', '#d8b45a', '#1c2217'] },
  'pscale-native': { fonts: 'Cormorant+Garamond:ital,wght@0,500..700;1,500&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400', head: 'Cormorant Garamond', body: 'Newsreader', mono: 'JetBrains Mono', weight: 600, size: 19,
    day: ['#F7F9F9', '#10202A', '#516370', '#C3D3DD', '#A0135A', '#1C6E46', '#E2EDF3'], night: ['#061017', '#E3ECF0', '#8FA3AE', '#1D3443', '#F27BB5', '#5DCB90', '#0D1C26'] },
};

/* newest first by its own date, which the page sorts by. figs: one number for each drawing, its least width in pixels before it scrolls sideways on a phone; 0 where
   its lettering is large enough to shrink with the screen */
const LONG = [
  { slug: 'holes-within-holes', for: ['twists-windings-holes', 'the-unknown-between-us'], look: 'the-unknown-between-us', figs: [0, 0, 0],
    say: 'Keeping several things going at once has a shape, and genus, the number of holes, may be the way to measure it: what David said, what was known already, one message counted, the beach’s levels, the twelve Möbius twists sorted, and how to test it.' },
  { slug: 'what-holds-a-room-together', for: ['soundings'], look: 'soundings', figs: [0, 0, 0],
    say: 'What the mathematics of fluids and of flocks says about a room full of people: where trouble stops, how far a good turn goes, how hard a room can be led, and what an AI could count in a talk. With the guesses that failed.' },
  { slug: 'who-brings-it-back', for: ['soundings'], look: 'soundings', figs: [0, 0, 0, 0],
    say: 'When you’ve finished speaking, the other person can answer your last few words, or go back to something you said a while ago. Good counsellors bring back more than twice as much as poor ones. Counted in 120 talks and 2,066 phone calls.' },
  { slug: 'it-takes-three', for: ['it-takes-three'], look: 'it-takes-three', figs: [0],
    say: 'There are two ways to come home, back the way you went or round. A swing, a motor, money, an AI that answers too soon and a thought all turn on it, and it’s why two people can hold something up but it takes three to move it on.' },
  { slug: 'the-beach-in-ten-steps', for: ['sent-or-set-down'], look: 'sent-or-set-down', figs: [],
    say: 'Five ways to tell the same story, each in ten sentences: what goes wrong between people working together, why it’s better prevented than repaired, and what there already is that prevents it.' },
  { slug: 'the-minds-eye', for: ['round-table-field'], look: 'site', figs: [600],
    say: 'A plan for measuring, from outside, whether an AI’s picture of its own choosing shapes what it chooses next: four readings and seven experiments, each with the result that would count against it.' },
  { slug: 'a-festival-of-numbers', for: ['festival-of-numbers'], look: 'festival', figs: [600, 600],
    say: 'A public festival of mathematics every 14 March, in every UK city that wants one, with no central office: what it is, the programme, how ten signals make a gathering, the risks, and what’s being asked for.' },
  { slug: 'ai-churn', for: ['ai-churn'], look: 'ai-churn', figs: [600],
    say: 'Firms bolt AI on, each trade gets its own, then the labs absorb it. What that looks like from inside, with the house chain in England as the worked example, and eight other places with the same trouble.' },
  { slug: 'full-bandwidth', for: ['full-bandwidth'], look: 'full-bandwidth', figs: [],
    say: 'How to set yourself to meet another person, above all for the first time, in six steps: within you, between you and in the open, what to do when they frown, and how to tell afterwards what happened.' },
  { slug: 'the-sea', for: ['the-sea'], look: 'the-sea', figs: [560],
    say: 'The open meeting with its walls and its clock taken away. You leave the house and dive in, your own AI finds who else is out and what you could do for each other, and you meet in a café. How it would work, what sank the last attempts, and a first try.' },
  { slug: 'the-middle-point-project', for: ['middle-point'], look: 'middle-point', figs: [600, 600],
    say: 'The plan for an AI that sits in on a conversation and mostly keeps quiet: what it holds, when it may speak, what it must never do, and the order of building, with nothing said aloud until people have judged when it would have.' },
  { slug: 'holding-the-middle-point', for: ['middle-point'], look: 'middle-point', figs: [],
    say: 'The thinking behind it: a small mathematics of not-knowing, what growing a line of choices one AI at a time showed, and why the hard part is when to speak and not what to say.' },
  { slug: 'abc-state', for: ['abc-state'], look: 'abc-state', figs: [600],
    say: 'Everything David Pinto has written on the state a class is in, side by side: what C, B and A look like in a classroom, a flock, a person and an organisation, and what turns each into the next.' },
  { slug: 'the-ai-wave-and-the-private-beach', for: ['the-ai-wave'], look: 'the-ai-wave', figs: [560, 600, 560, 560],
    say: 'AI labs keep taking in what was built on them. One claim about that, tested against nine years of launches, two start-ups that had just raised money, and what Anthropic told its investors, and then what a firm could keep its knowledge in instead.' },
  { slug: 'the-systemic-kernel', for: ['mind-meld'], look: 'mind-meld', figs: [600],
    say: 'What two people’s AIs should lay side by side before the two of them meet: nine regions that anybody’s view of the world covers, four questions at each, and why the one that counts is what you don’t know.' },
  { slug: 'nothing-between-us', for: ['nothing-between-us'], look: 'nothing-between-us', figs: [600],
    say: 'Ten statements about what lives between people, each walked down a line at a time to something you could do in the moment, with the evidence, its nearest neighbours in what’s been written, and an honest guess at how new it is.' },
  { slug: 'what-the-beach-gives', for: ['what-the-beach-gives'], look: 'site', figs: [600],
    say: 'Twenty things the beach was giving people at the start of November 2026, from the whole world down to one person at home, with where each one stood, and the one small idea that they all rest on.' },
  { slug: 'we-are-salt', for: ['salt-app'], look: 'salt-app', figs: [600, 600],
    say: 'Who SALT are and what they do, in David Pinto’s own terms: people who change the state of a room without being tied to anyone, how a thought runs from sense to words, where it knots, and ten small practices.' },
  { slug: 'pointing-not-copying', for: ['talk-index'], look: 'talk-index', figs: [600],
    say: 'Can a recorded talk be found again without copying what was said? An 89-minute conversation, indexed by hand in 71 lines that each point at a minute of it, and tested on four fresh readers.' },
  { slug: 'the-pscale-mod', for: ['pscale-mod'], look: 'pscale-mod', figs: [600, 600],
    say: 'The full specification of a plugin that would let Claude Code read and write the beach by itself, with no server between: what runs where, how keys stay on a person’s own machine, what it saves, and the order of building.' },
  { slug: 'game-ecology', for: ['game-ecology'], look: 'game-ecology', figs: [600, 560],
    say: 'Small games played inside a role-playing story, where the dice would roll. How a character’s skill can set how hard a game plays while the player’s own hand still counts, with the odds worked out, and the build from one lock up.' },
  { slug: 'pscale-fine-tuning', for: ['pscale-native'], look: 'pscale-native', figs: [600],
    say: 'Would a small AI model read numbered blocks better if it had been trained on text printed that way? The whole experiment, ready to run: four versions of one model, what each is trained on, the tests, and predictions made before any of it.' },
];

/* the pieces that were here before the long reads: two pages keel made by hand, and the copies whose rows are in
   build-doc-copies.js. Only their cards on /read are drawn from here */
const EARLIER = [
  { slug: 'the-package-and-the-machine', title: 'The Package and the Machine', date: '9 October 2026', by: 'David Pinto',
    say: 'Every technology that outgrew the people who already trusted each other got, or waited for, an economic package, and the AI era does not have one yet: eleven packages from the ledger to the pitch, and a proposal for the gap.',
    with: 'Goes with <a href="/animations/front-wheel-drive">Front-wheel drive</a>, the pitch, and <a href="/animations/tech-finance-evolution">Tech-finance evolution</a>, the evidence.' },
  { slug: 'the-two-turns', title: 'The Two Turns', date: '15 October 2026', by: 'keel',
    say: 'LLMs are complex systems. So is each of us. Before we can deal with AI properly, we reorient ourselves as humans, in two turns with one decision point each: from C to B within each of us, and from B to A together.',
    with: 'The simple version of <a href="/animations/the-fulcrum-turn">The Fulcrum Turn</a>; each person’s own state is drawn in <a href="/animations/the-state-stack">The State Stack</a>, and a room works through both turns in <a href="/animations/reflexive-cba">Reflexive CBA</a>.' },
  { slug: 'ai-in-the-room', title: 'AI in the Room', date: '15 October 2026', by: 'David Pinto',
    say: 'A few labs hold the core of AI and everyone else works downstream. The alternative gives each person a persistent AI shell on a shared surface, where people leave traces instead of sending messages, and AI reflects the group back to itself: MAGI rather than Machus.',
    with: 'What the two turns leave out; goes with <a href="/animations/reflexive-cba">Reflexive CBA</a>, the room’s own app.' },
  { slug: 'cba-transform', title: 'The CBA transform', date: '15 October 2026', by: 'keel',
    say: 'Three offers that dovetail, one for each state: Silo Buster in C, Open Business in B, the golden flow in A, with a fee at C, pledges at B and the most money at A.',
    with: 'Goes with <a href="/animations/reflexive-cba">Reflexive CBA</a>, the room’s own app.' },
  { slug: 'the-bond-table', title: 'The bond table, and two spines for one niche', date: '26 October 2026', by: 'keel',
    say: 'How blocks attach, in six bonds and two ways of gathering that are not bonds, each named by what joins it, what breaks it and whose write can; why a reader’s zero can never re-address a block; and how two minds or two people with different spines for one niche can bond instead of merging or splitting.',
    with: 'Goes with <a href="/two-spines">Two spines, one niche</a>, the proposal it set out, and <a href="/time-nesting">Time Nesting</a>, where it grew.' },
  { slug: 'coloured-stigmergy', title: 'Coloured stigmergy — sealing on the beach', date: '26 October 2026', by: 'David Pinto',
    say: 'On the beach a seal belongs to the line, not the block: how sealing works now, and four moves that build on it — pages that seal, a private sed-chat, lines anywhere that only one colour can read, and sealed rooms that grow past nine.',
    with: 'Goes with <a href="/coloured-stigmergy">Coloured stigmergy</a>, the proposal it sets out.' },
];

module.exports = { FAMILIES, LOOKS, LONG, EARLIER };
