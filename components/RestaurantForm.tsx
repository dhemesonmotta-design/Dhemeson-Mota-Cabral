import React, { useState, useCallback } from 'react';
import { Restaurant, MenuItem } from '../types';
import { Button, Input, TextArea, Card } from './UIComponents';
import { Sparkles, Plus, Trash2, MapPin, Store, Utensils, Image as ImageIcon } from 'lucide-react';
import { generateRestaurantDescription, suggestMenu } from '../services/geminiService';

interface RestaurantFormProps {
  onSubmit: (restaurant: Omit<Restaurant, 'id' | 'createdAt' | 'status' | 'rating'>) => void;
  onCancel: () => void;
}

const CATEGORIES = [
  "Brasileira", "Japonesa", "Italiana", "Hamburgueria", "Pizzaria", "Saudável", "Doces & Bolos", "Mexicana", "Árabe", "Vegetariana"
];

export const RestaurantForm: React.FC<RestaurantFormProps> = ({ onSubmit, onCancel }) => {
  const [step, setStep] = useState(1);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isSuggestingMenu, setIsSuggestingMenu] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    logoUrl: '',
    address: { street: '', number: '', neighborhood: '', city: '', state: '', zip: '' },
    contact: { phone: '', email: '', ownerName: '' },
    menu: [] as MenuItem[]
  });

  const updateField = (section: keyof typeof formData | null, field: string, value: any) => {
    if (section && typeof formData[section] === 'object' && !Array.isArray(formData[section])) {
      setFormData(prev => ({
        ...prev,
        [section]: { ...prev[section as keyof typeof formData], [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.name || !formData.category) {
      alert("Por favor, preencha o nome e a categoria antes de gerar a descrição.");
      return;
    }
    setIsGeneratingDesc(true);
    const desc = await generateRestaurantDescription(formData.name, formData.category, "ingredientes frescos, entrega rápida");
    updateField(null, 'description', desc);
    setIsGeneratingDesc(false);
  };

  const handleSuggestMenu = async () => {
    if (!formData.category) {
      alert("Selecione uma categoria primeiro.");
      return;
    }
    setIsSuggestingMenu(true);
    const items = await suggestMenu(formData.category);
    
    const menuItems: MenuItem[] = items.map((item, idx) => ({
      id: `temp-${Date.now()}-${idx}`,
      category: 'Sugestões',
      name: item.name,
      description: item.description,
      price: item.price,
      imageUrl: `https://picsum.photos/200/200?random=${idx}`
    }));

    setFormData(prev => ({
      ...prev,
      menu: [...prev.menu, ...menuItems]
    }));
    setIsSuggestingMenu(false);
  };

  const addMenuItem = () => {
    const newItem: MenuItem = {
      id: `new-${Date.now()}`,
      name: '',
      description: '',
      price: 0,
      category: 'Geral',
      imageUrl: ''
    };
    setFormData(prev => ({ ...prev, menu: [...prev.menu, newItem] }));
  };

  const updateMenuItem = (id: string, field: keyof MenuItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      menu: prev.menu.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeMenuItem = (id: string) => {
    setFormData(prev => ({ ...prev, menu: prev.menu.filter(item => item.id !== id) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition-colors ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>1</div>
          <div className={`w-16 h-1 rounded ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`} />
          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition-colors ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
          <div className={`w-16 h-1 rounded ${step >= 3 ? 'bg-primary-600' : 'bg-gray-200'}`} />
          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition-colors ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>3</div>
        </div>
      </div>

      {step === 1 && (
        <Card title="Dados do Restaurante" action={<Store className="text-gray-400" />}>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Nome do Restaurante" 
                placeholder="Ex: Burger King" 
                value={formData.name}
                onChange={(e) => updateField(null, 'name', e.target.value)}
                required
              />
              <div className="w-full">
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.category}
                  onChange={(e) => updateField(null, 'category', e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="relative">
              <TextArea 
                label="Descrição" 
                placeholder="Conte um pouco sobre a história e os diferenciais..." 
                rows={4}
                value={formData.description}
                onChange={(e) => updateField(null, 'description', e.target.value)}
              />
              <div className="absolute top-0 right-0">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  className="text-primary-600 hover:text-primary-700 text-xs"
                  onClick={handleGenerateDescription}
                  isLoading={isGeneratingDesc}
                  icon={<Sparkles className="w-3 h-3" />}
                >
                  Gerar com IA
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                 label="Link da Logo (URL)" 
                 placeholder="https://..."
                 value={formData.logoUrl}
                 onChange={(e) => updateField(null, 'logoUrl', e.target.value)}
                 rightElement={<ImageIcon className="w-4 h-4" />}
              />
               <Input 
                 label="Nome do Proprietário" 
                 placeholder="Seu nome completo"
                 value={formData.contact.ownerName}
                 onChange={(e) => updateField('contact', 'ownerName', e.target.value)}
              />
            </div>
            
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                 label="Telefone" 
                 placeholder="(00) 00000-0000"
                 value={formData.contact.phone}
                 onChange={(e) => updateField('contact', 'phone', e.target.value)}
              />
               <Input 
                 label="Email Comercial" 
                 type="email"
                 placeholder="contato@restaurante.com"
                 value={formData.contact.email}
                 onChange={(e) => updateField('contact', 'email', e.target.value)}
              />
            </div>
          </div>
          <div className="mt-8 flex justify-end">
             <Button type="button" onClick={() => setStep(2)}>Próximo: Endereço</Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Localização" action={<MapPin className="text-gray-400" />}>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <Input 
                 label="CEP" 
                 placeholder="00000-000"
                 value={formData.address.zip}
                 onChange={(e) => updateField('address', 'zip', e.target.value)}
                 className="md:col-span-1"
              />
               <Input 
                 label="Rua" 
                 placeholder="Av. Paulista"
                 value={formData.address.street}
                 onChange={(e) => updateField('address', 'street', e.target.value)}
                 className="md:col-span-2"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <Input 
                 label="Número" 
                 placeholder="1000"
                 value={formData.address.number}
                 onChange={(e) => updateField('address', 'number', e.target.value)}
              />
               <Input 
                 label="Bairro" 
                 placeholder="Bela Vista"
                 value={formData.address.neighborhood}
                 onChange={(e) => updateField('address', 'neighborhood', e.target.value)}
              />
              <Input 
                 label="Cidade" 
                 placeholder="São Paulo"
                 value={formData.address.city}
                 onChange={(e) => updateField('address', 'city', e.target.value)}
              />
            </div>
          </div>
          <div className="mt-8 flex justify-between">
             <Button type="button" variant="outline" onClick={() => setStep(1)}>Voltar</Button>
             <Button type="button" onClick={() => setStep(3)}>Próximo: Cardápio</Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Card title="Cardápio" action={<Utensils className="text-gray-400" />}>
             <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-100 flex flex-col sm:flex-row items-center justify-between gap-4">
               <div>
                 <h4 className="font-semibold text-primary-900">Precisa de ajuda com o cardápio?</h4>
                 <p className="text-sm text-primary-700">A nossa IA pode sugerir pratos baseados na sua categoria ({formData.category || 'Nenhuma'}).</p>
               </div>
               <Button 
                  type="button" 
                  variant="primary" 
                  onClick={handleSuggestMenu}
                  isLoading={isSuggestingMenu}
                  icon={<Sparkles className="w-4 h-4" />}
               >
                 Sugerir Itens
               </Button>
             </div>

             <div className="space-y-4">
               {formData.menu.map((item, index) => (
                 <div key={item.id} className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-3">
                         <Input 
                            label="Nome do Prato" 
                            value={item.name} 
                            onChange={(e) => updateMenuItem(item.id, 'name', e.target.value)} 
                         />
                      </div>
                      <div className="md:col-span-4">
                         <Input 
                            label="Descrição" 
                            value={item.description} 
                            onChange={(e) => updateMenuItem(item.id, 'description', e.target.value)} 
                         />
                      </div>
                      <div className="md:col-span-2">
                         <Input 
                            label="Preço (R$)" 
                            type="number"
                            step="0.01"
                            value={item.price} 
                            onChange={(e) => updateMenuItem(item.id, 'price', parseFloat(e.target.value))} 
                         />
                      </div>
                       <div className="md:col-span-2">
                         <Input 
                            label="Categoria" 
                            value={item.category} 
                            onChange={(e) => updateMenuItem(item.id, 'category', e.target.value)} 
                         />
                      </div>
                      <div className="md:col-span-1 flex items-end justify-center pt-8">
                        <button type="button" onClick={() => removeMenuItem(item.id)} className="text-red-500 hover:text-red-700 p-2">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                 </div>
               ))}
             </div>

             <div className="mt-6">
               <Button type="button" variant="outline" onClick={addMenuItem} icon={<Plus className="w-4 h-4"/>}>
                 Adicionar Item Manualmente
               </Button>
             </div>
          </Card>

          <div className="flex justify-between pt-4">
             <Button type="button" variant="outline" onClick={() => setStep(2)}>Voltar</Button>
             <div className="space-x-4">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
                <Button type="submit" variant="primary">Finalizar Cadastro</Button>
             </div>
          </div>
        </div>
      )}
    </form>
  );
};
