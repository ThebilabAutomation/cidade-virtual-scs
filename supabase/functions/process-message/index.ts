import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const N8N_WEBHOOK_URL =
  "https://prod.thebilabautomation.com.br/webhook/imobiliario-analista";

// Timeout for the n8n call (90s — generous for AI processing)
const N8N_TIMEOUT_MS = 90_000;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const body = await req.json();
    const { message, profile, session_id, context, is_trial, guest_id } = body;

    // ── Validate input ──────────────────────────────────────────────
    if (!message || typeof message !== "string" || message.length > 5000) {
      return new Response(
        JSON.stringify({ error: "Invalid message" }),
        { status: 400, headers: jsonHeaders },
      );
    }

    // ── Authenticate & authorize ────────────────────────────────────
    let user_id: string;
    let user_name: string;
    let plan: string;

    if (is_trial && guest_id) {
      const { data: trial, error } = await supabaseAdmin
        .from("trial_leads")
        .select("guest_id, first_name, questions_used, questions_limit")
        .eq("guest_id", guest_id)
        .single();

      if (error || !trial) {
        return new Response(
          JSON.stringify({ error: "Trial user not found" }),
          { status: 403, headers: jsonHeaders },
        );
      }
      if (trial.questions_used >= trial.questions_limit) {
        return new Response(
          JSON.stringify({ error: "Trial limit reached" }),
          { status: 429, headers: jsonHeaders },
        );
      }

      user_id = guest_id;
      user_name = trial.first_name;
      plan = "trial";
    } else {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) {
        return new Response(
          JSON.stringify({ error: "Missing authorization" }),
          { status: 401, headers: jsonHeaders },
        );
      }

      const token = authHeader.replace("Bearer ", "");
      const {
        data: { user },
        error: authError,
      } = await supabaseAdmin.auth.getUser(token);

      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: "Not authenticated" }),
          { status: 401, headers: jsonHeaders },
        );
      }

      const { data: profileData } = await supabaseAdmin
        .from("profiles")
        .select("full_name, plan, questions_used, questions_limit")
        .eq("user_id", user.id)
        .single();

      user_id = user.id;
      user_name = profileData?.full_name || "";
      plan = profileData?.plan || "trial";

      if (plan !== "premium") {
        const used = profileData?.questions_used ?? 0;
        const limit = profileData?.questions_limit ?? 50;
        if (used >= limit) {
          return new Response(
            JSON.stringify({ error: "Question limit reached" }),
            { status: 429, headers: jsonHeaders },
          );
        }
      }
    }

    // ── Call n8n synchronously ───────────────────────────────────────
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), N8N_TIMEOUT_MS);

    console.log(
      `[process-message] Calling n8n: session=${session_id}, user=${user_id}`,
    );

    let n8nRes: Response;
    try {
      n8nRes = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          profile: profile || "geral",
          plan,
          session_id,
          user_id,
          user_name,
          context: Array.isArray(context) ? context.slice(-4) : [],
        }),
        signal: controller.signal,
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeout);
      const isAbort =
        fetchErr instanceof DOMException && fetchErr.name === "AbortError";
      console.error(
        "[process-message] n8n fetch failed:",
        isAbort ? "TIMEOUT" : fetchErr,
      );
      return new Response(
        JSON.stringify({
          error: isAbort
            ? "A resposta demorou demais. Tente novamente."
            : "Erro de conexão com o servidor de IA.",
        }),
        { status: 504, headers: jsonHeaders },
      );
    }

    clearTimeout(timeout);

    // ── Parse n8n response ──────────────────────────────────────────
    const responseText = await n8nRes.text();
    console.log(
      `[process-message] n8n responded: status=${n8nRes.status}, body=${responseText.substring(0, 300)}`,
    );

    if (!n8nRes.ok) {
      return new Response(
        JSON.stringify({
          error: "Erro ao processar sua pergunta. Tente novamente.",
        }),
        { status: 502, headers: jsonHeaders },
      );
    }

    // Try to extract the assistant message from n8n response
    let assistantMessage = "";
    try {
      const parsed = JSON.parse(responseText);
      // n8n respondToWebhook can return various shapes
      assistantMessage =
        parsed.message ||
        parsed.output ||
        parsed.response ||
        parsed.text ||
        (typeof parsed === "string" ? parsed : "") ||
        "";
    } catch {
      // If not JSON, use raw text
      assistantMessage = responseText.trim();
    }

    if (!assistantMessage) {
      return new Response(
        JSON.stringify({
          error: "Resposta vazia do servidor. Tente reformular a pergunta.",
        }),
        { status: 502, headers: jsonHeaders },
      );
    }

    return new Response(
      JSON.stringify({ message: assistantMessage }),
      { status: 200, headers: jsonHeaders },
    );
  } catch (err) {
    console.error("[process-message] Unhandled error:", err);
    return new Response(
      JSON.stringify({ error: "Erro interno. Tente novamente." }),
      { status: 500, headers: jsonHeaders },
    );
  }
});
