import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Shield, Clock, Trash2, X, Key, Pencil, Check, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';

export default function AccountInfo() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit Nama Lengkap states
  const [isEditingName, setIsEditingName] = useState(false);
  const [namaLengkap, setNamaLengkap] = useState(user?.nama_lengkap || '');
  const [savingName, setSavingName] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleStartEditName = () => {
    setNamaLengkap(user?.nama_lengkap || '');
    setProfileMessage(null);
    setIsEditingName(true);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = namaLengkap.trim();
    if (!trimmed) {
      setProfileMessage({ type: 'error', text: 'Nama user tidak boleh kosong' });
      return;
    }

    setSavingName(true);
    setProfileMessage(null);
    const result = await updateProfile(trimmed);
    setSavingName(false);

    if (result.success) {
      setProfileMessage({ type: 'success', text: result.message });
      setIsEditingName(false);
    } else {
      setProfileMessage({ type: 'error', text: result.message });
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Yakin ingin menghapus akun ini? Tindakan ini tidak dapat dibatalkan.')) return;
    
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      logout();
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      navigate('/login');
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus akun');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link 
          to="/settings" 
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Informasi Akun</h1>
          <p className="text-sm text-muted-foreground">Detail profil dan akses akun Anda.</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
        {/* Avatar and Username */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {(user?.nama_lengkap || user?.username || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              {user?.nama_lengkap || user?.username || 'Pengguna'}
            </h2>
            <p className="text-sm text-slate-400">{user?.username || '-'}</p>
          </div>
        </div>

        {profileMessage && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm flex items-center justify-between border ${
              profileMessage.type === 'success'
                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                : 'bg-red-500/20 text-red-400 border-red-500/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {profileMessage.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              <span>{profileMessage.text}</span>
            </div>
            <button onClick={() => setProfileMessage(null)} className="hover:opacity-80">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Info Grid */}
        <div className="space-y-4">
          {/* Nama Lengkap (Editable) */}
          <div className="flex items-start sm:items-center gap-3 p-4 rounded-xl bg-slate-900/50">
            <div className="p-2 bg-primary/20 rounded-lg">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-400">Nama User</p>
              {isEditingName ? (
                <form onSubmit={handleSaveName} className="mt-2 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    placeholder="Masukkan nama user"
                    maxLength={100}
                    required
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingName}
                      className="flex items-center gap-1.5 px-3 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                      <Check size={16} />
                      {savingName ? 'Menyimpan...' : 'Simpan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingName(false);
                        setNamaLengkap(user?.nama_lengkap || '');
                      }}
                      className="px-3 py-2 border border-slate-700 text-slate-300 text-sm rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-sm font-medium text-white">{user?.nama_lengkap || '-'}</p>
              )}
            </div>
            {!isEditingName && (
              <button
                onClick={handleStartEditName}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-400 bg-blue-500/10 border border-blue-500/30 rounded-lg hover:bg-blue-500/20 transition-colors"
              >
                <Pencil size={14} />
                Edit Nama
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900/50">
            <div className="p-2 bg-primary/20 rounded-lg">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-400">Username / Email</p>
              <p className="text-sm font-medium text-white">{user?.username || '-'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900/50">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-400">Role</p>
              <p className="text-sm font-medium text-white">
                {user?.role === 'admin' ? 'Administrator' : 'Pengguna'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900/50">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-400">Status Password</p>
              <p className="text-sm font-medium text-white">
                {user?.must_change_password ? (
                  <span className="text-yellow-400">Perlu diubah</span>
                ) : (
                  <span className="text-green-400">Aman</span>
                )}
              </p>
            </div>
          </div>

          {/* Ubah Password */}
          <div className="pt-6 border-t border-slate-800">
            <p className="text-xs text-slate-400 mb-3">Keamanan Akun</p>
            <button
              onClick={() => navigate('/change-password')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/20 transition-colors w-full sm:w-auto"
            >
              <Key size={18} />
              Ubah Password
            </button>
          </div>

          {/* Danger Zone */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-xs text-slate-400 mb-3">Zona Berbahaya</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-colors w-full sm:w-auto"
              >
                <Trash2 size={18} />
                Hapus Akun
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Hapus Akun</h2>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-400 text-sm">
                <strong>Peringatan:</strong> Menghapus akun akan menghilangkan semua data yang terkait. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-lg font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="flex-1 py-3 rounded-lg font-medium bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                {deleting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Hapus Akun
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
