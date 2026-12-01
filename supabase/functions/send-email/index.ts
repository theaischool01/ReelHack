// supabase/functions/send-email/index.ts
// Supabase Edge Function to send email via Hostinger SMTP (or Resend fallback)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RequestPayload {
  participant_id: string;
  template_key: string;
  stage?: number | null;
  manual?: boolean;
  recipient_email?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    // Hostinger SMTP config
    const smtpHost = Deno.env.get("SMTP_HOST") || "smtp.hostinger.com";
    const smtpPort = Number(Deno.env.get("SMTP_PORT") || 465);
    const smtpUser = Deno.env.get("SMTP_USER") || "";
    const smtpPass = Deno.env.get("SMTP_PASS") || "";
    const emailFrom = Deno.env.get("EMAIL_FROM") || (smtpUser ? `THE AI SCHOOL <${smtpUser}>` : "THE AI SCHOOL <hackathon@yourdomain.com>");

    // Resend fallback if configured
    const resendApiKey = Deno.env.get("RESEND_API_KEY") || "";

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration in environment");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const payload: RequestPayload = await req.json();
    const { participant_id, template_key, stage, manual } = payload;

    if (!participant_id || !template_key) {
      return new Response(
        JSON.stringify({ error: "Missing participant_id or template_key" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 1. If manual is true, verify admin caller
    if (manual) {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) {
        return new Response(
          JSON.stringify({ error: "Unauthorized: Missing Authorization header" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
      if (authErr || !user) {
        return new Response(
          JSON.stringify({ error: "Unauthorized: Invalid JWT (" + (authErr?.message || "User not found") + ")" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Check admin status directly in public.admins
      const { data: adminRow, error: adminErr } = await supabaseAdmin
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminErr) {
        console.error("Database error checking admin:", adminErr);
        return new Response(
          JSON.stringify({ error: "Database error checking admin: " + adminErr.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (!adminRow) {
        return new Response(
          JSON.stringify({ error: "Forbidden: user " + user.id + " is not in public.admins" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else {
      // Only allow automatic emails for registration confirmation and stage 1-3 submission confirmations
      const ALLOWED_AUTO_TEMPLATES = new Set([
        "registration_confirmation",
        "submission_received_s1",
        "submission_received_s2",
        "submission_received_s3",
      ]);

      if (!ALLOWED_AUTO_TEMPLATES.has(template_key)) {
        return new Response(
          JSON.stringify({
            message: `Automated sending is disabled for '${template_key}'. Only registration and stage 1-3 submission confirmations are automated.`,
            skipped: true,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Automatic call: check idempotency in email_log
      let query = supabaseAdmin
        .from("email_log")
        .select("id")
        .eq("participant_id", participant_id)
        .eq("template_key", template_key)
        .eq("status", "sent");

      if (stage !== undefined && stage !== null) {
        query = query.eq("stage", stage);
      } else {
        query = query.is("stage", null);
      }

      const { data: alreadySent } = await query.maybeSingle();

      if (alreadySent) {
        return new Response(
          JSON.stringify({ message: "Already sent. Skipped due to idempotency rule.", skipped: true }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // 2. Load email template
    const { data: template, error: tmplErr } = await supabaseAdmin
      .from("email_templates")
      .select("*")
      .eq("key", template_key)
      .single();

    if (tmplErr || !template) {
      return new Response(
        JSON.stringify({ error: `Template '${template_key}' not found` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!template.enabled && !manual) {
      return new Response(
        JSON.stringify({ message: `Template '${template_key}' is disabled. Skipped.`, skipped: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 3. Load participant
    const { data: participant, error: partErr } = await supabaseAdmin
      .from("participants")
      .select("*")
      .eq("id", participant_id)
      .single();

    if (partErr || !participant) {
      return new Response(
        JSON.stringify({ error: "Participant not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 4. Load deadline for the stage (or stage 1 if null)
    const targetStage = stage || template.trigger_stage || 1;
    const { data: deadlineRow } = await supabaseAdmin
      .from("stage_deadlines")
      .select("deadline_at")
      .eq("stage", targetStage)
      .single();

    let deadlineFormatted = "TBA";
    if (deadlineRow && deadlineRow.deadline_at) {
      const d = new Date(deadlineRow.deadline_at);
      deadlineFormatted = d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }) + " IST";
    }

    // Load submission ref if applicable
    let submissionRef = "";
    if (stage) {
      const { data: subRow } = await supabaseAdmin
        .from("submissions")
        .select("submission_ref")
        .eq("participant_id", participant_id)
        .eq("stage", stage)
        .maybeSingle();
      if (subRow) {
        submissionRef = subRow.submission_ref;
      }
    }

    // 5. Replace {{variables}}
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
    const formattedPS = PS_MAP[participant.problem_statement?.trim()] || participant.problem_statement;

    const variables: Record<string, string> = {
      name: participant.name,
      registration_id: participant.registration_id,
      problem_statement: formattedPS,
      participation_type: participant.participation_type || "Individual",
      stage: targetStage.toString(),
      deadline: deadlineFormatted,
      submission_ref: submissionRef,
      team_name: participant.team_name || "",
    };

    let subject = template.subject;
    let bodyHtml = template.body_html;

    for (const [key, val] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, "g");
      subject = subject.replace(regex, val);
      bodyHtml = bodyHtml.replace(regex, val);
    }

    if (participant.team_name) {
      bodyHtml = bodyHtml.replace(/{{#team_name}}(.*?){{\/team_name}}/gs, "$1");
    } else {
      bodyHtml = bodyHtml.replace(/{{#team_name}}(.*?){{\/team_name}}/gs, "");
    }

    // 6. Send via Hostinger SMTP (Primary) or Resend (Fallback)
    const targetEmail = (manual && payload.recipient_email) ? payload.recipient_email : participant.email;
    let sendStatus: "sent" | "failed" = "sent";
    let sendError: string | null = null;

    if (smtpUser && smtpPass) {
      try {
        const client = new SMTPClient({
          connection: {
            hostname: smtpHost,
            port: smtpPort,
            tls: smtpPort === 465,
            auth: {
              username: smtpUser,
              password: smtpPass,
            },
          },
        });

        await client.send({
          from: emailFrom,
          to: targetEmail,
          subject: subject,
          content: "auto",
          html: bodyHtml,
        });

        await client.close();
      } catch (err: any) {
        sendStatus = "failed";
        sendError = "Hostinger SMTP error: " + (err.message || String(err));
      }
    } else if (resendApiKey) {
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: emailFrom,
            to: [targetEmail],
            subject: subject,
            html: bodyHtml,
          }),
        });

        const resendData = await resendRes.json();
        if (!resendRes.ok) {
          sendStatus = "failed";
          sendError = resendData.message || JSON.stringify(resendData);
        }
      } catch (err: any) {
        sendStatus = "failed";
        sendError = err.message || "Failed to call Resend API";
      }
    } else {
      console.log(`[Email Simulated] To: ${targetEmail}, Subject: ${subject}`);
    }

    // 7. Write to email_log
    const { error: logErr } = await supabaseAdmin.from("email_log").insert({
      participant_id: participant.id,
      template_key: template.key,
      stage: stage || null,
      to_email: targetEmail,
      subject: subject,
      status: sendStatus,
      error: sendError,
    });

    if (logErr) {
      console.error("Failed to write email_log:", logErr);
    }

    return new Response(
      JSON.stringify({
        status: sendStatus,
        error: sendError,
        recipient: participant.email,
        subject: subject,
      }),
      {
        status: 200, // Always return 200 so the client can read the status & error payload
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Internal Server Error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
