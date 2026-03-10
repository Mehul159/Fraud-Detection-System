import React from 'react';

const StatCard = ({ title, value, subtext, icon, color = 'blue' }) => {
    const colorClasses = {
        blue: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
        red: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
        green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        orange: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    };

    return (
        <div className="glass-card p-6 rounded-[2rem] border border-white/5 transition-all duration-500 hover:-translate-y-2 group">
            <div className="flex items-center justify-between mb-6">
                <div className={`p-4 rounded-2xl border ${colorClasses[color]} shadow-inner`}>
                    {icon}
                </div>
                {subtext && (
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-white/5 px-2 py-1 rounded-lg">
                        {subtext}
                    </span>
                )}
            </div>
            
            <div>
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-[.2em] mb-1">{title}</p>
                <h3 className="text-3xl font-black text-white tracking-tighter">{value}</h3>
            </div>
            
            <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full bg-current opacity-30 ${colorClasses[color].split(' ')[1]}`} style={{ width: '60%' }} />
            </div>
        </div>
    );
};

export default StatCard;
