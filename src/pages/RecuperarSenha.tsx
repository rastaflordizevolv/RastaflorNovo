import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const COOLDOWN_SECONDS = 60;

const RecuperarSenha = () => {
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = useCallback(async () => {
    if (!email.trim()) {
      toast.error("Digite seu email");
      return;
    }
    if (cooldown > 0 || loading) return;

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://rastaflor-dize.vercel.app/reset-password",
    });
    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("rate limit")) {
        setCooldown(COOLDOWN_SECONDS);
        toast.error(
          `Muitas tentativas. Aguarde ${COOLDOWN_SECONDS} segundos antes de tentar novamente.`
        );
      } else {
        toast.error(error.message);
      }
    } else {
      setSent(true);
      setCooldown(COOLDOWN_SECONDS);
    }
  }, [email, cooldown, loading]);

  const buttonDisabled = loading || cooldown > 0;
  const buttonLabel = loading
    ? "Enviando..."
    : cooldown > 0
    ? `Aguarde ${cooldown}s`
    : "Enviar instruções";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0F3D26] to-[#0A2A1A] p-6">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-8 flex flex-col items-center">
        <div className="mb-8">
          <img src={logoDark} alt="RastaFlor" className="h-10 object-contain dark:hidden" />
          <img src={logoLight} alt="RastaFlor" className="h-10 object-contain hidden dark:block" />
        </div>

        <div className="w-full space-y-5">
          <div>
            <h2 className="text-xl font-bold text-card-foreground">Recuperar Senha</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Digite seu email para receber instruções de recuperação
            </p>
          </div>

          {sent ? (
            <>
              <div className="bg-muted rounded-lg p-4 text-sm text-card-foreground">
                Instruções de recuperação de senha foram enviadas para o seu email! Verifique também a caixa de spam.
              </div>
              <Button
                className="w-full"
                variant="outline"
                onClick={() => { setSent(false); }}
                disabled={cooldown > 0}
              >
                {cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar email"}
              </Button>
              <Button className="w-full" onClick={() => navigate("/login")}>
                Voltar para o login
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  placeholder="Digite seu email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                />
              </div>

              <Button className="w-full" onClick={handleSubmit} disabled={buttonDisabled}>
                {buttonLabel}
              </Button>

              <button
                onClick={() => navigate("/login")}
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Voltar para o login
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-white/60 text-sm mt-6">© 2024 RastaFlor. Todos os direitos reservados.</p>
    </div>
  );
};

export default RecuperarSenha;
