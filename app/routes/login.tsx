import { json, type MetaFunction } from '@remix-run/cloudflare';
import { useState } from 'react';
import { Header } from '~/components/header/Header';
import BackgroundRays from '~/components/ui/BackgroundRays';
import { Button } from '~/components/ui/Button';
import { authActions, type User } from '~/lib/stores/auth';
import { userDatabase } from '~/lib/stores/user-database';
import { useNavigate } from '@remix-run/react';

export const meta: MetaFunction = () => {
  return [
    { title: 'Iniciar Sesión - Exxede' }, 
    { name: 'description', content: 'Inicia sesión en tu cuenta de Exxede' }
  ];
};

export const loader = () => json({});

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (!email || !password) {
        setError('Por favor ingresa tu email y contraseña');
        setIsLoading(false);
        return;
      }
      
      // Authenticate user with stored credentials
      const user = userDatabase.authenticateUser(email, password);
      
      if (!user) {
        setError('Email o contraseña incorrectos. Inténtalo de nuevo.');
        setIsLoading(false);
        return;
      }
      
      // Update auth state with authenticated user
      authActions.login(user);
      
      // Redirect to home page
      navigate('/');
    } catch (err) {
      setError('Error al iniciar sesión. Inténtalo de nuevo.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full" style={{backgroundColor: 'var(--exxede-elements-bg-depth-1)', color: 'var(--exxede-elements-textPrimary)'}}>
      <BackgroundRays />
      <Header />
      
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-exxede-elements-textPrimary mb-2">
              Bienvenido de vuelta
            </h1>
            <p className="text-exxede-elements-textSecondary">
              Inicia sesión en tu cuenta de Exxede
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                          bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                          focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                          transition-colors duration-200"
                placeholder="Ingresa tu correo electrónico"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                          bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                          focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                          transition-colors duration-200"
                placeholder="Ingresa tu contraseña"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-accent bg-exxede-elements-bg-depth-2 border-exxede-elements-borderColor 
                            rounded focus:ring-accent focus:ring-2"
                />
                <span className="ml-2 text-sm text-exxede-elements-textSecondary">Recordarme</span>
              </label>
              <a href="#" className="text-sm text-accent hover:text-accent/80 transition-colors duration-200">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-white font-medium py-3 px-4 rounded-lg 
                        transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </Button>
          </form>

          <div className="text-center mt-6">
            <p className="text-exxede-elements-textSecondary">
              ¿No tienes una cuenta?{' '}
              <a href="/signup" className="text-accent hover:text-accent/80 transition-colors duration-200 font-medium">
                Registrarse
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}