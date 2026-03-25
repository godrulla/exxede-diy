import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '~/components/ui/Button';
import { authActions } from '~/lib/stores/auth';
import { userDatabase } from '~/lib/stores/user-database';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin?: () => void;
}

export function SignupModal({ isOpen, onClose, onSwitchToLogin }: SignupModalProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'El nombre es requerido';
    if (!formData.lastName.trim()) newErrors.lastName = 'El apellido es requerido';
    if (!formData.email.trim()) newErrors.email = 'El email es requerido';
    if (!formData.password) newErrors.password = 'La contraseña es requerida';
    if (formData.password.length < 8) newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if email already exists
      if (userDatabase.emailExists(formData.email)) {
        setErrors({ email: 'Ya existe una cuenta con este email. Por favor intenta iniciar sesión.' });
        setIsLoading(false);
        return;
      }
      
      // Create user in database
      const user = userDatabase.createUser({
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password,
        createdAt: new Date().toISOString(),
      });
      
      if (!user) {
        setErrors({ general: 'Error al crear la cuenta. Por favor intenta de nuevo.' });
        setIsLoading(false);
        return;
      }
      
      // Update auth state
      authActions.signup(user);
      
      // Close modal
      onClose();
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      setErrors({});
    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ general: 'Error al registrarse. Por favor intenta de nuevo.' });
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
              className="w-full max-w-md bg-white dark:bg-gray-950 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Crea tu cuenta
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <div className="i-ph:x w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </button>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Comienza a construir proyectos increíbles con Exxede
                </p>

                {errors.general && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 mb-6">
                    <p className="text-sm text-red-600 dark:text-red-400">{errors.general}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="modal-firstName" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Nombre
                      </label>
                      <input
                        id="modal-firstName"
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                  bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                  transition-colors duration-200"
                        placeholder="Nombre"
                      />
                      {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                    </div>
                    
                    <div>
                      <label htmlFor="modal-lastName" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Apellido
                      </label>
                      <input
                        id="modal-lastName"
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                  bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                  transition-colors duration-200"
                        placeholder="Apellido"
                      />
                      {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="modal-signup-email" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Correo electrónico
                    </label>
                    <input
                      id="modal-signup-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                transition-colors duration-200"
                      placeholder="Ingresa tu correo electrónico"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="modal-signup-password" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Contraseña
                    </label>
                    <input
                      id="modal-signup-password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                transition-colors duration-200"
                      placeholder="Crea una contraseña"
                    />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="modal-confirmPassword" className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Confirmar contraseña
                    </label>
                    <input
                      id="modal-confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 
                                bg-white dark:bg-gray-900 text-gray-900 dark:text-white
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                transition-colors duration-200"
                      placeholder="Confirma tu contraseña"
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="modal-terms"
                      required
                      className="w-4 h-4 text-blue-500 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 
                                rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <label htmlFor="modal-terms" className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                      Acepto los{' '}
                      <button type="button" className="text-blue-500 hover:text-blue-600 transition-colors duration-200">
                        Términos de Servicio
                      </button>{' '}
                      y la{' '}
                      <button type="button" className="text-blue-500 hover:text-blue-600 transition-colors duration-200">
                        Política de Privacidad
                      </button>
                    </label>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg 
                              transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
                  </Button>
                </form>

                <div className="text-center mt-6">
                  <p className="text-gray-600 dark:text-gray-400">
                    ¿Ya tienes una cuenta?{' '}
                    <button 
                      onClick={onSwitchToLogin}
                      className="text-blue-500 hover:text-blue-600 transition-colors duration-200 font-medium"
                    >
                      Iniciar sesión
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