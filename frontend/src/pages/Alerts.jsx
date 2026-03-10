import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, MapPin, Tablet, ShieldAlert, ShieldCheck } from 'lucide-react';
import { alertApi } from '../api';

const Alerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await alertApi.getAlerts();
                setAlerts(res.data);
            } catch (err) {
                console.error('Error fetching alerts:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchAlerts();
    }, []);

    return (
        <div className="space-y-12 animate-slide-up font-outfit">
            <header>
                <h1 className="text-4xl font-black text-rose-500 tracking-tighter italic uppercase">Threat <span className="text-white">Intelligence</span></h1>
                <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-2">Critical anomaly clusters requiring architect intervention</p>
            </header>

            <div className="space-y-8">
                {alerts.map((alert) => (
                    <div key={alert.id} className="glass-card border-l-[12px] border-rose-500 p-10 rounded-[2.5rem] shadow-2xl flex justify-between items-center group hover:bg-white/[0.05] transition-all relative overflow-hidden bg-rose-500/[0.02]">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity rotate-12 group-hover:rotate-0 duration-700">
                            <AlertTriangle size={200} />
                        </div>
                        <div className="flex gap-10 relative z-10">
                            <div className="bg-rose-500/20 text-rose-500 p-6 rounded-3xl h-fit border border-rose-500/30 shadow-2xl shadow-rose-500/20 group-hover:scale-110 transition-transform duration-500">
                                <ShieldAlert size={48} />
                            </div>
                            <div className="space-y-6">
                                <div className="flex items-center gap-6">
                                    <span className="px-4 py-1.5 bg-rose-500 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg shadow-rose-500/30">
                                        LVL: {alert.risk_level}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-black flex items-center gap-3 uppercase tracking-widest italic">
                                        <Clock size={14} className="text-rose-500/50" /> Initial Detection {new Date(alert.created_at).toLocaleTimeString()}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-white tracking-tight italic uppercase">{alert.message}</h3>
                                <div className="flex gap-6">
                                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-black uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                                        <MapPin size={16} className="text-indigo-400" /> 
                                        <span>Identity: <span className="text-white">#{alert.user_id}</span></span>
                                    </div>
                                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-black uppercase tracking-widest bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                                        <Tablet size={16} className="text-indigo-400" /> 
                                        <span>Payload: <span className="text-white">${parseFloat(alert.amount).toFixed(2)}</span></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-4 relative z-10 w-48">
                            <button className="py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-rose-600/30 active:scale-95 leading-none">
                                Lock Axis
                            </button>
                            <button className="py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-white/5 active:scale-95 leading-none">
                                Discard Vector
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {alerts.length === 0 && !loading && (
                <div className="glass-card rounded-[3rem] p-32 text-center border-2 border-dashed border-white/5 bg-white/[0.01]">
                    <div className="bg-emerald-500/10 text-emerald-500 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 shadow-2xl shadow-emerald-500/10">
                        <ShieldCheck size={48} />
                    </div>
                    <p className="font-black text-2xl text-white uppercase italic tracking-tighter">Perimeter Integrity Maintained</p>
                    <p className="text-[10px] text-slate-600 font-black mt-3 uppercase tracking-[0.3em]">Neural engine identifies no pending threat sequences.</p>
                </div>
            )}
        </div>
    );
};

export default Alerts;
