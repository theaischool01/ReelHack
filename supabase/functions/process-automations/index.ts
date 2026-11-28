// supabase/functions/process-automations/index.ts
// Supabase Edge Function to process scheduled email automations
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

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

    const smtpHost = Deno.env.get("SMTP_HOST") || "smtp.hostinger.com";
    const smtpPort = Number(Deno.env.get("SMTP_PORT") || 465);
    const smtpUser = Deno.env.get("SMTP_USER") || "";
    const smtpPass = Deno.env.get("SMTP_PASS") || "";
    const emailFrom = Deno.env.get("EMAIL_FROM") || (smtpUser ? `THE AI SCHOOL <${smtpUser}>` : "THE AI SCHOOL <hackathon@yourdomain.com>");
    const resendApiKey = Deno.env.get("RESEND_API_KEY") || "";

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration in environment");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    let specificId: string | null = null;
    try {
      const body = await req.json();
      if (body && body.automation_id) {
        specificId = body.automation_id;
      }
    } catch {
      // Body is empty when invoked by pg_cron
    }

    // 1. Fetch automations to process
    let automationsQuery = supabaseAdmin
      .from("scheduled_emails")
      .select("*");

    if (specificId) {
      automationsQuery = automationsQuery.eq("id", specificId);
    } else {
      automationsQuery = automationsQuery.eq("status", "pending");
    }

    const { data: automations, error: autoErr } = await automationsQuery;
    if (autoErr) {
      throw new Error("Failed to query scheduled_emails: " + autoErr.message);
    }

    if (!automations || automations.length === 0) {
      return new Response(
        JSON.stringify({ message: "No pending automations to process." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Load stage deadlines for offset calculations
    const { data: deadlines } = await supabaseAdmin.from("stage_deadlines").select("*");
    const deadlineMap = new Map<number, Date>();
    (deadlines || []).forEach((d: any) => {
      if (d.deadline_at) deadlineMap.set(d.stage, new Date(d.deadline_at));
    });

    const now = new Date();
    const results = [];

    // Helper: format deadline in IST
    const formatIST = (d: Date | null) => {
      if (!d) return "TBA";
      return d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }) + " IST";
    };

    for (const item of automations) {
      // Determine if this automation is due
      let isDue = !!specificId; // If admin clicked "Run Now", it is always due
      if (!isDue) {
        if (item.trigger_type === "specific_time" && item.scheduled_at) {
          isDue = new Date(item.scheduled_at) <= now;
        } else if (item.trigger_type === "deadline_offset" && item.stage) {
          const dAt = deadlineMap.get(item.stage);
          if (dAt) {
            const triggerTime = new Date(dAt.getTime() + (item.offset_hours || 0) * 3600 * 1000);
            isDue = triggerTime <= now;
          }
        }
      }

      if (!isDue) continue;

      // Mark processing
      await supabaseAdmin
        .from("scheduled_emails")
        .update({ status: "processing" })
        .eq("id", item.id);

      // Load template if specified
      let template: any = null;
      if (item.template_key) {
        const { data: tmpl } = await supabaseAdmin
          .from("email_templates")
          .select("*")
          .eq("key", item.template_key)
          .maybeSingle();
        template = tmpl;
      }

      const rawSubject = item.custom_subject || template?.subject || "AI Video Hackathon 2026 Announcement";
      const rawBody = item.custom_body || template?.body_html || "";

      // Determine target participants
      let participantsQuery = supabaseAdmin
        .from("participants")
        .select("*")
        .neq("status", "dropped");

      if (item.target_audience === "filtered" && item.target_filter) {
        if (item.target_filter.category) {
          participantsQuery = participantsQuery.eq("category", item.target_filter.category);
        }
        if (item.target_filter.problem_statement) {
          participantsQuery = participantsQuery.eq("problem_statement", item.target_filter.problem_statement);
        }
      }

      const { data: allParticipants } = await participantsQuery;
      let targetParticipants = allParticipants || [];

      // Filter by stage submission status if needed
      if (item.target_audience === "not_submitted" && item.stage) {
        const { data: subRows } = await supabaseAdmin
          .from("submissions")
          .select("participant_id")
          .eq("stage", item.stage);
        const submittedSet = new Set((subRows || []).map((s: any) => s.participant_id));
        targetParticipants = targetParticipants.filter((p: any) => !submittedSet.has(p.id));
      } else if (item.target_audience === "submitted" && item.stage) {
        const { data: subRows } = await supabaseAdmin
          .from("submissions")
          .select("participant_id")
          .eq("stage", item.stage);
        const submittedSet = new Set((subRows || []).map((s: any) => s.participant_id));
        targetParticipants = targetParticipants.filter((p: any) => submittedSet.has(p.id));
      }

      let sentCount = 0;
      const targetStage = item.stage || 1;
      const stageDeadline = deadlineMap.get(targetStage) || null;
      const deadlineStr = formatIST(stageDeadline);

      // Initialize SMTP client if credentials available
      let smtpClient: SMTPClient | null = null;
      if (smtpUser && smtpPass) {
        try {
          smtpClient = new SMTPClient({
            connection: {
              hostname: smtpHost,
              port: smtpPort,
              tls: smtpPort === 465,
              auth: { username: smtpUser, password: smtpPass },
            },
          });
        } catch (e) {
          console.error("Failed to init SMTP client:", e);
        }
      }

      const PS_MAP: Record<string, string> = {
        PS01: "01 Restaurant",
        PS02: "02 Coffee & Tea Café",
        PS03: "03 Car Decors",
        PS04: "04 Sneaker & Footwear Store",
        PS05: "05 Beauty Salon",
        PS06: "06 Furniture Store",
        PS07: "07 Clothing Boutique",
        PS08: "08 Solar Solutions",
        PS09: "09 Gym & Fitness Centre",
        PS10: "10 Laundry Services",
      };

      for (const p of targetParticipants) {
        // Variable interpolation
        const formattedPS = PS_MAP[p.problem_statement?.trim()] || p.problem_statement;
        const vars: Record<string, string> = {
          name: p.name,
          registration_id: p.registration_id,
          problem_statement: formattedPS,
          participation_type: p.participation_type || "Individual",
          stage: targetStage.toString(),
          deadline: deadlineStr,
          team_name: p.team_name || "",
        };

        let subject = rawSubject;
        let bodyHtml = rawBody;

        for (const [k, val] of Object.entries(vars)) {
          const regex = new RegExp(`{{${k}}}`, "g");
          subject = subject.replace(regex, val);
          bodyHtml = bodyHtml.replace(regex, val);
        }

        if (p.team_name) {
          bodyHtml = bodyHtml.replace(/{{#team_name}}(.*?){{\/team_name}}/gs, "$1");
        } else {
          bodyHtml = bodyHtml.replace(/{{#team_name}}(.*?){{\/team_name}}/gs, "");
        }

        const logTemplateKey = item.template_key || `automation_${item.id}`;

        // Check idempotency in email_log
        const { data: alreadyLogged } = await supabaseAdmin
          .from("email_log")
          .select("id")
          .eq("participant_id", p.id)
          .eq("template_key", logTemplateKey)
          .eq("status", "sent")
          .maybeSingle();

        if (alreadyLogged) {
          continue; // Skip duplicate send
        }

        let sendStatus: "sent" | "failed" = "sent";
        let sendError: string | null = null;

        if (smtpClient) {
          try {
            await smtpClient.send({
              from: emailFrom,
              to: p.email,
              subject: subject,
              content: "auto",
              html: bodyHtml,
            });
            sentCount++;
          } catch (err: any) {
            sendStatus = "failed";
            sendError = err.message || String(err);
          }
        } else if (resendApiKey) {
          try {
            const res = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${resendApiKey}`,
              },
              body: JSON.stringify({
                from: emailFrom,
                to: [p.email],
                subject: subject,
                html: bodyHtml,
              }),
            });
            if (res.ok) {
              sentCount++;
            } else {
              sendStatus = "failed";
              sendError = await res.text();
            }
          } catch (err: any) {
            sendStatus = "failed";
            sendError = err.message;
          }
        } else {
          console.log(`[Simulated Automation Email] To: ${p.email}, Subject: ${subject}`);
          sentCount++;
        }

        // Record to email_log
        await supabaseAdmin.from("email_log").insert({
          participant_id: p.id,
          template_key: logTemplateKey,
          stage: item.stage || null,
          to_email: p.email,
          subject: subject,
          status: sendStatus,
          error: sendError,
        });
      }

      if (smtpClient) {
        try {
          await smtpClient.close();
        } catch {}
      }

      // Mark automation as completed
      await supabaseAdmin
        .from("scheduled_emails")
        .update({
          status: "completed",
          sent_count: sentCount,
          total_target_count: targetParticipants.length,
          executed_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      results.push({
        id: item.id,
        title: item.title,
        targets: targetParticipants.length,
        sent: sentCount,
      });
    }

    return new Response(
      JSON.stringify({ success: true, processed: results }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
