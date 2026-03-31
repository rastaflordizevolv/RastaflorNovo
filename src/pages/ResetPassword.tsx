import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const syncRecoverySession = async () => {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const type = hashParams.get("type");
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");

      if (type === "recovery" && accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (error) {
          setExpired(true);
          return;
        }

        window.history.replaceState({}, document.title, window.location.pathname);
        setReady(true);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setReady(true);
      } else {
        // No tokens and no session — likely an expired or invalid link
        const hasHash = window.location.hash.length > 1;
        if (hasHash) {
          setExpired(true);
        }
      }
    };

    void syncRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || !!session) {
        setReady(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async () => {
    if (password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Senha alterada com sucesso!");
      navigate("/login");
    }
  };

  const renderContent = () => {
    if (expired) {
      return (
        <>
          <div>
            <h2 className="text-xl font-bold text-card-foreground">Link expirado</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Este link de recuperação é inválido ou já expirou.
            </p>
          </div>
          <div className="bg-destructive/10 rounded-lg p-4 text-sm text-destructive">
            Solicite um novo link de recuperação na tela de login.
          </div>
          <Button className="w-full" onClick={() => navigate("/recuperar-senha")}>
            Solicitar novo link
          </Button>
          <button
            onClick={() => navigate("/login")}
            className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Voltar para o login
          </button>
        </>
      );
    }

    return (
      <>
        <div>
          <h2 className="text-xl font-bold text-card-foreground">Nova Senha</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {ready ? "Digite sua nova senha abaixo" : "Validando link de recuperação..."}
          </p>
        </div>

        <div className="space-y-2">
          <Label>Nova senha</Label>
          <Input
            placeholder="Mínimo 6 caracteres"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={!ready}
          />
        </div>

        <div className="space-y-2">
          <Label>Confirmar senha</Label>
          <Input
            placeholder="Repita a senha"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={!ready}
            onKeyDown={(e) => e.key === "Enter" && ready && handleSubmit()}
          />
        </div>

        <Button className="w-full" onClick={handleSubmit} disabled={loading || !ready}>
          {loading ? "Salvando..." : "Salvar nova senha"}
        </Button>

        <button
          onClick={() => navigate("/login")}
          className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Voltar para o login
        </button>
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0F3D26] to-[#0A2A1A] p-6">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-8 flex flex-col items-center">
        <div className="mb-8">
          <img src={logoDark} alt="RastaFlor" className="h-10 object-contain dark:hidden" />
          <img src={logoLight} alt="RastaFlor" className="h-10 object-contain hidden dark:block" />
        </div>

        <div className="w-full space-y-5">
          {renderContent()}
        </div>
      </div>

      <p className="text-white/60 text-sm mt-6">© 2024 RastaFlor. Todos os direitos reservados.</p>
    </div>
  );
};

export default ResetPassword;
