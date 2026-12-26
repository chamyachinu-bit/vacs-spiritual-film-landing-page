import { architecture } from '../data/content';
const pages=[...architecture.map(p=>p.href),'/terms-and-conditions'];
export const GET=()=>new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p=>`  <url><loc>https://www.vacstrust.org${p}</loc></url>`).join('\n')}
</urlset>
`,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
