import { useAuth } from "@/hooks/useAuth";
import { useBalance } from "@/hooks/useBalance";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

export default function Debug() {
  const { user } = useAuth();
  const { balance } = useBalance();
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const testClaimBonus = async () => {
    setLoading(true);
    try {
      console.log("Testing bonus claim for user:", user?.id);
      
      // First check current profile state
      const { data: profileBefore } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      console.log("Profile before claim:", profileBefore);
      
      // Call the edge function
      const { data, error } = await supabase.functions.invoke("claim-bonus");
      console.log("Claim bonus response:", { data, error });
      
      // Check profile after claim
      const { data: profileAfter } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      console.log("Profile after claim:", profileAfter);
      
      const result = {
        profileBefore,
        response: { data, error },
        profileAfter,
      };
      setTestResult(result);
      console.log("Test result:", result);
      toast.success("Test completed - check console for details");
    } catch (err: any) {
      console.error("Test error:", err);
      setTestResult({ error: err.message });
      toast.error(err.message);
    }
    setLoading(false);
  };

  const resetBonus = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ balance: 0, welcome_bonus_claimed: false })
        .eq("user_id", user!.id);
      
      if (error) throw error;
      
      toast.success("Bonus reset to 0");
      setTestResult(null);
    } catch (err: any) {
      console.error("Reset error:", err);
      toast.error(err.message);
    }
    setLoading(false);
  };

  const createMissingProfile = async () => {
    setLoading(true);
    try {
      // Check if profile exists
      const { data: existing } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      
      if (existing) {
        toast.success("Profile already exists!");
        return;
      }

      // Create profile if it doesn't exist
      const { error } = await supabase
        .from("profiles")
        .insert({
          user_id: user!.id,
          full_name: user!.email?.split("@")[0] || "User",
          balance: 0,
          welcome_bonus_claimed: false,
        });
      
      if (error) throw error;
      
      toast.success("Profile created successfully!");
      setTestResult(null);
    } catch (err: any) {
      console.error("Create profile error:", err);
      toast.error(err.message);
    }
    setLoading(false);
  };

  const setBalance = async (amount: number) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ balance: amount })
        .eq("user_id", user!.id);
      
      if (error) throw error;
      
      toast.success(`Balance set to KES ${amount}`);
    } catch (err: any) {
      console.error("Set balance error:", err);
      toast.error(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Debug Panel</h1>
        
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Current State</h2>
          <div className="space-y-2 text-sm">
            <p><strong>User ID:</strong> {user?.id || "Not logged in"}</p>
            <p><strong>Email:</strong> {user?.email || "Not logged in"}</p>
            <p><strong>Current Balance:</strong> KES {balance}</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Actions</h2>
          <div className="space-y-3">
            <button
              onClick={createMissingProfile}
              disabled={loading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-2 rounded-lg font-semibold"
            >
              {loading ? "Creating..." : "🔴 Create Missing Profile (DO THIS FIRST!)"}
            </button>
            <button
              onClick={testClaimBonus}
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white py-2 rounded-lg font-semibold"
            >
              {loading ? "Testing..." : "Test Claim Bonus"}
            </button>
            <button
              onClick={resetBonus}
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white py-2 rounded-lg font-semibold"
            >
              {loading ? "Resetting..." : "Reset Bonus (Set to 0)"}
            </button>
            <button
              onClick={() => setBalance(600)}
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white py-2 rounded-lg font-semibold"
            >
              {loading ? "Setting..." : "Manually Set Balance to 600"}
            </button>
          </div>
        </div>

        {testResult && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Test Result</h2>
            <pre className="bg-background p-4 rounded-lg overflow-auto text-xs text-muted-foreground">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
