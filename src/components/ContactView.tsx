import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactView: React.FC = () => {
  const { settings, submitContactMessage } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Asesoría de productos');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Ingresa tu nombre.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Ingresa un correo válido.';
    if (message.trim().length < 8) next.message = 'Escribe un mensaje de al menos 8 caracteres.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
    });
    setSent(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hola Bella Cosmetics, tengo una consulta.'
  )}`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-medium text-rose-700 mb-1.5">Atención personalizada</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
          Contacto
        </h1>
        <p className="text-sm text-zinc-600 mt-2 max-w-2xl">
          ¿Necesitas ayuda eligiendo tu tono de base, rutina facial o consultando un envío? Escríbenos directamente.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Store Contact Details */}
        <div className="lg:col-span-5 bg-[#FAF6F7] border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-zinc-900">
            Canales de atención
          </h2>

          <div className="space-y-4 text-sm text-zinc-700">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900">Dirección de boutique</p>
                <p>{settings.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900">Teléfono y WhatsApp</p>
                <p className="font-mono tabular-nums">+{settings.whatsappNumber}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900">Correo electrónico</p>
                <p>{settings.contactEmail}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-900">Horario de atención</p>
                <p>{settings.businessHours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-rose-200/70">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-emerald-700 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Escribir por WhatsApp
            </a>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-zinc-900 mb-6">
            Envíanos un mensaje
          </h2>

          {sent && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-sm text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">¡Consulta registrada!</p>
                <p className="text-xs mt-0.5">
                  Tu mensaje se guardó localmente en esta sesión de demostración.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-zinc-800 mb-1">
                  Nombre completo <span className="text-rose-600">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-zinc-800 mb-1">
                  Correo electrónico <span className="text-rose-600">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-phone" className="block text-sm font-medium text-zinc-800 mb-1">
                  Celular (opcional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="987654321"
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-zinc-800 mb-1">
                  Motivo
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300 bg-white"
                >
                  <option value="Asesoría de productos">Asesoría de productos</option>
                  <option value="Estado de pedido">Estado de pedido</option>
                  <option value="Ventas al por mayor">Ventas al por mayor</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-zinc-800 mb-1">
                Mensaje <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Cuéntanos en qué podemos ayudarte..."
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              Enviar mensaje
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
