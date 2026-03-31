import { useState } from "react";
import { MobileHeader } from "@/components/app/MobileHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { Moon, Sun, LogOut, HelpCircle, Mail, Phone, User } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function AppPerfil() {
  const { theme, setTheme } = useTheme();
  const [nome, setNome] = useState("João Paulo");
  const [email, setEmail] = useState("joao.paulo@rastaflor.com");
  const [telefone, setTelefone] = useState("(11) 98765-4321");

  const handleSave = () => {
    toast({ title: "Dados salvos", description: "Suas alterações foram salvas com sucesso." });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      <MobileHeader title="Meu Perfil" showThemeToggle={false} />

      <div className="flex-1 overflow-y-auto pb-32">
        {/* Avatar + Name */}
        <div className="flex flex-col items-center pt-8 pb-6 px-4">
          <Avatar className="w-20 h-20 mb-3">
            <AvatarImage src="" />
            <AvatarFallback className="bg-[#0F3D26] text-white text-xl font-bold">JP</AvatarFallback>
          </Avatar>
          <h2 className="text-lg font-bold text-foreground">João Paulo</h2>
          <p className="text-sm text-muted-foreground">Técnico de Campo</p>
        </div>

        {/* Edit Form */}
        <div className="px-4 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Dados Pessoais</h3>

          <div className="space-y-2">
            <Label htmlFor="nome" className="text-xs text-muted-foreground flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Nome completo
            </Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> E-mail
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefone" className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Telefone
            </Label>
            <Input
              id="telefone"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className="h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
            />
          </div>

          <Button
            onClick={handleSave}
            className="w-full h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white font-medium"
          >
            Salvar Alterações
          </Button>
        </div>

        <Separator className="my-6 mx-4" />

        {/* Settings */}
        <div className="px-4 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Configurações</h3>

          <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <Sun className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">Modo Escuro</p>
                  <p className="text-xs text-muted-foreground">Alternar entre claro e escuro</p>
                </div>
              </div>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>
          </Card>

          <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 active:scale-[0.98] transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Suporte</p>
                <p className="text-xs text-muted-foreground">Precisa de ajuda? Fale conosco</p>
              </div>
            </div>
          </Card>
        </div>

        <Separator className="my-6 mx-4" />

        {/* Logout */}
        <div className="px-4">
          <Button
            variant="destructive"
            className="w-full h-12 font-medium"
            onClick={() => toast({ title: "Logout", description: "Você saiu da conta." })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair da Conta
          </Button>
        </div>
      </div>
    </div>
  );
}
