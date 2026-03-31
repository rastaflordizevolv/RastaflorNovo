import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Credenciais lidas de secrets — nunca hardcoded
    const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL");
    const ADMIN_PASSWORD = Deno.env.get("ADMIN_PASSWORD");

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      return new Response(
        JSON.stringify({
          error: "Secrets ADMIN_EMAIL e ADMIN_PASSWORD não configurados. Defina-os nas Edge Function Secrets do Supabase.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verifica se o admin já existe
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existing = existingUsers?.users?.find((u) => u.email === ADMIN_EMAIL);

    if (existing) {
      return new Response(
        JSON.stringify({ message: "Admin já existe", email: ADMIN_EMAIL }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Cria usuário no auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });

    if (authError) throw authError;

    // Cria empresa vinculada ao admin
    const { data: empresa, error: empresaError } = await supabaseAdmin
      .from("empresas")
      .insert({
        razao_social: "RastaFlor Administração",
        cnpj: "00.000.000/0001-00",
        email_admin: ADMIN_EMAIL,
        modulo: "Ambos",
        tipo: "Privada",
        status: "Ativo",
      })
      .select()
      .single();

    if (empresaError) throw empresaError;

    // Cria perfil na tabela users
    const { error: profileError } = await supabaseAdmin.from("users").insert({
      id: authData.user.id,
      nome: "Administrador RastaFlor",
      email: ADMIN_EMAIL,
      role: "User Master",
      status: "Ativo",
      empresa_id: empresa.id,
    });

    if (profileError) throw profileError;

    return new Response(
      JSON.stringify({
        message: "Admin criado com sucesso",
        email: ADMIN_EMAIL,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
