import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Login from "./pages/Login";
import RecuperarSenha from "./pages/RecuperarSenha";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import { AdminLayout } from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Empresas from "./pages/admin/Empresas";
import Usuarios from "./pages/admin/Usuarios";
import BugsReportados from "./pages/admin/BugsReportados";
import { RestauracaoLayout } from "./components/restauracao/RestauracaoLayout";
import RestauracaoDashboard from "./pages/restauracao/Dashboard";
import Tarefas from "./pages/restauracao/Tarefas";
import Financiadores from "./pages/restauracao/Financiadores";
import Fornecedores from "./pages/restauracao/Fornecedores";
import Relatorios from "./pages/restauracao/Relatorios";
import Equipe from "./pages/restauracao/Equipe";
import Configuracoes from "./pages/restauracao/Configuracoes";
import Projetos from "./pages/restauracao/Projetos";
import ProjetoDetalhes from "./pages/restauracao/ProjetoDetalhes";
import Propriedades from "./pages/restauracao/Propriedades";
import PropriedadeDetalhes from "./pages/restauracao/PropriedadeDetalhes";
import { ColetaLayout } from "./components/coleta/ColetaLayout";
import ColetaDashboard from "./pages/coleta/Dashboard";
import ColetaEspecies from "./pages/coleta/Especies";
import ColetaArvoresMatrizes from "./pages/coleta/ArvoresMatrizes";
import ColetaColetas from "./pages/coleta/Coletas";
import ColetaMonitoramentos from "./pages/coleta/Monitoramentos";
import ColetaRotulos from "./pages/coleta/Rotulos";
import ColetaRelatorios from "./pages/coleta/Relatorios";
import ColetaEquipe from "./pages/coleta/Equipe";
import ColetaPropriedades from "./pages/coleta/Propriedades";
import ColetaPropriedadeDetalhes from "./pages/coleta/PropriedadeDetalhes";
import AppColetaEspecies from "./pages/app/coleta/Especies";
import AppColetaArvoresMatrizes from "./pages/app/coleta/ArvoresMatrizes";
import AppColetaColetas from "./pages/app/coleta/Coletas";
import AppInicio from "./pages/app/Inicio";
import AppPerfil from "./pages/app/Perfil";
import AppRestauracaoInicio from "./pages/app/restauracao/Inicio";
import AppRestauracaoPropriedades from "./pages/app/restauracao/Propriedades";
import AppRestauracaoPropriedadeDetalhes from "./pages/app/restauracao/PropriedadeDetalhes";
import AppRestauracaoDespesas from "./pages/app/restauracao/Despesas";
import AppRestauracaoPerfil from "./pages/app/restauracao/Perfil";
import { MobileAppLayout } from "./components/app/MobileAppLayout";
import { RestauracaoMobileLayout } from "./components/app/restauracao/RestauracaoMobileLayout";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/recuperar-senha" element={<RecuperarSenha />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="empresas" element={<Empresas />} />
                <Route path="usuarios" element={<Usuarios />} />
                <Route path="bugs" element={<BugsReportados />} />
              </Route>
              <Route path="/restauracao" element={<RestauracaoLayout />}>
                <Route index element={<RestauracaoDashboard />} />
                <Route path="propriedades" element={<Propriedades />} />
                <Route path="propriedades/:id" element={<PropriedadeDetalhes />} />
                <Route path="projetos" element={<Projetos />} />
                <Route path="projetos/:id" element={<ProjetoDetalhes />} />
                <Route path="tarefas" element={<Tarefas />} />
                <Route path="financiadores" element={<Financiadores />} />
                <Route path="fornecedores" element={<Fornecedores />} />
                <Route path="relatorios" element={<Relatorios />} />
                <Route path="equipe" element={<Equipe />} />
                <Route path="configuracoes" element={<Configuracoes />} />
              </Route>
              <Route path="/coleta" element={<ColetaLayout />}>
                <Route index element={<ColetaDashboard />} />
                <Route path="propriedades" element={<ColetaPropriedades />} />
                <Route path="propriedades/:id" element={<ColetaPropriedadeDetalhes />} />
                <Route path="especies" element={<ColetaEspecies />} />
                <Route path="arvores-matrizes" element={<ColetaArvoresMatrizes />} />
                <Route path="coletas" element={<ColetaColetas />} />
                <Route path="monitoramentos" element={<ColetaMonitoramentos />} />
                <Route path="rotulos" element={<ColetaRotulos />} />
                <Route path="relatorios" element={<ColetaRelatorios />} />
                <Route path="equipe" element={<ColetaEquipe />} />
              </Route>
              <Route path="/app" element={<MobileAppLayout />}>
                <Route path="inicio" element={<AppInicio />} />
                <Route path="coleta/especies" element={<AppColetaEspecies />} />
                <Route path="coleta/matrizes" element={<AppColetaArvoresMatrizes />} />
                <Route path="coleta/coletas" element={<AppColetaColetas />} />
                <Route path="perfil" element={<AppPerfil />} />
              </Route>
              <Route path="/app/restauracao" element={<RestauracaoMobileLayout />}>
                <Route path="inicio" element={<AppRestauracaoInicio />} />
                <Route path="propriedades" element={<AppRestauracaoPropriedades />} />
                <Route path="propriedades/:id" element={<AppRestauracaoPropriedadeDetalhes />} />
                <Route path="despesas" element={<AppRestauracaoDespesas />} />
                <Route path="perfil" element={<AppRestauracaoPerfil />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
