// supabase/functions/daily-reminders/index.ts
// Daily follow-up / deadline reminder automation is intentionally disabled.
// Only registration and stage 1-3 submission confirmations run automatically;
// follow-up emails can be sent or scheduled manually from the CRM.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  return new Response(
    JSON.stringify({
      success: true,
      disabled: true,
      processed: 0,
      message: "Daily follow-up email automation is disabled. Schedule emails manually from the CRM instead.",
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
});
