export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  category: string;
  description: string;
  logoUrl?: string;
  coverUrl?: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
  };
  contact: {
    phone: string;
    email: string;
    ownerName: string;
  };
  menu: MenuItem[];
  rating: number;
  status: 'active' | 'pending' | 'closed';
  createdAt: Date;
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  time: string;
  installmentNumber: number;
  receiptNumber: number;
}

export interface Client {
  id: string;
  name: string;
  cpf: string;
  rg: string;
  address: string;
  totalDebt: number;
  currentBalance: number;
  totalInstallments: number;
  paidInstallments: number;
  pendingInstallments: number;
  payments: Payment[];
}

export type ViewState = 'dashboard' | 'register' | 'details' | 'receipts';

export interface AIResponse {
  text: string;
  items?: any[];
}
