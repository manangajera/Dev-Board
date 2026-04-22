import React, { useEffect, useState } from 'react';
import { getOverviewAPI, getDailyAPI, getWeeklyAPI, getTechStackAPI, getHeatmapAPI } from '../api/analyticsApi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { Flame, Target, Trophy, Clock, Code2 } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { cn } from '../utils/cn';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState(null);
  const [techData, setTechData] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [overviewRes, dailyRes, weeklyRes, techRes, heatmapRes] = await Promise.all([
          getOverviewAPI(),
          getDailyAPI(14),
          getWeeklyAPI(),
          getTechStackAPI(),
          getHeatmapAPI()
        ]);
        setOverview(overviewRes.data.data);
        setDailyData(dailyRes.data.data);
        setWeeklyData(weeklyRes.data.data);
        setTechData(techRes.data.data);
        setHeatmapData(heatmapRes.data.data);
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (isLoading || !overview) {
    return (
      <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
        <div>
          <div className="h-8 w-64 bg-bg-card rounded mb-2"></div>
          <div className="h-4 w-48 bg-bg-card rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-bg-card rounded-xl"></div>
          <div className="h-32 bg-bg-card rounded-xl"></div>
          <div className="h-32 bg-bg-card rounded-xl"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-bg-card rounded-xl"></div>
          <div className="h-96 bg-bg-card rounded-xl"></div>
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-bg-secondary border border-border p-3 rounded-lg shadow-xl !outline-none z-50">
          <p className="text-sm font-bold text-text-primary mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-sm font-medium" style={{ color: p.color || 'var(--color-accent)' }}>
              {p.name}: {p.name.includes('duration') || p.name.includes('minutes') ? `${p.value}m` : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getTrendData = () => {
    if (!weeklyData) return { trend: 0, text: 'No data' };
    const { thisWeek, lastWeek } = weeklyData;
    if (!lastWeek.minutes && thisWeek.minutes > 0) return { trend: 100, text: 'New activity' };
    if (!lastWeek.minutes && !thisWeek.minutes) return { trend: 0, text: 'No activity' };
    const diff = thisWeek.minutes - lastWeek.minutes;
    return { trend: Math.round((diff / lastWeek.minutes) * 100), text: 'vs last week' };
  };
  const { trend, text: trendText } = getTrendData();
  const today = new Date();
  const trailingDays = 364; 
  const startDate = subDays(today, trailingDays);
  const paddingDays = startDate.getDay();
  
  const heatmapCells = [];
  for (let i = 0; i < paddingDays; i++) {
    heatmapCells.push({ isPadding: true, id: `pad-${i}` });
  }
  for (let i = 0; i <= trailingDays; i++) {
    const d = subDays(today, trailingDays - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const activeData = heatmapData.find(x => x.date === dateStr);
    
    let classes = 'bg-bg-primary border border-border/50';
    if (activeData) {
      if (activeData.minutes < 30) classes = 'bg-accent/30';
      else if (activeData.minutes < 90) classes = 'bg-accent/60';
      else if (activeData.minutes < 180) classes = 'bg-accent/80';
      else classes = 'bg-accent';
    }

    heatmapCells.push({
      isPadding: false,
      id: dateStr,
      dateStr,
      classes,
      minutes: activeData ? activeData.minutes : 0
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-10">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <Target className="text-accent" />
          Analytics & Insights
        </h1>
        <p className="text-text-secondary mt-1">Deep dive into your productivity patterns.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-bg-card to-bg-card/50 border border-border rounded-xl p-6 relative overflow-hidden group hover:border-accent/30 transition-colors">
          <Flame className="absolute -right-6 -top-6 text-accent opacity-10 w-32 h-32 group-hover:scale-110 transition-transform" />
          <h3 className="text-text-muted text-sm font-medium mb-1 relative z-10 flex items-center gap-2">
            <Flame size={16} className="text-accent" /> Current Streak
          </h3>
          <div className="flex items-end gap-2 relative z-10 mt-2">
            <span className="text-4xl font-bold text-text-primary tabular-nums">{overview.current_streak}</span>
            <span className="text-text-secondary mb-1">days</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-bg-card to-bg-card/50 border border-border rounded-xl p-6 relative overflow-hidden group hover:border-success/30 transition-colors">
          <Trophy className="absolute -right-6 -top-6 text-success opacity-10 w-32 h-32 group-hover:scale-110 transition-transform" />
          <h3 className="text-text-muted text-sm font-medium mb-1 relative z-10 flex items-center gap-2">
            <Trophy size={16} className="text-success" /> Longest Streak
          </h3>
          <div className="flex items-end gap-2 relative z-10 mt-2">
            <span className="text-4xl font-bold text-text-primary tabular-nums">{overview.longest_streak}</span>
            <span className="text-text-secondary mb-1">days</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-bg-card to-bg-card/50 border border-border rounded-xl p-6 relative overflow-hidden group hover:border-info/30 transition-colors">
          <Clock className="absolute -right-6 -top-6 text-info opacity-10 w-32 h-32 group-hover:scale-110 transition-transform" />
          <h3 className="text-text-muted text-sm font-medium mb-1 relative z-10 flex items-center gap-2">
            <Clock size={16} className="text-info" /> Weekly Trend
          </h3>
          <div className="flex items-end gap-2 relative z-10 mt-2">
            <span className={cn("text-4xl font-bold tabular-nums", trend >= 0 ? "text-success" : "text-danger")}>
              {trend > 0 ? '+' : ''}{trend}%
            </span>
            <span className="text-text-secondary mb-1">{trendText}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 bg-bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2 shrink-0">
            <Clock size={18} className="text-accent" /> Time Invested (Last 14 Days)
          </h3>
          {dailyData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg bg-bg-secondary/30 mt-2">
              <Clock className="text-text-muted mb-2 opacity-50" size={32} />
              <p className="text-text-muted text-sm">No coding sessions recorded recently.</p>
            </div>
          ) : (
            <div className="h-72 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#9ca3af" 
                    fontSize={12} 
                    tickFormatter={(val) => val.split('-').slice(1).join('/')} 
                    axisLine={false} 
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis stroke="#9ca3af" fontSize={12} axisLine={false} tickLine={false} dx={-10} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} />
                  <Area type="monotone" dataKey="minutes" stroke="var(--color-accent)" strokeWidth={3} fillOpacity={1} fill="url(#colorMinutes)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2 shrink-0">
            <Code2 size={18} className="text-accent" /> Top Technologies
          </h3>
          {techData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg bg-bg-secondary/30 mt-2">
              <Code2 className="text-text-muted mb-2 opacity-50" size={32} />
              <p className="text-text-muted text-sm text-center px-4">Log tech stacks to see distribution.</p>
            </div>
          ) : (
            <div className="h-72 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={techData.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" horizontal={false} />
                  <XAxis type="number" stroke="#9ca3af" fontSize={12} hide />
                  <YAxis dataKey="name" type="category" stroke="#e5e7eb" fontSize={12} axisLine={false} tickLine={false} width={80} />
                  <Tooltip cursor={{fill: '#1f2937'}} content={<CustomTooltip />} />
                  <Bar dataKey="total_minutes" name="minutes" fill="var(--color-accent)" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 bg-bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Code2 size={18} className="text-accent" /> 365-Day Consistency Map
            </h3>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span>Less</span>
              <div className="w-3 h-3 rounded-sm bg-bg-primary border border-border/50" />
              <div className="w-3 h-3 rounded-sm bg-accent/30" />
              <div className="w-3 h-3 rounded-sm bg-accent/60" />
              <div className="w-3 h-3 rounded-sm bg-accent/80" />
              <div className="w-3 h-3 rounded-sm bg-accent" />
              <span>More</span>
            </div>
          </div>
          
          <div className="overflow-x-auto pb-4 custom-scrollbar">
            <div className="flex gap-2">
              <div className="hidden md:flex flex-col justify-between py-[2px] text-[10px] text-text-muted font-medium w-6 shrink-0 mt-[1px]">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>
              
              <div className="min-w-max grid grid-rows-7 grid-flow-col gap-[4px] mx-2 md:mx-0">
                {heatmapCells.map((cell) => {
                  if (cell.isPadding) {
                    return <div key={cell.id} className="w-[14px] h-[14px] bg-transparent" />;
                  }
                  return (
                    <div 
                      key={cell.id}
                      className={cn("w-[14px] h-[14px] rounded-[3px] transition-transform hover:scale-110 cursor-pointer group", cell.classes)}
                      title={cell.minutes > 0 ? `${cell.minutes}m - ${cell.dateStr}` : `No activity on ${cell.dateStr}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
