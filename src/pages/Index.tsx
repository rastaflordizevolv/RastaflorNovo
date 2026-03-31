import { Leaf, Shield, Sprout } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import logoLight from "@/assets/logo-light.png";

const Index = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const modules = [
    {
      icon: Sprout,
      title: "Restauração",
      description: "Gestão completa de projetos de restauração ambiental",
      path: "/restauracao",
    },
    {
      icon: Leaf,
      title: "Coleta",
      description: "Gerenciamento de coleta de sementes e matrizes",
      path: "/coleta",
    },
    ...(isAdmin
      ? [
          {
            icon: Shield,
            title: "Admin",
            description: "Painel administrativo e gerenciamento de empresas",
            path: "/admin",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0F3D26] to-[#0A2A1A] p-6">
      <div className="flex flex-col items-center text-center mb-10 mt-auto md:mt-0">
        <img src={logoLight} alt="RastaFlor" className="h-12 object-contain mb-2" />
        <p className="text-white/90 text-lg">Selecione o módulo desejado</p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 w-full max-w-5xl mb-12">
        {modules.map((mod) => (
          <div
            key={mod.title}
            onClick={() => navigate(mod.path)}
            className="bg-card rounded-xl p-8 flex flex-col items-center text-center cursor-pointer border border-border shadow-sm transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl hover:border-[#0F3D26]/30 group w-full max-w-[320px]"
          >
            <div className="w-16 h-16 rounded-full bg-[#0F3D26] flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110">
              <mod.icon className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-xl font-bold text-card-foreground mb-2">{mod.title}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">{mod.description}</p>
          </div>
        ))}
      </div>

      <p className="text-white/70 text-sm text-center mt-auto pt-4">
        Plataforma B2B SaaS para Gestão de Restauração Ambiental
      </p>
    </div>
  );
};

export default Index;
