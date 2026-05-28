import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeeklyChart({ weeklyXp = [] }) {
  const data = DAYS.map((day, i) => ({ day, xp: weeklyXp[i] || 0 }));

  return (
    <div className="glass rounded-2xl p-5 border border-border/50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Weekly XP</h3>
        <span className="text-xs text-muted-foreground">Last 7 days</span>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
          <YAxis hide />
          <Tooltip
            contentStyle={{ background: 'hsl(222 47% 9%)', border: '1px solid hsl(222 47% 20%)', borderRadius: '12px', fontSize: '12px' }}
            labelStyle={{ color: 'hsl(210 40% 98%)' }}
            itemStyle={{ color: 'hsl(263 90% 75%)' }}
            formatter={(v) => [`${v} XP`, '']}
          />
          <Bar dataKey="xp" fill="url(#xpGrad)" radius={[4, 4, 0, 0]} />
          <defs>
            <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(263 90% 65%)" />
              <stop offset="100%" stopColor="hsl(189 94% 43%)" />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}