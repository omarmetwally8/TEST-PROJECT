
import React, { useState } from 'react';
import { User } from '../types';

interface SignUpScreenProps {
  onSignUp: (name: string, email: string, password: string) => User | null;
  t: any;
  isInitialAdminSetup: boolean;
  onNavigateToSignIn?: () => void;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ onSignUp, t, isInitialAdminSetup, onNavigateToSignIn }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError(t.passwordsDoNotMatch);
      return;
    }
    if (!name.trim() || !email.trim() || !password.trim()) {
        setError(t.allFieldsRequired);
        return;
    }
    setError('');
    onSignUp(name, email, password);
    // The App component will handle navigation by setting the new user list
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                {isInitialAdminSetup ? t.welcome : t.signUp_createAccount}
            </h1>
            <p className="mt-2 text-lg text-slate-400">{isInitialAdminSetup ? t.createAdminAccount : t.signUp_createAccountDescription}</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            {isInitialAdminSetup && <p className="text-center text-sm text-slate-400 mb-6">{t.createAdminDescription}</p>}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">{t.yourName}</label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                        autoFocus
                    />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">{t.emailAddress}</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                    />
                </div>
                 <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">{t.password}</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                    />
                </div>
                 <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300 mb-1">{t.confirmPassword}</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                    />
                </div>
                {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                <div>
                    <button type="submit" className="w-full py-3 px-4 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors shadow-lg shadow-cyan-600/20">
                        {t.signUp}
                    </button>
                </div>
            </form>
            {onNavigateToSignIn && (
              <div className="mt-6 text-center">
                <p className="text-sm text-slate-400">
                  {t.signUp_alreadyHaveAccount}{' '}
                  <button onClick={onNavigateToSignIn} className="font-semibold text-cyan-400 hover:text-cyan-300 focus:outline-none focus:underline">
                    {t.signIn}
                  </button>
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SignUpScreen;
