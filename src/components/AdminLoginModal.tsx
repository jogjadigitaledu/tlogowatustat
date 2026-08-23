import React, { useState, useEffect } from 'react';
import { X, Lock, ShieldCheck, AlertCircle, CheckCircle2, User, Eye, EyeOff } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  requiredActionName?: string | null;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  requiredActionName = null
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUsername('');
      setPassword('');
      setShowPassword(false);
      setErrorMsg('');
      setSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check credentials (admin: tlogowatu / @123Juara)
    if (username.trim() === 'tlogowatu' && password === '@123Juara') {
      setErrorMsg('');
      setSuccess(true);
      setTimeout(() => {
        onLoginSuccess();
        onClose();
      }, 700);
    } else {
      setErrorMsg('Username atau password yang Anda masukkan salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] animate-in zoom-in-95 duration-200">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#1b4332] text-[#c1ecd4] flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-[#7e562e] uppercase tracking-wider flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1b4332]" /> Otorisasi Pengurus Desa
            </span>
            <h2 className="text-2xl font-extrabold text-[#012d1d]">
              Login Admin Pemdes
            </h2>
            {requiredActionName ? (
              <p className="text-xs text-[#7e562e] bg-[#fdc796]/30 p-2 rounded-xl font-medium">
                🔒 Login diperlukan untuk mengakses: <span className="font-bold">{requiredActionName}</span>
              </p>
            ) : (
              <p className="text-xs text-[#717973]">
                Silakan masukkan username dan password Administrator Pemerintah Desa Tlogowatu.
              </p>
            )}
          </div>
        </div>

        {success ? (
          <div className="p-4 bg-[#c1ecd4] text-[#002114] rounded-2xl text-center space-y-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-8 h-8 text-[#1b4332] mx-auto" />
            <p className="font-extrabold text-sm">Login Berhasil!</p>
            <p className="text-xs">Membuka akses Administrator Desa...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-[#1b4332]" /> Username Admin *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#1b4332]" /> Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password admin"
                  className="w-full p-2.5 pr-10 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-bold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#717973] hover:text-[#012d1d] transition-colors p-1"
                  title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-[#c1ecd4]" />
                <span>Masuk Akun Admin</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
