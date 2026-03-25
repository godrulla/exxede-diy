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
    { title: 'Registrarse - Exxede' }, 
    { name: 'description', content: 'Crea tu cuenta de Exxede' }
  ];
};

export const loader = () => json({});

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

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
      });
      
      if (!user) {
        setErrors({ general: 'Error al crear la cuenta. Por favor intenta de nuevo.' });
        setIsLoading(false);
        return;
      }
      
      // Update auth state
      authActions.signup(user);
      
      // Redirect to home page
      navigate('/');
    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ general: 'Error al registrarse. Por favor intenta de nuevo.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full" style={{backgroundColor: 'var(--exxede-elements-bg-depth-1)', color: 'var(--exxede-elements-textPrimary)'}}>
      <BackgroundRays />
      <Header />
      
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-exxede-elements-textPrimary mb-2">
              Crea tu cuenta
            </h1>
            <p className="text-exxede-elements-textSecondary">
              Comienza a construir proyectos increíbles con Exxede
            </p>
          </div>

          {errors.general && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400">{errors.general}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                  Nombre
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                            bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                            focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                            transition-colors duration-200"
                  placeholder="Nombre"
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
              </div>
              
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                  Apellido
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                            bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                            focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                            transition-colors duration-200"
                  placeholder="Apellido"
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                          bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                          focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                          transition-colors duration-200"
                placeholder="Ingresa tu correo electrónico"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                          bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                          focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                          transition-colors duration-200"
                placeholder="Crea una contraseña"
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
                Confirmar contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-exxede-elements-borderColor 
                          bg-exxede-elements-bg-depth-2 text-exxede-elements-textPrimary
                          focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                          transition-colors duration-200"
                placeholder="Confirma tu contraseña"
              />
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="terms"
                required
                className="w-4 h-4 text-accent bg-exxede-elements-bg-depth-2 border-exxede-elements-borderColor 
                          rounded focus:ring-accent focus:ring-2"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-exxede-elements-textSecondary">
                Acepto los{' '}
                <a href="#" className="text-accent hover:text-accent/80 transition-colors duration-200">
                  Términos de Servicio
                </a>{' '}
                y la{' '}
                <a href="#" className="text-accent hover:text-accent/80 transition-colors duration-200">
                  Política de Privacidad
                </a>
              </label>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent hover:bg-accent/90 text-white font-medium py-3 px-4 rounded-lg 
                        transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <div className="text-center mt-6">
            <p className="text-exxede-elements-textSecondary">
              ¿Ya tienes una cuenta?{' '}
              <a href="/login" className="text-accent hover:text-accent/80 transition-colors duration-200 font-medium">
                Iniciar sesión
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}