import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '~/components/ui/Button';
import { authActions } from '~/lib/stores/auth';
import { userDatabase } from '~/lib/stores/user-database';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignup?: () => void;
}

export function LoginModal({ isOpen, onClose, onSwitchToSignup }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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
      
      // Close modal
      onClose();
      
      // Reset form
      setEmail('');
      setPassword('');
      setError('');
    } catch (err) {
      setError('Error al iniciar sesión. Inténtalo de nuevo.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-white dark:bg-gray-950 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Bienvenido de vuelta
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <div className="i-ph:x w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Inicia sesión en tu cuenta de Exxede
                </p>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 mb-6">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="modal-email" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Correo electrónico
                    </label>
                    <input
                      id="modal-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                transition-colors duration-200"
                      placeholder="Ingresa tu correo electrónico"
                    />
                  </div>

                  <div>
                    <label htmlFor="modal-password" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Contraseña
                    </label>
                    <input
                      id="modal-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                transition-colors duration-200"
                      placeholder="Ingresa tu contraseña"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 
                                  rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Recordarme</span>
                    </label>
                    <button type="button" className="text-sm text-blue-500 hover:text-blue-600 transition-colors duration-200">
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg 
                              transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
                  </Button>
                </form>

                <div className="text-center mt-6">
                  <p className="text-gray-600 dark:text-gray-400">
                    ¿No tienes una cuenta?{' '}
                    <button 
                      onClick={onSwitchToSignup}
                      className="text-blue-500 hover:text-blue-600 transition-colors duration-200 font-medium"
                    >
                      Registrarse
                    </button>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}