import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { 
  Activity, 
  BrainCircuit, 
  MessageSquare, 
  Zap, 
  Clock, 
  Database,
  ArrowRight,
  Sparkles,
  Bot
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import { 
  useGetDashboardStats, 
  getGetDashboardStatsQueryKey,
  useGetRecentActivity,
  getGetRecentActivityQueryKey,
  useGetUsageByDay,
  getGetUsageByDayQueryKey
} from "@workspace/api-client-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading = false, 
  colorClass = "text-primary"
}: { 
  title: string; 
  value: React.ReactNode; 
  icon: any;
  loading?: boolean;
  colorClass?: string;
}) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border/50 relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-medium font-mono text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${colorClass}`} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-[100px] bg-muted/50" />
        ) : (
          <div className={`text-2xl font-bold ${colorClass} tracking-tight font-mono`}>
            {value}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const [, setLocation] = useLocation();
  const [days] = useState(7);

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });

  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({
    query: { queryKey: getGetRecentActivityQueryKey() }
  });

  const { data: usage, isLoading: usageLoading } = useGetUsageByDay({ days }, {
    query: { queryKey: getGetUsageByDayQueryKey({ days }) }
  });

  return (
    <div className="flex-1 p-6 lg:p-8 overflow-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            System Overview
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Real-time telemetry and interaction metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setLocation('/chat')}
            className="bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 glow-primary transition-all"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            New Session
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Interactions" 
          value={stats?.totalMessages ?? 0} 
          icon={MessageSquare}
          loading={statsLoading}
          colorClass="text-primary"
        />
        <StatCard 
          title="Active Sessions" 
          value={stats?.totalConversations ?? 0} 
          icon={Bot}
          loading={statsLoading}
          colorClass="text-accent"
        />
        <StatCard 
          title="Stored Memories" 
          value={stats?.totalMemories ?? 0} 
          icon={Database}
          loading={statsLoading}
          colorClass="text-secondary"
        />
        <StatCard 
          title="Avg Response" 
          value={`${stats?.avgResponseTime ? (stats.avgResponseTime / 1000).toFixed(2) : '0.00'}s`} 
          icon={Clock}
          loading={statsLoading}
          colorClass="text-emerald-400"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-7 lg:grid-cols-7">
        {/* Chart */}
        <Card className="md:col-span-4 lg:col-span-5 bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-wider text-muted-foreground">Activity Telemetry (Last {days} Days)</CardTitle>
          </CardHeader>
          <CardContent className="pl-0">
            {usageLoading ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 glow-primary">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                </div>
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={usage ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `${value}`}
                    />
                    <RechartsTooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--foreground))',
                        borderRadius: '0.5rem',
                        fontFamily: 'var(--font-mono)'
                      }}
                      labelFormatter={(label) => new Date(label).toLocaleDateString()}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="messages" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorMessages)" 
                      activeDot={{ r: 4, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="md:col-span-3 lg:col-span-2 bg-card/50 backdrop-blur border-border/50 flex flex-col">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-wider text-muted-foreground">System Log</CardTitle>
            <CardDescription>Latest interaction events</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden px-2">
            <ScrollArea className="h-[300px] px-4">
              {activityLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-start gap-4">
                      <Skeleton className="h-8 w-8 rounded-full bg-muted/50" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-full bg-muted/50" />
                        <Skeleton className="h-3 w-2/3 bg-muted/50" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : activity?.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm font-mono py-8">
                  No recent activity logged.
                </div>
              ) : (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {activity?.map((item) => {
                    let Icon = Zap;
                    let colorClass = "text-muted-foreground bg-muted";
                    
                    if (item.type === "conversation") {
                      Icon = MessageSquare;
                      colorClass = "text-primary bg-primary/10 border-primary/20";
                    } else if (item.type === "memory") {
                      Icon = Database;
                      colorClass = "text-secondary bg-secondary/10 border-secondary/20";
                    } else if (item.type === "message") {
                      Icon = Bot;
                      colorClass = "text-accent bg-accent/10 border-accent/20";
                    }

                    return (
                      <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full border shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 bg-background border-border">
                          <Icon className={`h-4 w-4 ${colorClass.split(' ')[0]}`} />
                        </div>
                        
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg border border-border/50 bg-card/30 backdrop-blur shadow-sm hover:border-primary/30 transition-colors">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-xs font-medium text-foreground">{item.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{item.description}</p>
                          <time className="text-[10px] font-mono text-muted-foreground/70">
                            {new Date(item.createdAt).toLocaleString()}
                          </time>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
