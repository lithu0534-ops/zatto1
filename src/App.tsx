import { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { Package, Users, ShoppingCart, LogOut, LayoutDashboard, Search, Plus, ExternalLink, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
interface Reseller {
  id: string;
  name: string;
  email: string;
  phone: string;
  tier: 'Silver' | 'Gold' | 'Platinum';
  status: 'Active' | 'Inactive' | 'Pending';
  region: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'resellers' | 'inventory' | 'orders'>('dashboard');
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        // Check if admin - bootstrapping with user's email
        setIsAdmin(u.email === 'lithu0534@gmail.com');
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && isAdmin) {
      const q = query(collection(db, 'resellers'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reseller));
        setResellers(list);
      }, (error) => {
        console.error("Snapshot error:", error);
      });
      return () => unsubscribe();
    }
  }, [user, isAdmin]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#141414] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-[#141414]">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-[#141414] mb-2 uppercase">Nexus</h1>
            <p className="text-[#141414]/60 font-serif italic text-sm">Reseller Management System</p>
          </div>
          <button 
            onClick={login}
            className="w-full bg-[#141414] text-[#E4E3E0] py-4 rounded-xl flex items-center justify-center gap-3 font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
            id="login-button"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414]">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 border-r border-[#141414] flex flex-col p-6 z-10">
        <div className="mb-12">
          <h1 className="text-2xl font-bold tracking-tighter uppercase mb-0.5">Nexus</h1>
          <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest leading-none">v1.2 // Central DB</span>
        </div>

        <nav className="flex-1 space-y-1">
          <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard size={18} />} label="Overview" />
          <NavItem active={view === 'resellers'} onClick={() => setView('resellers')} icon={<Users size={18} />} label="Resellers" />
          <NavItem active={view === 'inventory'} onClick={() => setView('inventory')} icon={<Package size={18} />} label="Inventory" />
          <NavItem active={view === 'orders'} onClick={() => setView('orders')} icon={<ShoppingCart size={18} />} label="Orders" />
        </nav>

        <div className="pt-6 border-t border-[#141414]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#141414] text-[#E4E3E0] flex items-center justify-center text-xs font-bold ring-1 ring-offset-2 ring-[#141414]/20 overflow-hidden">
              {user.photoURL ? <img src={user.photoURL} alt="Profile" referrerPolicy="no-referrer" /> : user.displayName?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{user.displayName}</p>
              <p className="text-[10px] opacity-50 truncate font-mono uppercase">{isAdmin ? 'System Admin' : 'Reseller Account'}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-lg hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
            id="logout-button"
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-64 min-h-screen">
        <header className="h-20 border-b border-[#141414] flex items-center justify-between px-8 bg-[#E4E3E0]/80 backdrop-blur sticky top-0 z-[5]">
          <h2 className="font-serif italic text-xl capitalize">{view}</h2>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={16} />
              <input 
                type="text" 
                placeholder="Search database..." 
                className="bg-transparent border border-[#141414] rounded-full py-1.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-[#141414] w-64"
                id="search-input"
              />
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2 text-green-700 bg-green-100 px-3 py-1 rounded-full border border-green-200">
                <ShieldCheck size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Admin</span>
              </div>
            )}
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {view === 'dashboard' && <Dashboard key="dash" resellers={resellers} />}
            {view === 'resellers' && <ResellerList key="list" resellers={resellers} isAdmin={isAdmin} />}
            {view === 'inventory' && <ComingSoon title="Inventory Management" key="inv" />}
            {view === 'orders' && <ComingSoon title="Order Tracking" key="ord" />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-[#141414] text-[#E4E3E0] shadow-lg translate-x-1' 
          : 'hover:bg-[#141414]/5 opacity-60 hover:opacity-100'
      }`}
      id={`nav-${label.toLowerCase()}`}
    >
      {icon}
      <span className="text-sm font-bold uppercase tracking-tight">{label}</span>
    </button>
  );
}

function Dashboard({ resellers }: { resellers: Reseller[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Resellers" value={resellers.length} trend="+12% VS MTD" />
        <StatCard label="Active Orders" value="482" trend="+5% VS MTD" />
        <StatCard label="Pending Apps" value={resellers.filter(r => r.status === 'Pending').length} />
        <StatCard label="Revenue (MTD)" value="$42.8k" trend="+18% VS MTD" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#141414] p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold uppercase text-xs tracking-widest opacity-50">Recent Reseller Activity</h3>
            <button className="text-[10px] font-bold border-b border-[#141414] pb-0.5" id="view-all-activity">View Full Log</button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-[#141414]/10 last:border-0 border-dashed" id={`activity-${i}`}>
                <div className="flex items-center gap-4 text-[#141414]">
                  <div className="w-10 h-10 rounded-full bg-[#E4E3E0] flex items-center justify-center font-mono text-[10px] border border-[#141414]/10">0{i}</div>
                  <div>
                    <p className="text-sm font-bold">Reseller Stock Updated</p>
                    <p className="text-[10px] opacity-40 font-mono uppercase tracking-tight">Enterprise Solutions SE // {i*25}m ago</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold">BATCH_00{i}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-[#141414] text-[#E4E3E0] rounded-2xl p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold uppercase text-[10px] tracking-widest opacity-50">Quick Actions</h3>
              <LayoutDashboard size={16} className="opacity-20" />
            </div>
            <div className="space-y-3">
              <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all hover:scale-[1.02]" id="btn-add-reseller">
                <Plus size={14} /> Add Reseller
              </button>
              <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all hover:scale-[1.02]" id="btn-export-data">
                <ExternalLink size={14} /> Export CSV
              </button>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 mt-8">
            <div className="flex items-center justify-between opacity-30 text-[9px] font-mono uppercase tracking-widest">
              <span>Status</span>
              <span className="text-green-400">Connected</span>
            </div>
            <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-green-400 w-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, trend }: { label: string, value: string | number, trend?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#141414] p-6 shadow-sm flex flex-col justify-between" id={`stat-${label.toLowerCase().replace(/ /g, '-')}`}>
      <div>
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1 block leading-none">{label}</span>
        <h4 className="text-4xl font-bold tracking-tighter leading-none">{value}</h4>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-1.5 font-mono text-[9px] font-bold text-green-600 bg-green-50 self-start px-2 py-0.5 rounded border border-green-100 uppercase tracking-tighter">
          {trend}
        </div>
      )}
    </div>
  );
}

function ResellerList({ resellers, isAdmin }: { resellers: Reseller[], isAdmin: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-white rounded-2xl border border-[#141414] overflow-hidden shadow-xl"
    >
      <div className="p-6 border-b border-[#141414] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#141414]/2">
        <div>
          <h3 className="font-bold uppercase text-[10px] tracking-widest opacity-40">Reseller Directory</h3>
          <p className="text-xs font-serif italic italic opacity-60">Complete database of verified partners</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 text-[10px] font-mono opacity-40 mr-4 uppercase">
            <span>Total: {resellers.length} Records</span>
          </div>
          <button className="bg-[#141414] text-[#E4E3E0] px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-transform shadow-lg" id="add-new-reseller">Add New Partner</button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left" id="reseller-table">
          <thead>
            <tr className="border-b border-[#141414] border-dashed">
              <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest opacity-30">Partner Identification</th>
              <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest opacity-30">Tiering</th>
              <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest opacity-30">Geographic Region</th>
              <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest opacity-30">System Status</th>
              <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest opacity-30">Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141414]/10">
            {resellers.map((r) => (
              <tr key={r.id} className="hover:bg-[#141414]/2 transition-all cursor-pointer group border-l-4 border-transparent hover:border-l-[#141414]" id={`reseller-row-${r.id}`}>
                <td className="px-8 py-5">
                  <div className="font-bold text-sm tracking-tight group-hover:underline">{r.name}</div>
                  <div className="text-[10px] opacity-40 font-mono tracking-tight">{r.email}</div>
                </td>
                <td className="px-8 py-5">
                  <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
                    r.tier === 'Platinum' ? 'bg-[#141414] text-[#E4E3E0]' : 
                    r.tier === 'Gold' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-gray-100 text-gray-500 border border-gray-200'
                  }`}>
                    {r.tier}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <span className="text-[11px] font-mono uppercase opacity-60">{r.region || '—'}</span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2 leading-none">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      r.status === 'Active' ? 'bg-green-500 ring-4 ring-green-500/10' : 
                      r.status === 'Pending' ? 'bg-orange-400 animate-pulse ring-4 ring-orange-500/10' : 
                      'bg-gray-400 ring-4 ring-gray-100'
                    }`} />
                    <span className="text-[10px] font-bold uppercase tracking-tight">{r.status}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-[#141414] hover:text-white transition-all opacity-0 group-hover:opacity-100" id={`edit-${r.id}`}>
                      <ExternalLink size={14} />
                    </button>
                    {isAdmin && <ShieldCheck size={14} className="opacity-20" />}
                  </div>
                </td>
              </tr>
            ))}
            {resellers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-32 text-center">
                  <div className="max-w-xs mx-auto">
                    <p className="text-xl font-serif italic italic opacity-20 mb-4">No records found within current scope.</p>
                    {!isAdmin && (
                      <p className="text-[10px] font-mono uppercase tracking-widest opacity-30">
                        Admin authorization required to browse global directory.
                      </p>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function ComingSoon({ title }: { title: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-[65vh] flex items-center justify-center border-2 border-dashed border-[#141414]/10 rounded-[2.5rem] bg-white/30 backdrop-blur-sm"
    >
      <div className="text-center p-12">
        <div className="w-16 h-16 bg-[#141414]/5 rounded-full flex items-center justify-center mx-auto mb-6">
          <Plus className="opacity-20" size={32} />
        </div>
        <h3 className="text-2xl font-bold uppercase tracking-[0.2em] opacity-20 mb-3">{title}</h3>
        <p className="font-serif italic italic opacity-40 max-w-sm mx-auto">
          This system module is currently being optimized for high-throughput transactional synchronization.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <div className="w-20 h-[1px] bg-[#141414]/10"></div>
          <span className="text-[9px] font-mono uppercase tracking-widest opacity-30">Awaiting Deployment</span>
          <div className="w-20 h-[1px] bg-[#141414]/10"></div>
        </div>
      </div>
    </motion.div>
  );
}
