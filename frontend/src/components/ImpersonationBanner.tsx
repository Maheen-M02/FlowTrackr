import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const ImpersonationBanner = () => {
  const [impersonatedUser, setImpersonatedUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const impersonationToken = localStorage.getItem('impersonation_token');
    const impersonationUser = localStorage.getItem('impersonation_user');
    
    if (impersonationToken && impersonationUser) {
      setImpersonatedUser(JSON.parse(impersonationUser));
    }
  }, []);

  const exitImpersonation = () => {
    // Restore original token and user
    const originalToken = localStorage.getItem('original_token');
    const originalUser = localStorage.getItem('original_user');
    
    // CRITICAL: Clear ALL localStorage first to prevent any caching issues
    localStorage.clear();
    
    // Now restore original credentials
    if (originalToken) {
      localStorage.setItem('token', originalToken);
    }
    if (originalUser) {
      localStorage.setItem('user', originalUser);
    }
    
    // Force a complete page reload with cache bypass to admin dashboard
    window.location.href = '/admin?_reload=' + Date.now();
  };

  if (!impersonatedUser) return null;

  return (
    <div className="bg-purple-600 text-white px-4 py-3 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <div>
            <span className="font-semibold">Impersonating:</span>
            <span className="ml-2">{impersonatedUser.name}</span>
            <span className="ml-2 px-2 py-0.5 bg-purple-500 rounded text-xs">
              {impersonatedUser.role}
            </span>
          </div>
        </div>
        <button
          onClick={exitImpersonation}
          className="px-4 py-1.5 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition font-medium text-sm"
        >
          Exit Impersonation
        </button>
      </div>
    </div>
  );
};
