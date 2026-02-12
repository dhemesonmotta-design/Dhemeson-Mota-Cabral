import React, { useState, useRef } from 'react';
import { Client, Payment } from '../types';
import { Card, Button, Input, Badge } from './UIComponents';
import { UserPlus, Search, Receipt as ReceiptIcon, Trash2, Printer, Download, ChevronRight, DollarSign } from 'lucide-react';

interface ReceiptManagerProps {
  clients: Client[];
  onAddClient: (client: Omit<Client, 'id' | 'currentBalance' | 'paidInstallments' | 'pendingInstallments' | 'payments'>) => void;
  onAddPayment: (clientId: string, amount: number) => void;
  onRemoveClient: (clientId: string) => void;
}

export const ReceiptManager: React.FC<ReceiptManagerProps> = ({ clients, onAddClient, onAddPayment, onRemoveClient }) => {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const receiptRef = useRef<HTMLDivElement>(null);

  // Form state for new client
  const [newClient, setNewClient] = useState({
    name: '',
    cpf: '',
    rg: '',
    address: '',
    totalDebt: 0,
    totalInstallments: 1
  });

  const selectedClient = clients.find(c => c.id === selectedClientId);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.cpf.includes(search)
  );

  const handleAddClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddClient(newClient);
    setNewClient({ name: '', cpf: '', rg: '', address: '', totalDebt: 0, totalInstallments: 1 });
    setShowForm(false);
  };

  const handleRegisterPayment = () => {
    if (!selectedClientId || !paymentAmount) return;
    onAddPayment(selectedClientId, parseFloat(paymentAmount));
    setPaymentAmount('');
  };

  const numberToWords = (num: number) => {
    // Simple mock version for demo - in production use a library like 'extenso'
    return `${num.toLocaleString('pt-BR')} reais`;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gerenciador de Recibos</h2>
          <p className="text-gray-500">Controle pagamentos de clientes e gere comprovantes oficiais.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} icon={<UserPlus className="w-5 h-5" />}>
          {showForm ? 'Cancelar' : 'Novo Cliente'}
        </Button>
      </div>

      {showForm && (
        <Card title="Cadastrar Novo Cliente" className="border-primary-100 bg-primary-50/30">
          <form onSubmit={handleAddClientSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nome Completo" placeholder="João Silva" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="CPF" placeholder="000.000.000-00" value={newClient.cpf} onChange={e => setNewClient({...newClient, cpf: e.target.value})} required />
              <Input label="RG" placeholder="00.000.000-0" value={newClient.rg} onChange={e => setNewClient({...newClient, rg: e.target.value})} required />
            </div>
            <Input label="Endereço" placeholder="Rua das Flores, 123" value={newClient.address} onChange={e => setNewClient({...newClient, address: e.target.value})} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Valor da Dívida (R$)" type="number" step="0.01" value={newClient.totalDebt} onChange={e => setNewClient({...newClient, totalDebt: parseFloat(e.target.value)})} required />
              <Input label="Parcelas" type="number" value={newClient.totalInstallments} onChange={e => setNewClient({...newClient, totalInstallments: parseInt(e.target.value)})} required />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 mt-2">
              <Button type="submit" variant="primary">Salvar Cliente</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client List Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <Input 
            label="" 
            placeholder="🔍 Buscar por nome ou CPF..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
          <div className="max-h-[600px] overflow-y-auto space-y-2 pr-2">
            {filteredClients.map(client => (
              <div 
                key={client.id}
                onClick={() => setSelectedClientId(client.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedClientId === client.id 
                    ? 'border-primary-500 bg-primary-50 shadow-sm' 
                    : 'border-gray-200 bg-white hover:border-primary-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-gray-900">{client.name}</h4>
                  <ChevronRight className={`w-4 h-4 transition-transform ${selectedClientId === client.id ? 'text-primary-600 rotate-90' : 'text-gray-400'}`} />
                </div>
                <div className="mt-2 text-sm text-gray-500 space-y-1">
                  <p>Saldo: <span className="font-medium text-gray-900">R$ {client.currentBalance.toFixed(2)}</span></p>
                  <div className="flex justify-between">
                    <span>{client.paidInstallments}/{client.totalInstallments} parcelas</span>
                    <Badge color={client.currentBalance === 0 ? 'green' : 'yellow'}>
                      {client.currentBalance === 0 ? 'Pago' : 'Pendente'}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
            {filteredClients.length === 0 && (
              <div className="text-center py-10 text-gray-400 italic">Nenhum cliente encontrado</div>
            )}
          </div>
        </div>

        {/* Client Details and Payments */}
        <div className="lg:col-span-2">
          {selectedClient ? (
            <div className="space-y-6">
              <Card 
                title={selectedClient.name} 
                action={
                  <Button variant="danger" size="sm" onClick={() => onRemoveClient(selectedClient.id)} icon={<Trash2 className="w-4 h-4" />}>
                    Remover
                  </Button>
                }
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-500">CPF:</span> {selectedClient.cpf}</p>
                    <p><span className="text-gray-500">RG:</span> {selectedClient.rg}</p>
                    <p><span className="text-gray-500">Endereço:</span> {selectedClient.address}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Saldo Devedor</p>
                      <p className="text-2xl font-bold text-primary-600">R$ {selectedClient.currentBalance.toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 uppercase font-semibold">Total Pago</p>
                      <p className="text-lg font-semibold text-green-600">R$ {(selectedClient.totalDebt - selectedClient.currentBalance).toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                    <DollarSign className="w-4 h-4 mr-2 text-green-600" /> Registrar Pagamento
                  </h4>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1">
                      <Input 
                        label="Valor Recebido (R$)" 
                        type="number" 
                        placeholder="0.00" 
                        value={paymentAmount} 
                        onChange={e => setPaymentAmount(e.target.value)} 
                      />
                    </div>
                    <Button onClick={handleRegisterPayment} disabled={!paymentAmount} className="mb-1">
                      Confirmar
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Receipt Area */}
              {selectedClient.payments.length > 0 && (
                <div id="receipt-section" className="print:m-0">
                  <Card title="Último Comprovante" action={<div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handlePrint} icon={<Printer className="w-4 h-4" />}>Imprimir</Button>
                    <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />}>Baixar JPG</Button>
                  </div>}>
                    <div ref={receiptRef} className="border-4 border-gray-900 p-8 bg-white max-w-2xl mx-auto font-mono text-gray-900">
                      <div className="text-center mb-8">
                        <h1 className="text-3xl font-black uppercase tracking-widest border-b-2 border-gray-900 inline-block px-4 pb-1">Recibo de Pagamento</h1>
                        <p className="mt-2 text-sm font-bold">Nº {selectedClient.payments[0].receiptNumber}</p>
                      </div>

                      <div className="space-y-4 text-sm leading-relaxed">
                        <p>Recebemos de <span className="font-bold underline">{selectedClient.name}</span>, inscrito no CPF <span className="font-bold underline">{selectedClient.cpf}</span>, residente em <span className="font-bold underline">{selectedClient.address}</span>.</p>
                        
                        <div className="flex justify-between border-y border-gray-900 py-4 my-6">
                          <div>
                            <p className="text-xs uppercase text-gray-500">Valor Pago</p>
                            <p className="text-2xl font-black">R$ {selectedClient.payments[0].amount.toFixed(2)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs uppercase text-gray-500">Referente à</p>
                            <p className="text-lg font-bold">Parcela {selectedClient.payments[0].installmentNumber} de {selectedClient.totalInstallments}</p>
                          </div>
                        </div>

                        <p className="italic text-center font-bold">({numberToWords(selectedClient.payments[0].amount)})</p>

                        <div className="grid grid-cols-2 gap-8 mt-12 pt-8">
                          <div className="text-center">
                            <div className="border-t border-gray-900 pt-2">
                              <p className="font-bold text-xs">ASSINATURA DO EMISSOR</p>
                              <p className="text-[10px] text-gray-500">Parceiro Food - Gestão AI</p>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-xs">Data: <span className="font-bold">{selectedClient.payments[0].date}</span></p>
                            <p className="text-xs">Hora: <span className="font-bold">{selectedClient.payments[0].time}</span></p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {/* History */}
              <Card title="Histórico de Transações">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-2">Recibo</th>
                        <th className="px-4 py-2">Data</th>
                        <th className="px-4 py-2">Parcela</th>
                        <th className="px-4 py-2 text-right">Valor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedClient.payments.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-700">#{p.receiptNumber}</td>
                          <td className="px-4 py-3 text-gray-500">{p.date} {p.time}</td>
                          <td className="px-4 py-3 text-gray-500">{p.installmentNumber}ª</td>
                          <td className="px-4 py-3 text-right font-bold text-gray-900">R$ {p.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      {selectedClient.payments.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-gray-400 italic">Nenhum pagamento registrado</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <ReceiptIcon className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Selecione um cliente</h3>
              <p className="text-gray-500">Escolha um cliente na lista ao lado para ver detalhes, registrar pagamentos e emitir recibos.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
