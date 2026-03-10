import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, 
    History, 
    ShieldAlert, 
    PieChart, 
    Settings,
    LogOut,
    Shield
} from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'Transactions', path: '/transactions', icon: <History size={20} /> },
        { name: 'Fraud Alerts', path: '/alerts', icon: <ShieldAlert size={20} /> },
    ];

    return (
        <aside className="w-72 glass border-r border-white/10 flex flex-col h-screen sticky top-0">
            <div className="p-8 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20 rotate-3 group hover:rotate-0 transition-transform cursor-pointer">
                    <Shield size={28} className="text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-black text-white tracking-tighter uppercase italic leading-none">FraudGuard</h1>
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-[0.2em]">Neural Engine</span>
                </div>
            </div>
            
            <nav className="flex-1 px-6 py-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => 
                            `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                                isActive 
                                ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40 translate-x-1' 
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="font-bold tracking-tight text-sm">{item.name}</span>
                    </NavLink>
                ))}
            </nav>
            
            <div className="p-6 mt-auto">
                <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-sm font-black text-white shadow-lg">
                            JD
                        </div>
                        <div>
                            <p className="text-xs font-black text-white uppercase tracking-wider">John Doe</p>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Principal Admin</p>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
