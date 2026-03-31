import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Building2,
  Moon,
  Sun,
  LogOut,
  HelpCircle,
  Bell,
  Lock,
  Pencil,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";
import { toast } from "@/hooks/use-toast";

export default function Perfil() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col min-h-screen max-w-[100vw] bg-background dark:bg-[#121212] pb-32 overflow-x-hidden">
      {/* Header */}
      <div
        className="bg-[#0F3D26] text-white px-4 py-4 flex items-center justify-between"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}
      >
        <button onClick={() => navigate(-1)} className="p-1">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">Meu Perfil</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden w-full">
        {/* Avatar + Name */}
        <div className="flex flex-col items-center pt-8 pb-6 px-4">
          <Avatar className="w-20 h-20 mb-3">
            <AvatarImage src="" />
            <AvatarFallback className="bg-[#0F3D26] text-white text-xl font-bold">JP</AvatarFallback>
          </Avatar>
          <h2 className="text-lg font-bold text-foreground">João Paulo</h2>
          <p className="text-sm text-muted-foreground">Administrador</p>
        </div>

        {/* Info Cards */}
        <div className="px-4 space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Informações da Conta</h3>

          <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">E-mail</p>
                <p className="text-sm font-medium text-foreground">joao.paulo@rastaflor.com</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
            <div className="flex items-center gap-3">
              <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Empresa / Projeto</p>
                <p className="text-sm font-medium text-foreground">RastaFlor Ambiental</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Telefone</p>
                <p className="text-sm font-medium text-foreground">(11) 98765-4321</p>
              </div>
            </div>
          </Card>
        </div>

        {/* CORREÇÃO AQUI: Envolvendo o Separator numa div com padding ao invés de usar margem no componente w-full */}
        <div className="px-4">
          <Separator className="my-6" />
        </div>

        {/* Menu Options */}
        <div className="px-4 space-y-1">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Configurações</h3>

          {[
            { icon: Pencil, label: "Editar Perfil", sub: "Alterar nome e dados pessoais" },
            { icon: Lock, label: "Alterar Senha", sub: "Atualizar sua senha de acesso" },
            { icon: Bell, label: "Notificações", sub: "Gerenciar alertas e avisos" },
            { icon: HelpCircle, label: "Central de Ajuda", sub: "Suporte e perguntas frequentes" },
          ].map((item) => (
            <Card
              key={item.label}
              className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-muted-foreground shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Card>
          ))}

          {/* Theme toggle */}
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
              <Switch checked={theme === "dark"} onCheckedChange={(c) => setTheme(c ? "dark" : "light")} />
            </div>
          </Card>
        </div>

        {/* CORREÇÃO AQUI também */}
        <div className="px-4">
          <Separator className="my-6" />
        </div>

        {/* Logout */}
        <div className="px-4 pb-4">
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
