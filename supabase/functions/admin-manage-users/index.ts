import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const createTrialSchema = z.object({
  action: z.literal("create_trial"),
  email: z.string().email().max(255),
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  phone: z.string().max(20).optional().nullable(),
  state: z.string().min(2).max(2),
  questions_limit: z.number().int().min(1).max(100).default(5),
});

const deleteTrialSchema = z.object({
  action: z.literal("delete_trial"),
  id: z.string().uuid(),
});

const listTrialsSchema = z.object({
  action: z.literal("list_trials"),
});

const resetPasswordSchema = z.object({
  action: z.literal("reset_password"),
  user_id: z.string().uuid(),
  new_password: z.string().min(8).max(128),
});

const actionSchema = z.discriminatedUnion("action", [
  createTrialSchema,
  deleteTrialSchema,
  listTrialsSchema,
  resetPasswordSchema,
]);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const { data: { user: caller } } = await supabaseAdmin.auth.getUser(token);
    if (!caller) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin");

    if (!roles || roles.length === 0) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const params = parsed.data;

    if (params.action === "create_trial") {
      const { data, error } = await supabaseAdmin
        .from("trial_leads")
        .insert({
          email: params.email,
          first_name: params.first_name,
          last_name: params.last_name,
          phone: params.phone || null,
          state: params.state,
          questions_limit: params.questions_limit,
          questions_used: 0,
          consent_cookies: false,
          consent_marketing: false,
          converted_to_user: false,
        })
        .select()
        .single();

      if (error) throw error;
      return new Response(JSON.stringify({ success: true, data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (params.action === "list_trials") {
      const { data, error } = await supabaseAdmin
        .from("trial_leads")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return new Response(JSON.stringify({ success: true, data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (params.action === "delete_trial") {
      const { error } = await supabaseAdmin
        .from("trial_leads")
        .delete()
        .eq("id", params.id);

      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (params.action === "reset_password") {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(params.user_id, {
        password: params.new_password,
      });
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
