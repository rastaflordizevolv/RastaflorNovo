import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

interface DicaStep {
  number: number;
  text: string;
  obs?: string;
}

interface DicasDeUsoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  steps?: DicaStep[];
}

const defaultSteps: DicaStep[] = [
  { number: 1, text: "Cadastre um projeto" },
  { number: 2, text: "Cadastre as propriedades" },
  {
    number: 3,
    text: "Cadastre os fornecedores e financiadores",
    obs: "Você pode cadastrar diretamente nas páginas dentro do projeto ou na página de banco de dados",
  },
  { number: 4, text: "Lance as atividades desse projeto" },
];

export function DicasDeUsoModal({ open, onOpenChange, steps }: DicasDeUsoModalProps) {
  const stepsToRender = steps || defaultSteps;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-white text-lg">
            <Info className="w-5 h-5" />
            Dicas de uso
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-muted-foreground dark:text-white/70">
            Siga o passo a passo para o bom uso da plataforma:
          </p>

          <div className="space-y-3">
            {stepsToRender.map((step) => (
              <div
                key={step.number}
                className="flex items-start gap-3 p-4 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1E2621]"
              >
                <div className="w-7 h-7 rounded-full bg-[#0F3D26] text-white flex items-center justify-center text-sm font-bold shrink-0">
                  {step.number}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground dark:text-white">
                    {step.text}
                  </p>
                  {step.obs && (
                    <div className="mt-2 px-3 py-2 rounded-md bg-[#DBEAFE]/60 dark:bg-[#193CB8]/20 border border-[#193CB8]/20">
                      <p className="text-xs text-[#193CB8] dark:text-[#93B4FF]">
                        <span className="font-semibold">Obs: </span>{step.obs}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-3 rounded-lg bg-[#DBFCE7] dark:bg-[#016630]/20 text-center">
            <p className="text-sm text-[#016630] dark:text-[#86EFAC] font-medium">
              Seguindo essas etapas, você garantirá o melhor uso da plataforma.
            </p>
          </div>

          <div className="flex justify-center pt-2">
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white px-8 transition-all duration-300 hover:scale-[1.02]"
              onClick={() => onOpenChange(false)}
            >
              Entendi
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
