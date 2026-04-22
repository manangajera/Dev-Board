import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { loginUser } from '../api/authApi';
import { LogIn } from 'lucide-react';
import { cn } from '../utils/cn';

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const { isLoading, error: serverError } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      try {
        await loginUser(formData);
        navigate('/');
      } catch (err) {
      }
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Welcome Back</h1>
        <p className="text-text-secondary">Sign in to DevBoard to continue.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {serverError && (
          <div className="p-3 bg-danger/10 border border-danger/20 rounded-md text-danger text-sm">
            {serverError}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Email</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className={cn(
              "w-full px-4 py-2 bg-bg-primary border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent",
              errors.email ? "border-danger focus:ring-danger" : "border-border"
            )}
            placeholder="john@example.com"
          />
          {errors.email && <p className="mt-1 text-sm text-danger">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Password</label>
          <input
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            className={cn(
              "w-full px-4 py-2 bg-bg-primary border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent",
              errors.password ? "border-danger focus:ring-danger" : "border-border"
            )}
            placeholder="••••••••"
          />
          {errors.password && <p className="mt-1 text-sm text-danger">{errors.password}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-accent hover:bg-accent-light text-white font-medium rounded-md transition-colors active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <LogIn size={20} />
              Sign In
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Don't have an account?{' '}
        <Link to="/register" className="text-accent hover:underline focus:outline-none">
          Sign up
        </Link>
      </p>
    </div>
  );
}
