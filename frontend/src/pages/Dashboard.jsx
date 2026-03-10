import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, ShieldAlert, ShieldCheck, TrendingUp } from 'lucide-react';
import StatCard from '../components/StatCard';
import { analyticsApi, alertApi } from '../api';

const Dashboard = () => {
    const [stats, setStats] = useState({ total: 0, fraud_count: 0, fraud_percentage: 0 });
    const [trends, setTrends] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [rateRes, trendRes] = await Promise.all([
                    analyticsApi.getFraudRate(),
                    analyticsApi.getTrends()
                ]);
                setStats(rateRes.data);
                // Map trends for Recharts
                const mappedTrends = trendRes.data.map(t => ({
                    time: new Date(t.time_bucket).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    total: parseInt(t.total),
                    fraud: parseInt(t.fraud_count)
                })).reverse();
                setTrends(mappedTrends);
            } catch (err) {
                console.error('Error fetching dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-full">Loading analysis...</div>;

    return (
        <div className="space-y-12 animate-slide-up font-outfit">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter italic uppercase">Intelligence <span className="text-indigo-500">Ops</span></h1>
                    <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Live Neural Monitoring Active
                    </p>
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
                    <div className="px-4 py-2 bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-indigo-600/20">
                        System Secure
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard 
                    title="Neural Payload Volume" 
                    value={stats.total.toLocaleString()} 
                    subtext="+12% from avg"
                    icon={<Activity size={24} />} 
                    color="blue" 
                />
                <StatCard 
                    title="Anomalies Neutraillized" 
                    value={stats.fraud_count.toLocaleString()} 
                    subtext={`${stats.fraud_percentage}% risk density`}
                    icon={<ShieldAlert size={24} />} 
                    color="red" 
                />
                <StatCard 
                    title="Verified Sequence" 
                    value={(stats.total - stats.fraud_count).toLocaleString()} 
                    icon={<ShieldCheck size={24} />} 
                    color="green" 
                />
                <StatCard 
                    title="Threat Index" 
                    value={`${stats.fraud_percentage > 5 ? 'Elevated' : 'Nominal'}`} 
                    subtext="Real-time check"
                    icon={<TrendingUp size={24} />} 
                    color="orange" 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-card p-10 rounded-[2.5rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                        <LineChart width={100} height={100} data={[{v:1},{v:5},{v:2}]}>
                            <Line type="monotone" dataKey="v" stroke="#6366f1" strokeWidth={5} dot={false} />
                        </LineChart>
                    </div>
                    
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight italic uppercase">Pattern Recognition</h2>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">24 Hour Temporal Density</p>
                        </div>
                        <div className="flex gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Normal</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Threats</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-[360px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trends}>
                                <defs>
                                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                <XAxis 
                                    dataKey="time" 
                                    stroke="#475569" 
                                    fontSize={10} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    dy={15}
                                />
                                <YAxis 
                                    stroke="#475569" 
                                    fontSize={10} 
                                    tickLine={false} 
                                    axisLine={false} 
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#0f172a', 
                                        borderRadius: '16px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                                        padding: '16px'
                                    }}
                                    itemStyle={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' } }
                                />
                                <Area type="monotone" dataKey="total" stroke="#6366f1" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={4} dot={{ r: 5, fill: '#6366f1', strokeWidth: 2, stroke: '#020617' }} activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }} />
                                <Area type="monotone" dataKey="fraud" stroke="#f43f5e" fillOpacity={1} fill="url(#colorFraud)" strokeWidth={4} dot={{ r: 5, fill: '#f43f5e', strokeWidth: 2, stroke: '#020617' }} activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card p-12 rounded-[2.5rem] flex flex-col justify-center items-center text-center group border border-white/5 bg-white/[0.02]">
                    <div className="relative w-48 h-48 mb-8">
                        <div className={`absolute inset-0 rounded-full border-[15px] border-slate-900 opacity-50`} />
                        <div className={`absolute inset-0 rounded-full border-[15px] border-transparent border-t-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.2)] animate-spin-slow`} style={{ animationDuration: '3s' }} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-black text-white italic tracking-tighter">{stats.fraud_percentage}%</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Risk density</span>
                        </div>
                    </div>
                    
                    <h3 className={`font-black text-2xl tracking-tighter uppercase italic leading-none ${stats.fraud_percentage > 5 ? 'text-rose-500' : 'text-indigo-400'}`}>
                        {stats.fraud_percentage > 5 ? 'Elevated Alert' : 'System Optimized'}
                    </h3>
                    <p className="text-slate-500 text-[11px] font-bold mt-4 uppercase tracking-[0.1em] px-4 leading-relaxed">
                        {stats.fraud_percentage > 5 
                            ? 'Warning: Neural clusters detected high-variance patterns. Suggesting protocol 88 lockdown.' 
                            : 'All incoming packet sequences verified against training set. Baseline security maintained.'}
                    </p>
                    
                    <button className={`mt-8 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-2xl ${stats.fraud_percentage > 5 ? 'bg-rose-600 text-white shadow-rose-600/20' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}>
                        View Analysis Matrix
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
