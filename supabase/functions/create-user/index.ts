import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ADMIN_CREATABLE_ROLES = ["User Master", "Administrador", "Técnico Interno", "Técnico Externo", "Financeiro"];
const COMPANY_ADMIN_CREATABLE_ROLES = ["Técnico Interno", "Técnico Externo", "Financeiro"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerId = claimsData.claims.sub;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Fetch caller profile
    const { data: callerProfile } = await adminClient
      .from("users")
      .select("role, empresa_id, limite_contas")
      .eq("id", callerId)
      .single();

    if (!callerProfile) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isUserMaster = callerProfile.role === "User Master";
    const isCompanyAdmin = callerProfile.role === "Administrador";

    if (!isUserMaster && !isCompanyAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden: sem permissão" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { nome, email, password, empresa_id, role, limite_contas } = await req.json();

    if (!nome || !email || !password) {
      return new Response(JSON.stringify({ error: "nome, email e password são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Company Admin (old Gestor) restrictions
    if (isCompanyAdmin) {
      const targetRole = role || "Técnico Interno";
      if (!COMPANY_ADMIN_CREATABLE_ROLES.includes(targetRole)) {
        return new Response(JSON.stringify({ error: "Administrador só pode criar usuários com perfil Técnico Interno, Técnico Externo ou Financeiro" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const targetEmpresaId = callerProfile.empresa_id;
      if (!targetEmpresaId) {
        return new Response(JSON.stringify({ error: "Administrador não possui empresa vinculada" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Check limit
      if (callerProfile.limite_contas != null) {
        const { count } = await adminClient
          .from("users")
          .select("id", { count: "exact", head: true })
          .eq("empresa_id", targetEmpresaId);

        if ((count || 0) >= callerProfile.limite_contas) {
          return new Response(JSON.stringify({ error: `Limite de ${callerProfile.limite_contas} contas atingido` }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      // Create auth user
      const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) {
        return new Response(JSON.stringify({ error: authError.message }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: profileError } = await adminClient.from("users").insert({
        id: authUser.user.id,
        nome,
        email,
        role: targetRole,
        status: "Ativo",
        empresa_id: targetEmpresaId,
      });

      if (profileError) {
        await adminClient.auth.admin.deleteUser(authUser.user.id);
        return new Response(JSON.stringify({ error: profileError.message }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ id: authUser.user.id }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // User Master (platform admin) flow
    if (!empresa_id) {
      return new Response(JSON.stringify({ error: "empresa_id é obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const targetRole = role || "Técnico Interno";
    if (!ADMIN_CREATABLE_ROLES.includes(targetRole)) {
      return new Response(JSON.stringify({ error: "Perfil inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return new Response(JSON.stringify({ error: authError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const profileData: any = {
      id: authUser.user.id,
      nome,
      email,
      role: targetRole,
      status: "Ativo",
      empresa_id,
    };

    // If creating an Administrador, persist limite_contas
    if (targetRole === "Administrador" && limite_contas != null) {
      profileData.limite_contas = limite_contas;
    }

    const { error: profileError } = await adminClient.from("users").insert(profileData);

    if (profileError) {
      await adminClient.auth.admin.deleteUser(authUser.user.id);
      return new Response(JSON.stringify({ error: profileError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ id: authUser.user.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
