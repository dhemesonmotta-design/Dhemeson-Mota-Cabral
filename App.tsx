import React, { useState, useEffect } from 'react';
import { Restaurant, ViewState, Client, Payment } from './types';
import { RestaurantForm } from './components/RestaurantForm';
import { RestaurantList } from './components/RestaurantList';
import { ReceiptManager } from './components/ReceiptManager';
import { LayoutDashboard, Store, Settings, LogOut, Receipt as ReceiptIcon } from 'lucide-react';

const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    name: 'Burger King',
    category: 'Hamburgueria',
    description: 'O melhor hambúrguer grelhado no fogo como churrasco.',
    logoUrl: 'https://picsum.photos/seed/burger/400/400',
    address: { street: 'Av. Paulista', number: '1000', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP', zip: '01310-100' },
    contact: { phone: '1199999999', email: 'contato@bk.com.br', ownerName: 'Gerente BK' },
    menu: [
      { id: 'm1', name: 'Whopper', description: 'Hambúrguer de carne, alface, tomate...', price: 29.90, category: 'Burgers' },
      { id: 'm2', name: 'Batata Frita', description: 'Crocante e salgada', price: 12.90, category: 'Acompanhamentos' }
    ],
    rating: 4.5,
    status: 'active',
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Sushi Yato',
    category: 'Japonesa',
    description: 'Culinária japonesa tradicional com toques modernos.',
    logoUrl: 'https://picsum.photos/seed/sushi/400/400',
    address: { street: 'Rua Augusta', number: '500', neighborhood: 'Consolação', city: 'São Paulo', state: 'SP', zip: '01305-000' },
    contact: { phone: '1188888888', email: 'sushi@yato.com', ownerName: 'Yato San' },
    menu: [],
    rating: 4.8,
    status: 'closed',
    createdAt: new Date('2023-01-01')
  }
];

const MOCK_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Carlos Andrade',
    cpf: '123.456.789-00',
    rg: '12.345.678-9',
    address: 'Rua das Palmeiras, 45, São Paulo - SP',
    totalDebt: 500.00,
    currentBalance: 300.00,
    totalInstallments: 5,
    paidInstallments: 2,
    pendingInstallments: 3,
    payments: [
      { id: 'p1', amount: 100, date: '10/02/2024', time: '14:30', installmentNumber: 1, receiptNumber: 452101 },
      { id: 'p2', amount: 100, date: '10/03/2024', time: '10:15', installmentNumber: 2, receiptNumber: 452102 }
    ]
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [restaurants, setRestaurants] = useState<Restaurant[]>(MOCK_RESTAURANTS);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);

  const handleCreateRestaurant = (data: Omit<Restaurant, 'id' | 'createdAt' | 'status' | 'rating'>) => {
    const newRestaurant: Restaurant = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      status: 'active',
      rating: 5.0
    };
    setRestaurants([newRestaurant, ...restaurants]);
    setView('dashboard');
  };

  const handleAddClient = (clientData: any) => {
    const newClient: Client = {
      ...clientData,
      id: `c-${Date.now()}`,
      currentBalance: clientData.totalDebt,
      paidInstallments: 0,
      pendingInstallments: clientData.totalInstallments,
      payments: []
    };
    setClients([newClient, ...clients]);
  };

  const handleAddPayment = (clientId: string, amount: number) => {
    const now = new Date();
    const newPayment: Payment = {
      id: `p-${Date.now()}`,
      amount: amount,
      date: now.toLocaleDateString('pt-BR'),
      time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      installmentNumber: 0, // Calculated below
      receiptNumber: Math.floor(Math.random() * 900000) + 100000
    };

    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        const nextInstallment = c.paidInstallments + 1;
        const updatedPayment = { ...newPayment, installmentNumber: nextInstallment };
        return {
          ...c,
          currentBalance: Math.max(0, c.currentBalance - amount),
          paidInstallments: Math.min(c.totalInstallments, c.paidInstallments + 1),
          pendingInstallments: Math.max(0, c.pendingInstallments - 1),
          payments: [updatedPayment, ...c.payments]
        };
      }
      return c;
    }));
  };

  const handleRemoveClient = (clientId: string) => {
    if (confirm("Deseja realmente remover este cliente e todo o seu histórico?")) {
      setClients(prev => prev.filter(c => c.id !== clientId));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex-shrink-0 md:h-screen sticky top-0 z-10 print:hidden">
        <div className="p-6 flex items-center border-b border-gray-100">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mr-3 text-white font-bold">
            P
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">Parceiro<span className="text-primary-600">Food</span></span>
        </div>

        <nav className="p-4 space-y-1">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${view === 'dashboard' ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </button>
          <button 
            onClick={() => setView('register')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${view === 'register' ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Store className="w-5 h-5 mr-3" />
            Cadastrar Loja
          </button>
          <button 
            onClick={() => setView('receipts')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${view === 'receipts' ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <ReceiptIcon className="w-5 h-5 mr-3" />
            Recibos
          </button>
          <button className="w-full flex items-center px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
            <Settings className="w-5 h-5 mr-3" />
            Configurações
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-gray-100 absolute bottom-0 w-full bg-white hidden md:block">
          <button className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut className="w-4 h-4 mr-3" />
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10 flex justify-between items-center shadow-sm md:hidden print:hidden">
           <span className="font-bold text-lg">ParceiroFood</span>
           <button className="p-2 bg-gray-100 rounded-md">Menu</button>
        </header>
        
        <div className="p-6 md:p-12 max-w-7xl mx-auto print:p-0">
          {view === 'dashboard' && (
            <RestaurantList 
              restaurants={restaurants} 
              onCreateNew={() => setView('register')} 
            />
          )}

          {view === 'register' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Novo Restaurante</h2>
                <p className="text-gray-500">Preencha as informações abaixo para começar a vender.</p>
              </div>
              <RestaurantForm 
                onSubmit={handleCreateRestaurant} 
                onCancel={() => setView('dashboard')}
              />
            </div>
          )}

          {view === 'receipts' && (
            <ReceiptManager 
              clients={clients}
              onAddClient={handleAddClient}
              onAddPayment={handleAddPayment}
              onRemoveClient={handleRemoveClient}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
