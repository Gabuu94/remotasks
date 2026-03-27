import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useBalance } from "@/hooks/useBalance";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, Lock, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import WithdrawModal from "@/components/WithdrawModal";
import PackagePopup from "@/components/PackagePopup";
import WithdrawalNotifications from "@/components/WithdrawalNotifications";
import { Badge } from "@/components/ui/badge";

const categoryFilters = ["All", "CODE", "MATH", "WRITING", "RESEARCH", "EVAL", "SAFETY", "LANG", "DATA"];

const categoryMap: Record<string, string> = {
  "Code Review": "CODE", "Mathematics": "MATH", "Research & Writing": "WRITING",
  "Data Annotation": "DATA", "AI Evaluation": "EVAL", "Safety & Alignment": "SAFETY",
  "Prompt Engineering": "CODE", "Translation": "LANG", "Creative Writing": "WRITING", "Documentation": "WRITING",
};

const categoryColors: Record<string, string> = {
  CODE: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  MATH: "bg-red-500/10 text-red-400 border-red-500/30",
  WRITING: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  RESEARCH: "bg-green-500/10 text-green-400 border-green-500/30",
  EVAL: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  SAFETY: "bg-red-500/10 text-red-400 border-red-500/30",
  LANG: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  DATA: "bg-green-500/10 text-green-400 border-green-500/30",
};

export default function Dashboard() {
  const { user } = useAuth();
  const { isActive } = useSubscription();
  const { balance } = useBalance();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showPackagePopup, setShowPackagePopup] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tasks").select("*").eq("is_active", true);
      if (error) throw error;
      return data;
    },
  });

  const filteredTasks = tasks?.filter((task) => {
    if (activeFilter === "All") return true;
    const tag = categoryMap[task.category] || task.category.toUpperCase();
    return tag === activeFilter;
  });

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: completions } = useQuery({
    queryKey: ["completions-stats", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("task_completions").select("*").eq("user_id", user!.id);
      return data || [];
    },
    enabled: !!user,
  });

  const getCompletion = (taskId: string) => completions?.find((c) => c.task_id === taskId);
  const tasksCompleted = completions?.filter((c) => c.status === "approved").length || 0;
  const freeTaskLimit = 2;
  const hasReachedFreeLimit = !isActive && tasksCompleted >= freeTaskLimit;
  const availableTasks = 413;
  const firstName = profile?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "User";

  const today = new Date();
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateStr = `${dayNames[today.getDay()]}, ${monthNames[today.getMonth()]} ${today.getDate()}`;

  // Refetch balance on component mount to ensure fresh data from Assessment bonus claims
  useEffect(() => {
    if (user?.id) {
      queryClient.refetchQueries({ queryKey: ["profile-balance", user.id] });
      queryClient.refetchQueries({ queryKey: ["profile", user.id] });
    }
  }, [user?.id, queryClient]);

  const handleWithdraw = () => {
    setShowWithdraw(true);
  };

  const handleTaskClick = (taskId?: string) => {
    if (!isActive && hasReachedFreeLimit) {
      setShowPackagePopup(true);
      return;
    }

    if (taskId) {
      navigate(`/dashboard/tasks/${taskId}`);
    }
  };

  return (
    <div style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h1 className="text-2xl font-bold">{firstName}</h1>
          <p className="text-sm text-muted-foreground">{dateStr}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-500/20">
          <span className="text-lg">✅</span>
        </div>
      </div>

      {/* Balance Card */}
      <div className="mb-6 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="h-6 w-6 text-green-400" />
          <span className="text-sm text-muted-foreground">Available Balance</span>
        </div>
        <p className="text-4xl font-bold">KES {balance.toLocaleString()}.00</p>
        <button
          onClick={handleWithdraw}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-green-500 py-3 text-lg font-bold text-white hover:bg-green-600"
        >
          💸 Withdraw
        </button>
      </div>

      {/* Stats Row */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Available Tasks</p>
          <p className="mt-1 text-xl font-bold">{availableTasks}+ </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Available</p>
          <p className="mt-1 text-xl font-bold">24 hrs</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Active Users</p>
          <p className="mt-1 text-xl font-bold">1,280</p>
        </div>
      </div>

      {/* Live Withdrawals */}
      <div className="mb-4">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
          <span>🌍</span> Live Withdrawals
          <span className="rounded-full bg-green-500/20 px-2 py-1 text-xs font-semibold text-green-400">LIVE</span>
        </h2>
        <WithdrawalNotifications />
      </div>

      {/* Start Earning - Task Listings */}
      <div className="mb-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <span>💼</span> Start Earning
        </h2>

        <div className="mb-4 flex flex-wrap gap-2">
          {categoryFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                activeFilter === filter
                  ? "border-purple-500 bg-purple-500/10 text-purple-400"
                  : "border-border text-muted-foreground hover:border-purple-500/50 hover:text-foreground"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {tasksLoading ? (
          <div className="grid gap-4 grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-48 animate-pulse rounded-xl border border-border bg-card" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2">
            {filteredTasks?.length ? (
              filteredTasks.map((task) => {
                const completion = getCompletion(task.id);
                const isCompleted = completion?.status === "approved";
                const tag = categoryMap[task.category] || task.category.toUpperCase().slice(0, 6);
                const tagColor = categoryColors[tag] || "bg-purple-500/10 text-purple-400 border-purple-500/30";

                return (
                  <div key={task.id} className="flex flex-col rounded-2xl border border-border bg-card p-4">
                    <Badge variant="outline" className={`mb-2 w-fit text-[10px] font-semibold ${tagColor}`}>
                      {tag}
                    </Badge>
                    <h3 className="mb-1 text-sm font-bold leading-tight">{task.title}</h3>
                    <p className="mb-2 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
                    <p className="mb-3 text-xs font-semibold text-green-400">KES {task.reward} per task</p>

                    {isCompleted ? (
                      <button className="mt-auto flex w-full items-center justify-center gap-1 rounded-xl bg-green-500/10 py-2 text-xs font-semibold text-green-400">
                        <CheckCircle className="h-3 w-3" /> Completed
                      </button>
                    ) : hasReachedFreeLimit ? (
                      <button
                        onClick={() => setShowPackagePopup(true)}
                        className="mt-auto flex w-full items-center justify-center gap-1 rounded-xl bg-purple-500/10 py-2 text-xs font-semibold text-purple-400"
                      >
                        <Lock className="h-3 w-3" /> Upgrade to Unlock
                      </button>
                    ) : (
                      <button
                        onClick={() => handleTaskClick(task.id)}
                        className="mt-auto flex w-full items-center justify-center gap-1 rounded-xl bg-green-500 py-2 text-xs font-bold text-white hover:bg-green-600"
                      >
                        Start Earning →
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
                No tasks available for this category.
              </p>
            )}
          </div>
        )}
      </div>

      {showWithdraw && (
        <WithdrawModal balance={balance} onClose={() => setShowWithdraw(false)} isActive={isActive} />
      )}

      {showPackagePopup && (
        <PackagePopup onClose={() => setShowPackagePopup(false)} />
      )}
    </div>
  );
}
