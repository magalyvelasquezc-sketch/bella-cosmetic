import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Info, Lock, ShieldCheck } from 'lucide-react';
import { DEMO_ADMIN_CREDENTIALS, useStore } from '../context/StoreContext';

export const AdminLoginView: React.FC = () => {
  const { loginAdmin, navigateTo } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginAdmin(email, password);
    if (!result.ok && result.error) {
      setError(result.error);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setError('');
  };

  const loginWithDemo = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setError('');
    loginAdmin(DEMO_ADMIN_CREDENTIALS.email, DEMO_ADMIN_CREDENTIALS.password);
  };

  return (
    <section className="min-h-[calc(100vh-140px)] bg-[#FDF6F8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a la tienda
        </button>

        <div>
          <div className="w-11 h-11 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5 text-rose-300" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-zinc-900">
            Panel Administrativo
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Acceso exclusivo para gestión de productos, pedidos, clientes y reportes.
          </p>
        </div>

        {/* Honest Demo Auth Disclosure */}
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2.5">
          <div className="flex items-center gap-1.5 font-semibold">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Credenciales de Demostración (LocalStorage)</span>
          </div>
          <p className="text-amber-900 leading-relaxed">
            Firebase no está configurado en esta instancia; el acceso utiliza estas credenciales locales de prueba:
          </p>
          <div className="font-mono text-xs bg-white rounded-lg p-2.5 border border-amber-200/80 space-y-1 select-all">
            <div>
              <span className="text-zinc-500">Correo: </span>
              <strong className="text-zinc-900">{DEMO_ADMIN_CREDENTIALS.email}</strong>
            </div>
            <div>
              <span className="text-zinc-500">Contraseña: </span>
              <strong className="text-zinc-900">{DEMO_ADMIN_CREDENTIALS.password}</strong>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={fillDemo}
              className="text-xs font-semibold text-rose-700 hover:underline"
            >
              Completar campos
            </button>
            <span className="text-amber-300" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={loginWithDemo}
              className="text-xs font-semibold text-zinc-900 hover:text-rose-700 hover:underline"
            >
              Ingresar directo (Demo)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-zinc-800 mb-1">
              Correo de administrador
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bellacosmetics.pe"
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-zinc-800 mb-1">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="BellaAdmin2026"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors min-h-[44px]"
          >
            <Lock className="w-4 h-4" />
            Ingresar al Dashboard
          </button>
        </form>
      </div>
    </section>
  );
};
