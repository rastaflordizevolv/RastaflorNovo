import { useState, useEffect, useRef } from "react";
import { Upload } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { toast } from "sonner";

interface ContratoData {
  nome: string;
  criadoPor: string;
  data: string;
  arquivo: string;
}

interface ContratoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projetoId: string;
  contrato?: ContratoData | null;
  editId?: string | null;
}

export function ContratoModal({ open, onOpenChange, projetoId, contrato, editId }: ContratoModalProps) {
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [criadoPor, setCriadoPor] = useState("");
  const [data, setData] = useState("");
  const [arquivo, setArquivo] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const isEdit = !!editId;

  useEffect(() => {
    if (contrato) {
      setNome(contrato.nome);
      setCriadoPor(contrato.criadoPor);
      setData(contrato.data);
      setArquivo(contrato.arquivo);
    } else {
      setNome(""); setCriadoPor(""); setData(""); setArquivo("");
    }
    setFile(null);
  }, [contrato, open]);

  const mutation = useMutation({
    mutationFn: async () => {
      let arquivoUrl = arquivo;

      if (file) {
        const path = `contratos/${empresaId}/${Date.now()}_${file.name}`;
        const { error: upErr } = await supabase.storage.from("comprovantes").upload(path, file);
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from("comprovantes").getPublicUrl(path);
        arquivoUrl = urlData.publicUrl;
      }

      const payload = {
        empresa_id: empresaId!,
        projeto_id: projetoId,
        nome,
        criado_por: criadoPor,
        data: data || null,
        arquivo_url: arquivoUrl || null,
      };

      if (isEdit) {
        const { error } = await supabase.from("contratos_projeto" as any).update(payload).eq("id", editId!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("contratos_projeto" as any).insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contratos_projeto", projetoId] });
      toast.success(isEdit ? "Contrato atualizado!" : "Contrato adicionado!");
      onOpenChange(false);
    },
    onError: () => toast.error("Erro ao salvar contrato"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <DialogTitle className="text-lg font-semibold text-white">
            {isEdit ? "Editar Contrato" : "Adicionar Contrato"}
          </DialogTitle>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <DialogDescription className="sr-only">Formulário de contrato</DialogDescription>

        <div className="px-6 pb-6 pt-4 space-y-4">
          <div className="space-y-1.5">
            <Label>Nome do Contrato *</Label>
            <Input placeholder="Nome do contrato" value={nome} onChange={e => setNome(e.target.value)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Criado Por</Label>
              <Input placeholder="Nome do responsável" value={criadoPor} onChange={e => setCriadoPor(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Data *</Label>
              <Input type="date" value={data} onChange={e => setData(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Arquivo do Contrato</Label>
            <input type="file" ref={fileRef} className="hidden" accept=".pdf,.doc,.docx"
              onChange={e => { if (e.target.files?.[0]) { setFile(e.target.files[0]); setArquivo(e.target.files[0].name); } }} />
            <div className="border-2 border-dashed border-border rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">{file?.name || arquivo || "Nenhum arquivo selecionado"}</p>
                {(file || arquivo) && <p className="text-xs text-muted-foreground">{file ? "Novo arquivo" : "Arquivo atual"}</p>}
              </div>
              <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-1.5" onClick={() => fileRef.current?.click()}>
                <Upload className="w-4 h-4" />
                {arquivo || file ? "Trocar Arquivo" : "Upload"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Formatos aceitos: PDF, DOC, DOCX</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              disabled={!nome || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "Salvando..." : isEdit ? "Salvar Alterações" : "Adicionar Contrato"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
