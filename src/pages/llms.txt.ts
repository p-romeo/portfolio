import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const llms = [
    '# Paul J Romeo: Resume',
    '',
    '> IT Systems and Security Manager at Belmont Leather Company, Clifton, NJ.',
    '> B.S. in Cybersecurity & Information Assurance, Western Governors University (Aug 2026).',
    '',
    '## Pages',
    '',
    '- [Resume](https://paulromeo.net/): experience, projects, education, certifications, skills, awards',
    '',
    '## Contact',
    '',
    '- Email: paul@paulromeo.net',
    '- LinkedIn: https://www.linkedin.com/in/paul-romeo',
    '',
  ].join('\n');
  return new Response(llms, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
