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
// Windows checkouts use \r\n; the section splitting below expects \n.
const rows = csv(source.replace(/\r\n/g, '\n').split('\f')[1]);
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
  { id: 'service-0', href: '/our-services', icon: 'inner-awareness',     name: 'One-on-One Personal Guidance',              text: 'Receive personalised support on your journey of inner growth. A dedicated space to reflect, understand yourself more deeply, and move forward with clarity, confidence and purpose.' },
  { id: 'service-1', href: '/our-services#beyond-the-spotlight', icon: 'guidance-support',    name: 'Residential Wellness Retreats',              text: 'Step away from your routine and immerse yourself in two days of peace, nature and self-discovery at the Peace Service Center. Slow down, unwind and give yourself the space to reset your mind, body and soul.' },
  { id: 'service-2', href: '/our-services#individual', icon: 'spiritual-growth',    name: 'Online Workshops for your Transformation',  text: 'Explore a range of guided online programs designed to nurture the mind behind your craft. From meditation and self-discovery to inner transformation — practical, powerful, and accessible wherever you are.' },
  { id: 'service-3', href: '/our-services#value-based-plays', icon: 'community',           name: 'Value Based Plays',                          text: 'Bringing values to life through the power of theatre. VACS promotes and supports value-based theatrical productions that use storytelling and performance to inspire thought, nurture human values and encourage positive change.' },
  { id: 'service-4', href: '/our-services#creative-films', icon: 'emotional-harmony',   name: 'Creative Films with a Message',              text: 'Using the power of cinema to inspire change. VACS produces, presents, facilitates and supports creative films that go beyond entertainment to convey meaningful messages and inspire positive transformation in society.' },
  { id: 'service-5', href: '/our-services#panel-discussions', icon: 'cultural-roots',      name: 'Panels for Mental Health',                   text: 'Creating platforms for meaningful conversations and collective growth. VACS collaborates with film schools, associations and festivals to bring important conversations around mental health and holistic well-being to the forefront.' },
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
  { intent: 'collaborate', title: 'Collaborate with us', text: revised('Contribute') || 'To partner for holistic well-being of your institution, school, university, production house, platform, or independent organisation, reach out to us today.', action: 'Create together' },
  { intent: 'support', title: 'Donate and help', text: 'Donate as your heart guides you, and help fuel our vision to transform lives and shape the industry. Your contribution can create meaningful, lasting, and systemic change.', action: 'Offer your support' },
];
// The section row above contains a heading; preserve the explicit approved collaboration copy.
contribute[2].text = 'To partner for holistic well-being of your institution, school, university, production house, platform, or independent organisation, reach out to us today.';

export const architecture = [
  { name: 'Home', href: '/', style: 'plain', links: [] },
  { name: 'About Us', href: '/about-us', style: 'about', links: [['Our story', '/about-us#introduction'], ['Pillars', '/about-us#pillars'], ['Vision & Mission', '/about-us#vision-mission'], ['Values', '/about-us#values'], ['Why VACS', '/about-us#why-vacs']] },
  { name: 'About Our Visionary', href: '/visionary', style: 'plain', links: [] },
  { name: 'Our Services', href: '/our-services', style: 'plain', links: [] },
  { name: 'Our Members', href: '/our-members', style: 'people', links: [['Our Collaborators', '/our-members#collaborators'], ['VACS Family', '/our-members#vacs-family']] },
  { name: 'Contribute', href: '/contribute', style: 'actions', links: [['Volunteer', '/contribute#volunteer'], ['Partner', '/contribute#collaborate'], ['Donate', '/donate']] },
];
