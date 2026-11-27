// supabase/functions/daily-reminders/index.ts
// Supabase Edge Function to send daily reminders & missed notices
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration in environment");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch all stage deadlines
    const { data: deadlines, error: dError } = await supabaseAdmin
      .from("stage_deadlines")
      .select("*")
      .order("stage", { ascending: true });

    if (dError || !deadlines) {
      throw new Error("Failed to fetch stage deadlines: " + dError?.message);
    }

    const now = new Date();
    const results = [];

    // 2. Fetch all active participants who are NOT dropped
    const { data: participants, error: pError } = await supabaseAdmin
      .from("participants")
      .select("id, name, email, status")
      .neq("status", "dropped");

    if (pError || !participants) {
      throw new Error("Failed to fetch participants: " + pError?.message);
    }

    // 3. Fetch all submissions to determine who has submitted what
    const { data: submissions, error: sError } = await supabaseAdmin
      .from("submissions")
      .select("participant_id, stage");

    if (sError) {
      throw new Error("Failed to fetch submissions: " + sError.message);
    }

    const submittedMap = new Set<string>();
    submissions?.forEach((s) => {
      submittedMap.add(`${s.participant_id}_${s.stage}`);
    });

    for (const d of deadlines) {
      const stage = d.stage;
      const deadlineDate = new Date(d.deadline_at);
      const diffMs = deadlineDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      // Eligible audience: participants with NO submission for this stage
      const targetParticipants = participants.filter(
        (p) => !submittedMap.has(`${p.id}_${stage}`)
      );

      // Check for deadline reminder (e.g. 2 days before deadline: diffDays is between 1 and 2, or <= 2 and > 0)
      if (diffDays > 0 && diffDays <= 2) {
        const templateKey = `deadline_reminder_s${stage}`;
        console.log(`Sending ${templateKey} for Stage ${stage} to ${targetParticipants.length} participants`);

        for (const p of targetParticipants) {
          try {
            const { error: invokeErr } = await supabaseAdmin.functions.invoke("send-email", {
              body: {
                participant_id: p.id,
                template_key: templateKey,
                stage: stage,
                manual: false,
              },
            });
            if (invokeErr) {
              console.error(`Error sending ${templateKey} to ${p.id}:`, invokeErr);
            } else {
              results.push({ action: "reminder", stage, participant_id: p.id, email: p.email });
            }
          } catch (e) {
            console.error(e);
          }
        }
      }

      // Check for deadline missed: deadline passed today (e.g. diffDays <= 0 and diffDays >= -1)
      if (diffDays <= 0 && diffDays >= -1) {
        const templateKey = `deadline_missed_s${stage}`;
        console.log(`Sending ${templateKey} for Stage ${stage} to ${targetParticipants.length} participants`);

        for (const p of targetParticipants) {
          try {
            const { error: invokeErr } = await supabaseAdmin.functions.invoke("send-email", {
              body: {
                participant_id: p.id,
                template_key: templateKey,
                stage: stage,
                manual: false,
              },
            });
            if (invokeErr) {
              console.error(`Error sending ${templateKey} to ${p.id}:`, invokeErr);
            } else {
              results.push({ action: "missed", stage, participant_id: p.id, email: p.email });
            }
          } catch (e) {
            console.error(e);
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, processed: results.length, details: results }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
