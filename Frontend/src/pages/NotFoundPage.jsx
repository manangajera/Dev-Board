import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 animate-fade-in">
      <h1 className="text-9xl font-bold text-bg-card-hover mb-4">404</h1>
      <h2 className="text-2xl font-bold text-text-primary mb-2">Page Not Found</h2>
      <p className="text-text-secondary max-w-sm mb-8">
        We couldn't find the page you are looking for. It may have been moved or deleted.
      </p>
      <Link 
        to="/" 
        className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-light text-white rounded-lg transition-colors font-medium"
      >
        <Home size={18} />
        Return to Dashboard
      </Link>
    </div>
  );
}
