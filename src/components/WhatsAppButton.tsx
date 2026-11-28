import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const WhatsAppButton: React.FC = () => {
  const { settings } = useStore();
  const cleanNumber = settings.whatsappNumber.replace(/\D/g, '');
  const message = encodeURIComponent(
    `Hola ${settings.storeName}, me gustaría recibir asesoría sobre sus productos cosméticos.`
  );
  const href = `https://wa.me/${cleanNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear por WhatsApp con Bella Cosmetics"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white shadow-lg border border-white/15 transition-all duration-200 hover:-translate-y-0.5 text-sm font-medium min-h-[44px]"
    >
      <MessageCircle className="w-4 h-4 text-emerald-400" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
