export interface ProfileData {
  name: string;
  role: string;
  qualification: string;
  status: string;
  bio: string;
  avatar: string;
}

export interface SocialLinks {
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  tiktok: string;
  github: string;
  linkedin: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  liveUrl: string;
  fileUrl: string;
  image: string;
}

export interface OrderItem {
  id: string;
  clientName: string;
  clientContact: string;
  projectType: string;
  budget: string;
  refLink: string;
  details: string;
  fileName: string;
  status: 'New' | 'In Progress' | 'Completed';
  createdAt: string;
}

export interface SiteState {
  profile: ProfileData;
  socials: SocialLinks;
  projects: ProjectItem[];
  orders: OrderItem[];
}
