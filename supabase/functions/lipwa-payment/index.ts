import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Manual payment instructions response
  const instructions = {
    success: true,
    manual: true,
    message: "Please pay via M-PESA using the following instructions:",
    steps: [
      "Go to M-PESA",
      "Select: Lipa na M-PESA",
      "Select: Buy Goods and Services",
      "Enter till no: 6933589",
      "Enter amount: Ksh 200",
      "Complete the payment and then click 'Confirm Payments' on the website."
    ]
  };
  return new Response(
    JSON.stringify(instructions),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
