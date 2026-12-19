import { SiteState } from './types';

export const DEFAULT_STATE: SiteState = {
  profile: {
    name: 'Syed Muhammad Ghazi',
    role: 'Web Developer & Software Developer',
    qualification: '',
    status: 'Available for Projects',
    bio: 'I engineer fast, minimal websites, e-commerce platforms, and custom management software — attendance tracking, client CRM, token queues, and appointment scheduling.',
    avatar: ''
  },
  socials: { whatsapp: '', phone: '', email: '', instagram: '', tiktok: '', github: '', linkedin: '' },
  projects: [], // Kept empty so My Work stays hidden until you add >= 1 item in Admin
  orders: []
};
