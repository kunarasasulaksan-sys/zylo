/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../types';
import { Lock, ShieldAlert, X } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, isFirebaseActive } from '../firebase';
import { motion } from 'motion/react';

interface AdminLoginModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  language,
  isOpen,
  onClose,
  onSuccessLogin
}) => {
  const t = TRANSLATIONS[language];
  const [errorText, setErrorText] = useState('');
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setErrorText('');
    if (!isFirebaseActive || !auth) {
      setErrorText('Firebase Cloud Integration is offline. Please configure your Firebase Web Credentials first.');
      return;
    }

    setLoadingGoogle(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const allowedEmails = ['kunarasasulaksan@gmail.com', 'agencyhimalayan18@gmail.com'];
      if (user && user.email && allowedEmails.includes(user.email.toLowerCase())) {
        onSuccessLogin();
        onClose();
      } else {
        setErrorText('Unauthorized email account! You must authenticate using an authorized administrator email (e.g., agencyhimalayan18@gmail.com or kunarasasulaksan@gmail.com) to proceed.');
        await auth.signOut();
      }
    } catch (err: any) {
      console.error("Google sign in failed", err);
      if (err.code === 'auth/popup-closed-by-user') {
        // User cancelled, do nothing
      } else if (err.code === 'auth/unauthorized-domain' || (err.message && err.message.includes('unauthorized-domain'))) {
        setErrorText('Firebase Error: Unauthorized Domain. Please add your current app hostname (e.g. localhost, ais-dev-..., or zylo-store-68o5.vercel.app) to your Firebase Console under Authentication > Settings > Authorized Domains to proceed.');
      } else {
        setErrorText("Authentication error: " + err.message);
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        id="admin_login_card" 
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-transform"
      >
        
        {/* Banner header red */}
        <div className="bg-slate-900 px-6 py-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Lock className="w-6 h-6 text-red-500 animate-pulse shrink-0" />
            <div>
              <h3 className="font-sans font-black text-base leading-none">Admin Portal Gateway</h3>
              <span className="text-[9px] font-mono text-slate-400 mt-1 uppercase tracking-wider block">Security Terminal</span>
            </div>
          </div>
          <button
            id="close_login_modal_btn"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 rounded-full cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Input/Authentication parameters panel */}
        <div className="p-6 space-y-6">
          
          {errorText && (
            <div className="flex items-start gap-2.5 text-xs bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-2xl animate-fade-in font-sans leading-relaxed">
              <ShieldAlert className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block mb-0.5">Access Denied / Security Error</span>
                <span className="text-slate-600 font-mono text-[11px]">{errorText}</span>
              </div>
            </div>
          )}
          
          <div className="space-y-4">
            <div className="text-center pb-2">
              <p className="text-slate-600 text-xs font-sans leading-relaxed">
                Only authenticated administrators with authorized Google IDs are permitted to access the admin portal. Click below to sign in:
              </p>
            </div>

            <button
              id="google_signin_admin_btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={loadingGoogle}
              className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl text-xs font-black uppercase flex items-center justify-center gap-3 transition-colors shrink-0 border border-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24" fill="none">
                <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.94 1 12 1 7.35 1 3.42 3.68 1.53 7.58l3.77 2.92C6.22 7.03 8.87 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.48-1.12 2.73-2.38 3.58v2.98h3.84c2.25-2.07 3.59-5.12 3.59-8.66z" />
                <path fill="#FBBC05" d="M5.3 14.5c-.24-.71-.38-1.47-.38-2.25s.14-1.54.38-2.25L1.53 7.08C.55 9.06 0 11.27 0 12.5s.55 3.44 1.53 5.42l3.77-2.92z" />
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.92l-3.84-2.98c-1.09.73-2.49 1.16-4.12 1.16-3.13 0-5.78-1.99-6.73-4.96l-3.77 2.92C3.42 20.32 7.35 23 12 23z" />
              </svg>
              {loadingGoogle ? 'Authenticating...' : 'Sign in with Google'}
            </button>
          </div>

          <div className="rounded-xl bg-slate-50/80 p-3.5 border border-slate-100 text-[10px] font-mono leading-normal text-slate-500">
            <p className="font-bold uppercase mb-0.5 font-sans text-slate-700">Audit Compliance Info:</p>
            <p>Accessing the ZYLO system log terminal unlocks operational pricing metrics, product CRUD vectors, and customer data boards under strict privacy policies.</p>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
