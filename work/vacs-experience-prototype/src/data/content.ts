import source from '../../content/source.csv?raw';
import roster from '../../content/people.json';
import forms from '../../content/forms.json';

// Build-time-only parsing of the reviewed snapshot; no browser requests to Sheets.
function csv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], value = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; }
    else if (!quoted && (c === ',' || c === '\n')) { row.push(value.replace(/\r$/, '')); value = ''; if (c === '\n') { rows.push(row); row = []; } }
    else value += c;
  }
  if (value || row.length) { row.push(value); rows.push(row); }
  return rows;
}
const rows = csv(source.split('\f')[1]);
const revised = (section: string, page?: string) => {
  let currentPage = '';
  return rows.find(r => {
    if (r[1]) currentPage = r[1];
    return (!page || currentPage === page) && r[2] === section && r[4]?.trim();
  })?.[4]?.trim() || '';
};
const paragraphs = (s: string) => s.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
const pillarText = revised('Three Pillars');
const pillars = pillarText.split(/\n\s*\n/).map(s => {
  const [title, ...description] = s.trim().replace(/^\d\)\s*/, '').split('\n');
  return { title: title.trim(), description: description.join(' ').trim() };
});
export const services = [
  { id: 'service-0', icon: 'spiritual-growth',    name: 'Lights · Action · Pause',   text: 'A pre-recorded guided meditative process designed to bring together and align the entire creative workforce with peace and positivity. This daily practice creates a moment to pause amidst the hustle, establishes connection with oneself and the team, and prepares everyone for a productive and fulfilling day.' },
  { id: 'service-1', icon: 'guidance-support',    name: 'Meditate to Create',         text: 'You work hard to perfect your craft. But what do you do to nurture the mind that gives birth to it? Explore the world of meditation to strengthen your craft and creation. Learn a powerful scientifically validated meditation, specially designed for the current time by Maitreya Dadashreeji.' },
  { id: 'service-2', icon: 'inner-awareness',     name: 'The Inner Frame',            text: 'Know Yourself. Transform Yourself. A unique self-discovery experience designed to help you reflect upon your inner self, understand your current state of mind and recognise the journey towards becoming your higher, transformed self.' },
  { id: 'service-3', icon: 'community',           name: 'Direct Your Life',           text: 'Envision it. Create it. Elevate it. A transformative workshop offering a fresh perspective on life through five simple, practical and profound insights to help you move forward with an empowered mindset.' },
  { id: 'service-4', icon: 'emotional-harmony',   name: 'PanchAadhaar',               text: 'Five fundamental spiritual treasures to empower an artist. A step-by-step journey of inner transformation to discover your truth, awaken your creativity, and express it with purpose. SHVAAS · SHUDDHI · SWARA · SATYA · SAMARPAN' },
  { id: 'service-5', icon: 'cultural-roots',      name: 'Beyond the Spotlight',       text: 'Step away from your routine and immerse yourself in two days of peace, nature and self-discovery at the Peace Service Center. Slow down, unwind and give yourself the space to reset your mind, body and soul. Reconnect with practices that nurture your inner well-being through a powerful process designed by Maitreya Dadashreeji.' },
];
export const content = {
  hero: {
    eyebrow: rows.find(r => r[0] === '1')![4],
    // Latest explicitly approved user edit supersedes the source sheet's semicolon sentence.
    first: 'Everyone is focused on the creativity of the industry.',
    second: 'We are focused on the creative mind.',
  },
  about: paragraphs(revised('About Us')),
  pillars,
  visionary: paragraphs(revised('Visionary')),
  aboutDetails: paragraphs(revised('Detailed info', 'About Us')),
  visionaryDetails: revised('Detailed info', 'Visionary'),
  vision: revised('Vision'), mission: revised('Mission'),
  values: revised('Values').split('\n').map(s=>s.trim()).filter(Boolean),
  why: paragraphs(revised('Why VACS?')),
};
export const trustees = roster.trustees;
export const committee = roster.managingCommittee;
export const formDefinitions = forms;
export const contribute = [
  { intent: 'member', title: 'Become a member', text: "Join our community and help drive our mission forward. As a member, you'll play a vital role in sustaining our work, connecting with like-minded individuals, and directly contributing to lasting positive change.", action: 'Begin your journey' },
  { intent: 'volunteer', title: 'Volunteer', text: 'Lend your time, energy, and passion to our sessions, programs, and events. Experience the joy of giving back firsthand while helping us create impactful, engaging, and memorable experiences for your industry.', action: 'Offer your service' },
  { intent: 'collaborate', title: 'Collabarte with us', text: revised('Contribute') || 'To partner for holistic well-being of your institution, school, university, production house, platform, or independent organisation, reach out to us today.', action: 'Create together' },
  { intent: 'support', title: 'Donate and help', text: 'Donate as your heart guides you, and help fuel our vision to transform lives and shape the industry. Your contribution can create meaningful, lasting, and systemic change.', action: 'Offer your support' },
];
// The section row above contains a heading; preserve the explicit approved collaboration copy.
contribute[2].text = 'To partner for holistic well-being of your institution, school, university, production house, platform, or independent organisation, reach out to us today.';

export const architecture = [
  { name: 'Home', href: '/', style: 'plain', links: [] },
  { name: 'About Us', href: '/about-us', style: 'about', links: [['Our story', '/about-us#introduction'], ['Pillars', '/about-us#pillars'], ['Vision & Mission', '/about-us#vision-mission'], ['Values', '/about-us#values'], ['Why VACS', '/about-us#why-vacs']] },
  { name: 'About Visionary', href: '/visionary', style: 'plain', links: [] },
  { name: 'Our Services', href: '/our-services', style: 'plain', links: [] },
  { name: 'Our Members', href: '/our-members', style: 'people', links: [['Our Collaborators', '/our-members#collaborators'], ['VACS Family', '/our-members#vacs-family']] },
  { name: 'Contribute', href: '/contribute', style: 'actions', links: [['Volunteer', '/contribute#volunteer'], ['Partner', '/contribute#collaborate'], ['Donate', '/donate']] },
];
