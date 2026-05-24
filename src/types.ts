export type Category = 'watches' | 'shoes';
export type AdminRole = 'manager' | 'editor' | 'staff';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  imageUrls: string[];
  deliveryFee?: number;
  stock: number;
  isPublished: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
}

export interface SiteContent {
  id: string; // 'hero' | 'about' | 'contact'
  title: string;
  subtitle: string;
  content?: string;
  imageUrls?: string[];
  whatsapp?: string;
  instagram?: string;
  tiktok?: string;
  updatedAt: any;
}
