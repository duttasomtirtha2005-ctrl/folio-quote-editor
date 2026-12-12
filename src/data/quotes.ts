import type { Quote } from '../types';
export const mockQuotes: Quote[] = [
  {
    id: 'QT-2026-042',
    title: 'Brand & website design',
    client: 'Acme Studio',
    email: 'hello@acme.example',
    initials: 'AS',
    issued: '2026-12-12',
    validUntil: '2027-01-11',
    currency: 'INR',
    discount: '10',
    tax: '8',
    notes:
      'Thank you for considering us for your project. A 50% deposit is due upon acceptance, with the remaining balance due at project completion.',
    items: [
      {
        id: 'brand',
        name: 'Brand strategy & discovery',
        description: 'Discovery workshop, research & creative direction',
        quantity: '1',
        rate: '12000',
      },
      {
        id: 'identity',
        name: 'Visual identity design',
        description: 'Logo system, color palette & typography',
        quantity: '1',
        rate: '24000',
      },
      {
        id: 'website',
        name: 'Website design',
        description: 'Responsive design for 5 core pages',
        quantity: '5',
        rate: '4500',
      },
      {
        id: 'handoff',
        name: 'Design handoff & support',
        description: 'Developer-ready files & implementation support',
        quantity: '4',
        rate: '1000',
      },
    ],
  },
  {
    id: 'QT-2026-043',
    title: 'Product launch campaign',
    client: 'Orbit Labs',
    email: 'team@orbit.example',
    initials: 'OL',
    issued: '2026-12-12',
    validUntil: '2027-01-11',
    currency: 'INR',
    discount: '0',
    tax: '5',
    notes:
      'Includes two rounds of revisions. Final assets will be delivered in web-ready formats after approval.',
    items: [
      {
        id: 'landing',
        name: 'Launch landing page',
        description: 'Campaign concept, design & responsive build',
        quantity: '1',
        rate: '18000',
      },
      {
        id: 'social',
        name: 'Social campaign assets',
        description: 'Custom graphics for the launch campaign',
        quantity: '6',
        rate: '1250',
      },
    ],
  },
];
