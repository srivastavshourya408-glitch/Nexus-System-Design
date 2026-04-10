import { Link, useLocation } from "wouter";
import { Activity, MessageSquare, BrainCircuit, Settings, Hexagon } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Activity },
  { name: "Nexus Chat", href: "/chat", icon: MessageSquare },
  { name: "Memories", href: "/memories", icon: BrainCircuit },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-64 flex-col bg-card border-r border-border">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border bg-background/50">
        <Hexagon className="h-6 w-6 text-primary mr-3" />
        <span className="text-lg font-bold tracking-wider uppercase text-foreground">
          Nexus<span className="text-primary">AI</span>
        </span>
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto pt-6 px-3">
        <div className="space-y-1">
          <div className="px-3 text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
            System Modules
          </div>
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary glow-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 shrink-0 transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
      
      <div className="p-4 border-t border-border bg-background/50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 glow-primary">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-foreground">System Online</span>
            <span className="text-[10px] font-mono text-primary">v2.4.0-stable</span>
          </div>
        </div>
      </div>
    </div>
  );
}
