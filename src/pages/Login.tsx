import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast({ title: "Erro ao fazer login", description: error.message, variant: "destructive" });
    } else {
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0F3D26] to-[#0A2A1A] p-6">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl p-8 flex flex-col items-center">
        <div className="mb-8">
          <img src={logoDark} alt="RastaFlor" className="h-10 object-contain dark:hidden" />
          <img src={logoLight} alt="RastaFlor" className="h-10 object-contain hidden dark:block" />
        </div>

        <div className="w-full space-y-5">
          <h2 className="text-xl font-bold text-card-foreground">Bem-vindo de volta</h2>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              placeholder="Digite seu email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          <div className="space-y-2">
            <Label>Senha</Label>
            <div className="relative">
              <Input
                placeholder="Digite sua senha"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button className="w-full" onClick={handleLogin} disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          <button
            onClick={() => navigate("/recuperar-senha")}
            className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Esqueci minha senha
          </button>
        </div>
      </div>

      <p className="text-white/60 text-sm mt-6">© 2024 RastaFlor. Todos os direitos reservados.</p>
    </div>
  );
};

export default Login;
