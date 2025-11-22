
import React, { useState } from 'react';
import { User } from '../types';

interface SignInScreenProps {
  onSignIn: (email: string, password: string) => boolean;
  t: any;
  onNavigateToSignUp: () => void;
}

const SignInScreen: React.FC<SignInScreenProps> = ({ onSignIn, t, onNavigateToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onSignIn(email, password);
    if (!success) {
      setError(t.invalidCredentials);
    }
  };
  
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm">
         <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                {t.appName}
            </h1>
            <p className="mt-2 text-lg text-slate-400">{t.signInToYourAccount}</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
           <p className="text-center text-sm text-slate-400 mb-6">{t.signInWithEmail}</p>
           <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                    <label htmlFor="email-signin" className="block text-sm font-medium text-slate-300 mb-1">{t.emailAddress}</label>
                    <input
                        id="email-signin"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                        autoFocus
                    />
                </div>
                <div>
                    <label htmlFor="password-signin" className="block text-sm font-medium text-slate-300 mb-1">{t.password}</label>
                    <input
                        id="password-signin"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                        required
                    />
                </div>
                 {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                <div>
                    <button type="submit" className="w-full py-3 px-4 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors shadow-lg shadow-cyan-600/20">
                        {t.signIn}
                    </button>
                </div>
           </form>
            <div className="mt-6 text-center">
              <p className="text-sm text-slate-400">
                  {t.signIn_dontHaveAccount}{' '}
                  <button onClick={onNavigateToSignUp} className="font-semibold text-cyan-400 hover:text-cyan-300 focus:outline-none focus:underline">
                      {t.signUp}
                  </button>
              </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SignInScreen;
