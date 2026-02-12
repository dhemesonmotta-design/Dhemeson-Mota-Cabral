import React from 'react';
import { Restaurant } from '../types';
import { Card, Badge, Button } from './UIComponents';
import { MapPin, Star, Clock, ChefHat } from 'lucide-react';

interface RestaurantListProps {
  restaurants: Restaurant[];
  onCreateNew: () => void;
}

export const RestaurantList: React.FC<RestaurantListProps> = ({ restaurants, onCreateNew }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-gray-900">Restaurantes Parceiros</h2>
           <p className="text-gray-500">Gerencie suas lojas e cardápios em um só lugar.</p>
        </div>
        <Button onClick={onCreateNew} icon={<ChefHat className="w-5 h-5" />}>
          Novo Restaurante
        </Button>
      </div>

      {restaurants.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
          <div className="mx-auto w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mb-4">
            <StoreIcon className="w-8 h-8 text-primary-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Nenhum restaurante cadastrado</h3>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">Comece sua jornada culinária cadastrando seu primeiro estabelecimento agora mesmo.</p>
          <Button onClick={onCreateNew}>Cadastrar Agora</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map(rest => (
            <Card key={rest.id} className="hover:shadow-md transition-shadow cursor-pointer group">
              <div className="h-48 bg-gray-200 relative overflow-hidden">
                {rest.logoUrl ? (
                   <img src={rest.logoUrl} alt={rest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                   <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-4xl font-bold">
                     {rest.name.charAt(0)}
                   </div>
                )}
                <div className="absolute top-4 right-4">
                   <Badge color={rest.status === 'active' ? 'green' : 'yellow'}>
                     {rest.status === 'active' ? 'Aberto' : 'Fechado'}
                   </Badge>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                   <h3 className="font-bold text-xl text-gray-900 line-clamp-1">{rest.name}</h3>
                   <div className="flex items-center text-yellow-500 text-sm font-medium">
                     <Star className="w-4 h-4 fill-current mr-1" />
                     {rest.rating.toFixed(1)}
                   </div>
                </div>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2 h-10">{rest.description}</p>
                
                <div className="space-y-2 text-sm text-gray-600">
                   <div className="flex items-center">
                     <ChefHat className="w-4 h-4 mr-2 text-gray-400" />
                     <span>{rest.category} • {rest.menu.length} pratos</span>
                   </div>
                   <div className="flex items-center">
                     <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                     <span className="truncate">{rest.address.neighborhood}, {rest.address.city}</span>
                   </div>
                   <div className="flex items-center">
                     <Clock className="w-4 h-4 mr-2 text-gray-400" />
                     <span>45-60 min • Entrega Grátis</span>
                   </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                   <span className="text-xs text-gray-400">Criado em {new Date(rest.createdAt).toLocaleDateString()}</span>
                   <span className="text-primary-600 text-sm font-medium group-hover:translate-x-1 transition-transform">Ver Detalhes →</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Helper icon since I used it inside the component above without importing, just a standard store icon placeholder logic.
const StoreIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/>
  </svg>
);
