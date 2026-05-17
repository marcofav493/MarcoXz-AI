import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, GoogleAuthProvider, signInWithPopup, 
  onAuthStateChanged, signOut, signInWithCustomToken
} from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, getDoc, collection, 
  updateDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  Code2, Play, Layout, Terminal, LogOut, Settings, 
  Zap, Shield, Clock, Crown, User, AlertCircle, CheckCircle2, ChevronRight, X, Copy, Check,
  Send, Sparkles, MessageSquare, Compass, Monitor, Smartphone, Tablet, RefreshCw, Cpu, Layers, Database
} from 'lucide-react';

const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'marcoxz-ai-app';

const MAX_FREE_GENERATIONS = 5;
const COOLDOWN_HOURS = 4;

// Helper to handle Custom Premium Modals
const CustomModal = ({ isOpen, onClose, title, message, type = 'info', actionButton }) => {
  if (!isOpen) return null;
  const colors = {
    info: 'border-blue-500 text-blue-400 bg-blue-500/10',
    error: 'border-red-500 text-red-400 bg-red-500/10',
    success: 'border-green-500 text-green-400 bg-green-500/10',
    warning: 'border-yellow-500 text-yellow-400 bg-yellow-500/10'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div className={`bg-gray-950 border ${colors[type].split(' ')[0]} p-6 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-3 mb-4">
          {type === 'error' && <AlertCircle className="w-6 h-6 text-red-400" />}
          {type === 'success' && <CheckCircle2 className="w-6 h-6 text-green-400" />}
          {type === 'warning' && <Clock className="w-6 h-6 text-yellow-400" />}
          {type === 'info' && <Zap className="w-6 h-6 text-blue-400" />}
          <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        <p className="text-gray-300 text-sm mb-6 leading-relaxed">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-gray-900 text-gray-300 hover:bg-gray-800 transition text-sm font-semibold">
            Tutup
          </button>
          {actionButton}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [currentView, setCurrentView] = useState('login'); // 'login', 'app', 'admin'
  const [userProfile, setUserProfile] = useState(null);
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setLoadingAuth(false);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await loadUserProfile(currentUser.uid);
        setCurrentView('app');
      } else {
        setCurrentView('login');
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const loadUserProfile = async (uid) => {
    try {
      const profileRef = doc(db, 'artifacts', appId, 'users', uid);
      const profileSnap = await getDoc(profileRef);
      
      if (profileSnap.exists()) {
        setUserProfile(profileSnap.data());
      } else {
        const newProfile = {
          isPremium: false,
          generationCount: 0,
          lastGenerationAt: null,
          role: 'user',
          createdAt: serverTimestamp()
        };
        await setDoc(profileRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoadingAuth(true);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setModalConfig({
        isOpen: true,
        title: 'Login Gagal',
        message: 'Gagal menghubungkan dengan Google. Silakan coba Login Tamu jika masalah berlanjut.',
        type: 'error'
      });
      setLoadingAuth(false);
    }
  };

  const handleGuestLogin = async () => {
    try {
      setLoadingAuth(true);
      await signInAnonymously(auth);
    } catch (err) {
      setModalConfig({
        isOpen: true,
        title: 'Login Gagal',
        message: 'Gagal membuat sesi Tamu baru.',
        type: 'error'
      });
      setLoadingAuth(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-blue-500 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="relative">
          <Zap className="w-14 h-14 text-blue-500 animate-bounce mb-4 mx-auto" />
          <div className="w-12 h-1.5 bg-blue-500/20 rounded-full mx-auto animate-pulse"></div>
        </div>
        <h1 className="text-3xl font-extrabold tracking-widest mt-6 bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
          MARCOX<span className="text-white">Z</span> AI
        </h1>
        <p className="text-gray-400 mt-2 text-sm font-medium tracking-wider animate-pulse">MEMULAI INTERNAL COMPILER v4.0...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-blue-500/30">
      {currentView === 'login' && (
        <LoginView 
          onGoogle={handleGoogleLogin} 
          onGuest={handleGuestLogin} 
          onAdminReq={() => setCurrentView('admin-login')} 
        />
      )}
      
      {currentView === 'admin-login' && (
        <AdminLoginView 
          onBack={() => setCurrentView('login')}
          onSuccess={() => setCurrentView('admin')}
        />
      )}

      {currentView === 'app' && userProfile && (
        <BuilderView 
          user={user} 
          profile={userProfile} 
          onLogout={handleLogout}
          refreshProfile={() => loadUserProfile(user.uid)}
          showModal={setModalConfig}
        />
      )}

      {currentView === 'admin' && (
        <AdminDashboard 
          user={user} 
          onLogout={handleLogout}
          onBack={() => setCurrentView('app')}
          showModal={setModalConfig}
        />
      )}

      <CustomModal 
        {...modalConfig} 
        onClose={() => setModalConfig({ isOpen: false })} 
      />
    </div>
  );
}

function LoginView({ onGoogle, onGuest, onAdminReq }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 relative overflow-hidden bg-gray-950">
      {/* Decorative cosmic grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] mix-blend-screen pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[140px] mix-blend-screen pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-gray-900/80 border border-gray-800 rounded-2xl shadow-2xl mb-6 relative group">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 blur-md opacity-25 group-hover:opacity-50 transition duration-300"></div>
            <Sparkles className="w-10 h-10 text-blue-400 relative z-10" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
            MarcoXz <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">AI</span>
          </h1>
          <p className="text-gray-400 font-medium text-sm lg:text-base">Elite AI Architect & Application Compiler</p>
        </div>

        <div className="bg-gray-900/40 backdrop-blur-2xl border border-gray-800/80 rounded-3xl p-8 shadow-2xl">
          <div className="space-y-4">
            <button 
              onClick={onGoogle}
              className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold py-3.5 px-4 rounded-xl hover:bg-gray-100 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-white/5"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.58c2.1-1.92 3.31-4.74 3.31-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Lanjutkan dengan Google
            </button>
            
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-800"></div>
              <span className="flex-shrink-0 mx-4 text-gray-500 text-xs font-semibold tracking-wider uppercase">atau</span>
              <div className="flex-grow border-t border-gray-800"></div>
            </div>

            <button 
              onClick={onGuest}
              className="w-full flex items-center justify-center gap-3 bg-gray-800/80 hover:bg-gray-800 text-white font-semibold py-3.5 px-4 rounded-xl active:scale-[0.98] transition-all duration-150 border border-gray-700/60"
            >
              <User className="w-5 h-5 text-gray-400" />
              Sesi Tamu Instan (Free Tier)
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button onClick={onAdminReq} className="text-xs text-gray-600 hover:text-gray-400 transition-colors tracking-wide font-medium flex items-center gap-1.5 mx-auto">
            <Shield className="w-3.5 h-3.5" /> Akses Dashboard Admin
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminLoginView({ onBack, onSuccess }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode === 'marcoxz123') {
      onSuccess();
    } else {
      setError('Kode keamanan salah.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 relative bg-gray-950">
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800/80 rounded-3xl p-8 shadow-2xl relative">
        <div className="flex items-center gap-3 mb-6 text-blue-400">
          <Shield className="w-8 h-8" />
          <h2 className="text-2xl font-bold text-white">Sistem Administrator</h2>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Passcode Administrator</label>
            <input 
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError('');
              }}
              placeholder="••••••••"
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors font-mono"
            />
          </div>
          {error && <p className="text-red-400 text-xs font-medium flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> {error}</p>}
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition duration-150 shadow-lg shadow-blue-600/10">
            Buka Kontrol Panel
          </button>
        </form>
        <button onClick={onBack} className="w-full mt-5 text-gray-500 hover:text-white text-xs transition font-semibold">
          Batalkan & Kembali
        </button>
      </div>
    </div>
  );
}

function AdminDashboard({ user, onLogout, onBack, showModal }) {
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [mockStats, setMockStats] = useState({
    totalUsers: 142,
    premiumUsers: 28,
    totalCreditsUsed: 3840,
    dailyRequests: 219
  });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'ai_settings');
        const snap = await getDoc(configRef);
        if (snap.exists()) {
          setApiKey(snap.data().geminiApiKey || '');
        }
      } catch(e) {
        console.error(e);
      }
    };
    if (user) loadConfig();
  }, [user]);

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'ai_settings');
      await setDoc(configRef, { geminiApiKey: apiKey }, { merge: true });
      showModal({
        isOpen: true,
        title: 'Konfigurasi Diperbarui',
        message: 'Kunci API Gemini Global telah disimpan dan diintegrasikan ke server MarcoXz AI.',
        type: 'success'
      });
    } catch(err) {
      showModal({
        isOpen: true,
        title: 'Pembaruan Gagal',
        message: 'Gagal merubah data konfigurasi: ' + err.message,
        type: 'error'
      });
    }
    setSaving(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-950 flex-col lg:flex-row">
      {/* Sidebar */}
      <div className="w-full lg:w-72 bg-gray-900 border-b lg:border-r border-gray-800/80 flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-gray-800 flex items-center gap-3">
            <Shield className="w-6 h-6 text-indigo-400" />
            <div>
              <h1 className="font-extrabold text-lg text-white">Console Admin</h1>
              <p className="text-[10px] text-gray-400 font-mono">v4.0.1 ALPHA DEV</p>
            </div>
          </div>
          
          <nav className="p-4 space-y-1">
            <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-500/10 text-indigo-400 rounded-xl font-semibold text-sm">
              <Settings className="w-5 h-5" /> Config Inti AI
            </button>
            <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-widest mt-6">Sistem Metrik</div>
            <div className="space-y-1">
              <div className="flex justify-between items-center px-4 py-2.5 text-xs text-gray-400 bg-gray-950/40 rounded-lg">
                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-blue-400" /> Total User</span>
                <span className="font-bold text-white font-mono">{mockStats.totalUsers}</span>
              </div>
              <div className="flex justify-between items-center px-4 py-2.5 text-xs text-gray-400 bg-gray-950/40 rounded-lg">
                <span className="flex items-center gap-1.5"><Crown className="w-3.5 h-3.5 text-yellow-500" /> Premium</span>
                <span className="font-bold text-white font-mono">{mockStats.premiumUsers}</span>
              </div>
              <div className="flex justify-between items-center px-4 py-2.5 text-xs text-gray-400 bg-gray-950/40 rounded-lg">
                <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-purple-400" /> Total Token</span>
                <span className="font-bold text-white font-mono">{mockStats.totalCreditsUsed}k</span>
              </div>
            </div>
          </nav>
        </div>

        <div className="p-6 border-t border-gray-800 space-y-2">
          <button onClick={onBack} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-800 text-gray-300 hover:text-white rounded-xl text-sm font-semibold transition">
            Kembali Ke Workspace
          </button>
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-red-400 hover:bg-red-500/10 rounded-xl text-sm font-semibold transition">
            <LogOut className="w-4 h-4" /> Log Keluar
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 lg:p-10 overflow-y-auto">
        <h2 className="text-3xl font-extrabold mb-8 text-white">Engine Dashboard & Configuration</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-indigo-900/10 to-transparent border border-gray-800 p-6 rounded-2xl">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Sesi Pembuatan</span>
              <Database className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="text-3xl font-mono font-bold text-white">{mockStats.totalCreditsUsed}</div>
            <p className="text-[11px] text-gray-500 mt-2">Seluruh waktu akumulasi aplikasi pengguna</p>
          </div>
          
          <div className="bg-gradient-to-br from-blue-900/10 to-transparent border border-gray-800 p-6 rounded-2xl">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Panggilan API Hari Ini</span>
              <Cpu className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-mono font-bold text-white">{mockStats.dailyRequests}</div>
            <p className="text-[11px] text-gray-500 mt-2">Tingkat panggilan aktif (last 24h)</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-900/10 to-transparent border border-gray-800 p-6 rounded-2xl">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Transaksi Upgrade</span>
              <Crown className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="text-3xl font-mono font-bold text-white">IDR 4.2M</div>
            <p className="text-[11px] text-gray-500 mt-2">Total estimasi laba langganan premium</p>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 lg:p-8 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-yellow-500/10 rounded-xl">
              <Zap className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">Master API Key (Google AI Studio)</h3>
              <p className="text-xs text-gray-400">Menyediakan resource pembuat kode bagi semua pengguna platform.</p>
            </div>
          </div>
          
          <div className="space-y-4 mt-6">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Gemini Pro API Key</label>
              <input 
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3.5 text-white font-mono focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            
            <div className="p-4 bg-gray-950 border border-gray-800 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-gray-400 leading-relaxed">
                Kunci ini akan diuji otomatis ketika pengguna mengajukan prompt pembuatan. Pastikan saldo kuota kuota Google AI Studio Anda memadai atau tidak ada pemblokiran.
              </p>
            </div>

            <button 
              onClick={handleSaveConfig}
              disabled={saving}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition flex items-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {saving ? 'Sinkronisasi Server...' : <><Check className="w-5 h-5" /> Terapkan Konfigurasi</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BuilderView({ user, profile, onLogout, refreshProfile, showModal }) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null); 
  const [showWorkspace, setShowWorkspace] = useState(false);
  
  // New Interactive Chat & Compilation Stages states
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      text: "Halo! Saya **MarcoXz AI**, asisten coding premium Anda. Desain layout apa yang ingin Anda rancang hari ini? Jelaskan aplikasinya dengan detail, saya akan langsung mengkompilasi kodenya!"
    }
  ]);
  const [currentStage, setCurrentStage] = useState('');
  const [compilerLogs, setCompilerLogs] = useState([]);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  const templateSuggestions = [
    { title: "SaaS Dashboard", icon: "📊", prompt: "Buat dashboard modern bergaya SaaS fintech, ada chart grafik interaktif, tabel transaksi terbaru dengan status badge berwarna-warni, mode gelap transparan, grid responsif penuh, tombol ekspor CSV, dan sidebar yang elegan." },
    { title: "Social Feed App", icon: "📱", prompt: "Aplikasi jejaring sosial mobile layout, ada feed kartu postingan dengan tombol suka & komentar interaktif, stories bar di atas dengan status aktif, panel profil popup, dan notifikasi bar meluncur dari atas." },
    { title: "Task Planner", icon: "✅", prompt: "Aplikasi To-do List atau Task Planner bergaya Trello, memiliki kolom Todo, In Progress, dan Done. Bisa tambah tugas baru, ganti status tugas ke kolom lain secara instan, filter prioritas tinggi/rendah, dan localstorage auto-save." },
    { title: "Snake retro Game", icon: "🎮", prompt: "Game Snake retro klasik dengan kanvas modern, ada kontrol sentuh arah untuk smartphone, papan skor terbaik, animasi partikel ketika memakan umpan, ganti warna ular di panel pengaturan, dan audio synth custom." }
  ];

  const triggerStageLog = async (stages, callback) => {
    setCompilerLogs([]);
    for (let i = 0; i < stages.length; i++) {
      setCurrentStage(stages[i].name);
      setCompilerLogs(prev => [...prev, `[SYSTEM] ${stages[i].detail}`]);
      await new Promise(resolve => setTimeout(resolve, stages[i].duration));
    }
    callback();
  };

  const checkLimitAndProceed = async (customPrompt = "") => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;

    if (profile.isPremium) {
      handleGenerate(finalPrompt);
      return;
    }

    const now = Date.now();
    const lastGenTime = profile.lastGenerationAt ? profile.lastGenerationAt.toMillis() : 0;
    const hoursSinceLast = (now - lastGenTime) / (1000 * 60 * 60);

    let currentCount = profile.generationCount || 0;
    if (hoursSinceLast >= COOLDOWN_HOURS) {
      currentCount = 0; 
    }

    if (currentCount >= MAX_FREE_GENERATIONS) {
      const waitTime = Math.ceil(COOLDOWN_HOURS - hoursSinceLast);
      showModal({
        isOpen: true,
        title: 'Batas Kuota Tercapai',
        message: `Anda telah memanfaatkan kuota ${MAX_FREE_GENERATIONS}x pembuatan gratis Anda. Sesi akan dipulihkan dalam ${waitTime} jam lagi, atau hapus semua batasan dengan bergabung menjadi member Premium sekarang!`,
        type: 'warning',
        actionButton: (
          <button onClick={handleUpgrade} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-950 font-extrabold hover:from-yellow-400 hover:to-yellow-500 flex items-center gap-1.5 shadow-lg shadow-yellow-500/20 text-sm">
            <Crown className="w-4 h-4" /> Buka Premium
          </button>
        )
      });
      return;
    }

    handleGenerate(finalPrompt, currentCount);
  };

  const handleUpgrade = async () => {
    try {
      const profileRef = doc(db, 'artifacts', appId, 'users', user.uid);
      await updateDoc(profileRef, { isPremium: true });
      await refreshProfile();
      showModal({
        isOpen: true,
        title: 'Selamat Datang Premium Member!',
        message: 'Akses tanpa batas, pembuatan super kencang, dan model pro sekarang aktif untuk akun Anda.',
        type: 'success'
      });
    } catch(e) {
      console.error(e);
    }
  };

  const handleGenerate = async (targetPrompt, currentCount) => {
    setIsGenerating(true);
    setChatHistory(prev => [...prev, { role: 'user', text: targetPrompt }]);
    setPrompt('');

    // Stages log for compilation simulation (makes it feel intensely real)
    const compilationStages = [
      { name: "Menganalisis Kebutuhan UI", detail: "Mengonversi prompt natural language menjadi peta arsitektur komponen...", duration: 1200 },
      { name: "Mengompilasi Modul Tailwind", detail: "Mengintegrasikan skema warna pro, grid modern, dan token desain interaktif...", duration: 1500 },
      { name: "Membangun Mekanisme Script", detail: "Menyusun fungsionalitas JavaScript, interaksi DOM, dan pencegahan error runtime...", duration: 1800 },
      { name: "Menyempurnakan Layout", detail: "Finishing touch pada animasi CSS, layout fluid, serta kompatibilitas mobile...", duration: 1100 }
    ];

    triggerStageLog(compilationStages, async () => {
      try {
        let activeApiKey = "";
        try {
          const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'ai_settings');
          const snap = await getDoc(configRef);
          if (snap.exists() && snap.data().geminiApiKey) {
            activeApiKey = snap.data().geminiApiKey;
          }
        } catch(e) { console.warn("Fallback to client default api settings."); }

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${activeApiKey}`;
        
        // Multi-turn context injection for edit requests
        const isEditing = generatedResult !== null;
        let finalContextPrompt = targetPrompt;
        if (isEditing) {
          finalContextPrompt = `Berikut adalah kode kami sebelumnya:\n\`\`\`html\n${generatedResult.code}\n\`\`\`\nUser meminta modifikasi baru ini: "${targetPrompt}". Tolong gabungkan dan perbarui keseluruhan kode di atas dengan mempertahankan fitur lama namun menambahkan implementasi baru ini secara mulus.`;
        }

        const systemInstruction = `Kamu adalah MarcoXz AI, developer pro kelas dunia. Buatkan kode aplikasi web interaktif lengkap dalam SATU FILE HTML berdasarkan instruksi pengguna.
        Wajib sertakan Tailwind CSS (via CDN) dan script interaktif. Desain harus modern, indah, animasi mulus, responsif, berkelas (dark mode default).
        Format output wajib JSON saja tanpa komentar tambahan di luar JSON:
        { 
          "title": "Nama Ringkas Aplikasi", 
          "code": "<!DOCTYPE html><html>...</html>",
          "explanation": "Penjelasan singkat perubahan atau fitur yang baru saja dibuat." 
        }
        Pastikan struktur JSON valid & kode HTML di escape dengan benar agar JSON tidak rusak.`;

        const payload = {
          contents: [{ parts: [{ text: finalContextPrompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: { responseMimeType: "application/json" }
        };

        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (data.error) throw new Error(data.error.message || "Gagal menghubungi modul Gemini.");

        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!generatedText) throw new Error("Output kosong.");

        const parsedData = JSON.parse(generatedText);

        setGeneratedResult(parsedData);
        setChatHistory(prev => [...prev, { 
          role: 'assistant', 
          text: parsedData.explanation || `Aplikasi **${parsedData.title}** telah berhasil dikompilasi! Klik tombol 'Workspace Aktif' atau klik Pratinjau untuk melihat hasilnya secara langsung.`,
          hasArtifact: true
        }]);
        
        setShowWorkspace(true);

        if (!profile.isPremium) {
          const profileRef = doc(db, 'artifacts', appId, 'users', user.uid);
          await updateDoc(profileRef, {
            generationCount: (currentCount !== undefined ? currentCount : profile.generationCount || 0) + 1,
            lastGenerationAt: serverTimestamp()
          });
          refreshProfile();
        }

      } catch (err) {
        console.error(err);
        setChatHistory(prev => [...prev, { 
          role: 'assistant', 
          text: `⚠️ **Gagal Kompilasi:** ${err.message}. Mohon cek kembali prompt Anda atau pastikan kunci server diatur dengan benar oleh Admin.` 
        }]);
      } finally {
        setIsGenerating(false);
        setCurrentStage('');
      }
    });
  };

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden relative">
      {/* Sidebar Navigation */}
      <div className="w-20 lg:w-72 border-r border-gray-900 bg-gray-900/40 backdrop-blur-2xl flex flex-col justify-between transition-all duration-300">
        <div>
          <div className="p-4 flex items-center justify-center lg:justify-start gap-3 border-b border-gray-800 h-16">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-wider hidden lg:block">
              MarcoXz <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500">AI</span>
            </span>
          </div>
          
          <div className="p-4 space-y-2">
            <div className="px-3 py-3.5 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center lg:justify-start gap-3 cursor-pointer">
              <MessageSquare className="w-5 h-5" />
              <span className="font-bold text-sm hidden lg:block">Asisten AI</span>
            </div>
            {generatedResult && (
              <div 
                onClick={() => setShowWorkspace(true)}
                className="px-3 py-3.5 text-gray-400 hover:text-white hover:bg-gray-800/40 rounded-2xl flex items-center justify-center lg:justify-start gap-3 cursor-pointer transition duration-150"
              >
                <Layout className="w-5 h-5 text-indigo-400" />
                <span className="font-bold text-sm hidden lg:block">Workspace Aktif</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-800">
          {!profile.isPremium && (
            <div className="mb-4 hidden lg:block bg-gray-950 border border-gray-800 rounded-2xl p-4">
              <div className="flex justify-between text-xs text-gray-400 mb-2 font-semibold">
                <span>Free Tier Limit</span>
                <span>{profile.generationCount || 0}/{MAX_FREE_GENERATIONS}</span>
              </div>
              <div className="w-full bg-gray-900 rounded-full h-2 mb-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min(((profile.generationCount || 0) / MAX_FREE_GENERATIONS) * 100, 100)}%` }}
                ></div>
              </div>
              <button onClick={handleUpgrade} className="w-full text-xs font-bold bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-950 py-2.5 rounded-xl flex items-center justify-center gap-1 hover:from-yellow-400 hover:to-yellow-500 transition duration-150">
                <Crown className="w-3.5 h-3.5" /> Buka Akses Premium
              </button>
            </div>
          )}
          {profile.isPremium && (
            <div className="mb-4 hidden lg:flex items-center gap-2 text-yellow-500 text-xs font-bold bg-yellow-500/10 border border-yellow-500/20 px-3 py-2.5 rounded-2xl justify-center">
              <Crown className="w-4 h-4" /> AKSES PREMIUM AKTIF
            </div>
          )}
          <button onClick={onLogout} className="w-full px-3 py-3 text-red-400 hover:bg-red-500/10 rounded-2xl flex items-center justify-center lg:justify-start gap-3 transition">
            <LogOut className="w-5 h-5" />
            <span className="hidden lg:block font-bold text-sm">Keluar</span>
          </button>
        </div>
      </div>

      {/* Chat workspace and interaction */}
      <div className="flex-1 flex flex-col bg-gray-950/20 relative">
        {/* Chat History Flow */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                {msg.role !== 'user' && (
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                  </div>
                )}
                
                <div className={`max-w-[85%] rounded-3xl p-5 leading-relaxed text-sm shadow-xl ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white border border-indigo-500/20 rounded-tr-none' 
                    : 'bg-gray-900 border border-gray-800/80 text-gray-300 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  {msg.hasArtifact && generatedResult && (
                    <div className="mt-4 pt-4 border-t border-gray-800/60 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-bold text-gray-400 font-mono">{generatedResult.title}</span>
                      </div>
                      <button 
                        onClick={() => setShowWorkspace(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <Play className="w-3 h-3" /> Jalankan & Edit
                      </button>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                    U
                  </div>
                )}
              </div>
            ))}

            {/* Simulated Live Compiler Block */}
            {isGenerating && (
              <div className="flex gap-4 justify-start animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                  <Cpu className="w-5 h-5 text-indigo-400 animate-spin" />
                </div>
                <div className="max-w-[85%] bg-gray-900 border border-gray-800 rounded-3xl p-5 rounded-tl-none w-full space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase flex items-center gap-1.5 animate-pulse">
                      <Cpu className="w-4 h-4" /> COMPILING: {currentStage}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">MarcoXz compiler v4.0</span>
                  </div>
                  
                  <div className="bg-gray-950 rounded-xl p-3 border border-gray-800 font-mono text-[11px] text-green-400 space-y-1 overflow-hidden h-28 flex flex-col justify-end">
                    {compilerLogs.map((log, idx) => (
                      <div key={idx} className="opacity-90">{log}</div>
                    ))}
                    <div className="text-white animate-pulse">&gt; Memproses output sintesis...</div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Suggestion templates if no app generated yet */}
        {!generatedResult && chatHistory.length === 1 && (
          <div className="max-w-4xl mx-auto w-full px-4 mb-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {templateSuggestions.map((item, idx) => (
              <button 
                key={idx}
                onClick={() => checkLimitAndProceed(item.prompt)}
                className="p-4 bg-gray-900/40 border border-gray-800 hover:border-indigo-500/50 hover:bg-gray-900 rounded-2xl text-left transition duration-200 group relative overflow-hidden"
              >
                <div className="text-2xl mb-2">{item.icon}</div>
                <h4 className="font-bold text-xs text-white group-hover:text-indigo-400 transition-colors mb-1">{item.title}</h4>
                <p className="text-[10px] text-gray-500 line-clamp-2">Klik untuk membuat otomatis komponen ini</p>
              </button>
            ))}
          </div>
        )}

        {/* Input area */}
        <div className="p-4 lg:p-6 bg-gray-950 border-t border-gray-900">
          <div className="max-w-4xl mx-auto relative">
            <div className="relative bg-gray-900 border border-gray-800 focus-within:border-indigo-500 rounded-2xl flex items-end p-2 transition duration-200">
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={generatedResult ? "Ketik revisi / edit, contoh: 'tambahkan dark mode' atau 'ganti background ke neon purple'..." : "Desain aplikasi / game / layout impian Anda di sini..."}
                className="w-full bg-transparent text-white px-4 py-3 max-h-36 min-h-[50px] resize-none focus:outline-none placeholder-gray-500 text-sm"
                rows="1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    checkLimitAndProceed();
                  }
                }}
              />
              <button 
                onClick={() => checkLimitAndProceed()}
                disabled={isGenerating || !prompt.trim()}
                className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-xl transition flex items-center justify-center gap-1.5 flex-shrink-0 active:scale-95"
              >
                <span className="font-bold text-xs hidden sm:block">{generatedResult ? 'Kirim Edit' : 'Compile'}</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-center text-[10px] text-gray-500 mt-2">
              Ditenagai compiler mandiri MarcoXz AI v4.0. Multi-turn edit melestarikan fungsionalitas kode sebelumnya.
            </p>
          </div>
        </div>
      </div>

      {/* Workspace Split View Overlay (Compilers Main Output) */}
      {showWorkspace && generatedResult && (
        <WorkspaceModal 
          result={generatedResult} 
          onClose={() => setShowWorkspace(false)} 
          onRecompile={(editPrompt) => checkLimitAndProceed(editPrompt)}
          isRecompiling={isGenerating}
        />
      )}
    </div>
  );
}

function WorkspaceModal({ result, onClose, onRecompile, isRecompiling }) {
  const [activeTab, setActiveTab] = useState('preview'); 
  const [copied, setCopied] = useState(false);
  const [deviceMode, setDeviceMode] = useState('desktop'); // 'desktop', 'tablet', 'mobile'
  const [editPrompt, setEditPrompt] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDeviceWidth = () => {
    if (deviceMode === 'mobile') return 'max-w-[375px] border-[8px] border-gray-800 rounded-3xl h-[85%]';
    if (deviceMode === 'tablet') return 'max-w-[768px] border-[8px] border-gray-800 rounded-3xl h-[90%]';
    return 'w-full h-full';
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col animate-in fade-in zoom-in-95 duration-200">
      {/* Upper header navigation */}
      <div className="h-16 bg-gray-900 border-b border-gray-800/80 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
          <div className="h-6 w-px bg-gray-800"></div>
          <div>
            <h3 className="font-bold text-white text-sm truncate max-w-[200px] md:max-w-md">{result.title}</h3>
            <p className="text-[10px] text-indigo-400 font-mono">Status: Kompilasi Sukses</p>
          </div>
        </div>

        {/* Tab Preview / Code Switcher */}
        <div className="flex items-center bg-gray-950 rounded-xl p-1 border border-gray-800">
          <button 
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'preview' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <Play className="w-3.5 h-3.5" /> Preview
          </button>
          <button 
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'code' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <Terminal className="w-3.5 h-3.5" /> Code
          </button>
        </div>

        {/* Copy / Version controller */}
        <div className="flex items-center gap-2">
          <button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs transition font-bold shadow-lg shadow-indigo-600/10">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        {/* PREVIEW FRAME PANEL */}
        <div className={`flex-1 flex flex-col bg-gray-900 relative ${activeTab === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
          
          {/* Mock Browser & responsive toggles */}
          <div className="h-11 bg-gray-950 border-b border-gray-900 flex items-center justify-between px-4 flex-shrink-0 text-gray-500 text-xs">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            
            {/* Device Frame controls */}
            <div className="flex items-center bg-gray-900 border border-gray-800 rounded-lg p-0.5">
              <button 
                onClick={() => setDeviceMode('desktop')} 
                className={`p-1.5 rounded ${deviceMode === 'desktop' ? 'bg-gray-800 text-white' : 'hover:text-gray-300'}`}
                title="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setDeviceMode('tablet')} 
                className={`p-1.5 rounded ${deviceMode === 'tablet' ? 'bg-gray-800 text-white' : 'hover:text-gray-300'}`}
                title="Tablet View"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setDeviceMode('mobile')} 
                className={`p-1.5 rounded ${deviceMode === 'mobile' ? 'bg-gray-800 text-white' : 'hover:text-gray-300'}`}
                title="Mobile View"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gray-900 px-4 py-1 rounded-lg border border-gray-800/80 text-[10px] font-mono tracking-wider flex items-center gap-1.5 max-w-xs truncate">
              <Shield className="w-3 h-3 text-green-400" /> preview://marcoxz-compilation
            </div>
          </div>

          {/* Actual sandboxed interactive iframe with device constraints */}
          <div className="flex-1 flex items-center justify-center p-4 bg-gray-950/40 relative">
            <div className={`w-full transition-all duration-300 flex justify-center items-center ${getDeviceWidth()}`}>
              <iframe 
                srcDoc={result.code} 
                className="w-full h-full bg-white rounded-lg shadow-2xl"
                title="Aplikasi Terkompilasi"
                sandbox="allow-scripts allow-modals"
              />
            </div>
          </div>
        </div>

        {/* RAW CODE EDITOR PANEL */}
        <div className={`w-full lg:w-1/2 lg:border-l border-gray-800/80 bg-gray-950 flex flex-col ${activeTab === 'code' ? 'flex' : 'hidden lg:flex'}`}>
          <div className="h-11 bg-gray-900 border-b border-gray-800/80 flex items-center px-4 flex-shrink-0 text-gray-400 text-xs font-mono gap-2">
            <Code2 className="w-4 h-4 text-indigo-400" /> build_output.html
          </div>
          <div className="flex-1 overflow-auto p-4 text-[12px] font-mono text-gray-400 leading-relaxed bg-gray-950">
            <pre className="whitespace-pre-wrap break-all">
              <code>{result.code}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Floating Prompt reviser directly within the preview workspace */}
      <div className="p-4 bg-gray-900 border-t border-gray-800/80 flex flex-col sm:flex-row gap-3 items-center">
        <div className="flex-1 w-full relative flex items-center bg-gray-950 border border-gray-800 focus-within:border-indigo-500 rounded-xl p-1.5 transition duration-150">
          <input 
            type="text"
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            disabled={isRecompiling}
            placeholder="Instruksikan revisi, contoh: 'tambahkan skema warna gelap', 'perbesar teks tombol'..."
            className="flex-1 bg-transparent text-white px-3 py-1.5 focus:outline-none placeholder-gray-500 text-xs"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && editPrompt.trim()) {
                onRecompile(editPrompt);
                setEditPrompt('');
              }
            }}
          />
          <button 
            onClick={() => {
              if (editPrompt.trim()) {
                onRecompile(editPrompt);
                setEditPrompt('');
              }
            }}
            disabled={isRecompiling || !editPrompt.trim()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
          >
            {isRecompiling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <><Sparkles className="w-3.5 h-3.5" /> Terapkan</>}
          </button>
        </div>
        <p className="text-[10px] text-gray-500 sm:max-w-xs text-center sm:text-left leading-tight">
          Sistem revisi langsung akan menyatukan perbaikan dan menampilkan hasilnya secara otomatis.
        </p>
      </div>
    </div>
  );
}