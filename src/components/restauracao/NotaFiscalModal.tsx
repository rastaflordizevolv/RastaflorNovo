import { useState, useEffect, useRef } from "react";
import { Upload } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { toast } from "sonner";

const categorias = [
  "Mudas e Sementes",
  "Transporte e Logística",
  "Mão de Obra",
  "Insumos",
  "Equipamentos",
  "Outros",
];

interface NotaFiscalData {
  numero: string;
  data: string;
  fornecedor: string;
  categoria: string;
  total: string;
  financiador: string;
  observacoes: string;
  arquivo: string;
}

interface NotaFiscalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projetoId: string;
  notaFiscal?: NotaFiscalData | null;
  editId?: string | null;
}

export function NotaFiscalModal({ open, onOpenChange, projetoId, notaFiscal, editId }: NotaFiscalModalProps) {
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [numero, setNumero] = useState("");
  const [data, setData] = useState("");
  const [fornecedor, setFornecedor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [total, setTotal] = useState("");
  const [financiador, setFinanciador] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [arquivo, setArquivo] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const isEdit = !!editId;

  // Fetch fornecedores
  const { data: fornecedores = [] } = useQuery({
    queryKey: ["fornecedores", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("fornecedores").select("id, razao_social, nome_fantasia").order("razao_social");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  // Fetch financiadores
  const { data: financiadores = [] } = useQuery({
    queryKey: ["financiadores", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("financiadores").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  useEffect(() => {
    if (notaFiscal) {
      setNumero(notaFiscal.numero);
      setData(notaFiscal.data);
      setFornecedor(notaFiscal.fornecedor);
      setCategoria(notaFiscal.categoria);
      setTotal(notaFiscal.total);
      setFinanciador(notaFiscal.financiador);
      setObservacoes(notaFiscal.observacoes);
      setArquivo(notaFiscal.arquivo);
    } else {
      setNumero(""); setData(""); setFornecedor(""); setCategoria("");
      setTotal(""); setFinanciador(""); setObservacoes(""); setArquivo("");
    }
    setFile(null);
  }, [notaFiscal, open]);

  const mutation = useMutation({
    mutationFn: async () => {
      let arquivoUrl = arquivo;

      if (file) {
        const path = `notas-fiscais/${empresaId}/${Date.now()}_${file.name}`;
        const { error: upErr } = await supabase.storage.from("comprovantes").upload(path, file);
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from("comprovantes").getPublicUrl(path);
        arquivoUrl = urlData.publicUrl;
      }

      const payload = {
        empresa_id: empresaId!,
        projeto_id: projetoId,
        numero,
        categoria,
        fornecedor,
        financiador,
        data: data || null,
        total: parseFloat(total) || 0,
        observacoes,
        arquivo_url: arquivoUrl || null,
      };

      if (isEdit) {
        const { error } = await supabase.from("notas_fiscais_projeto" as any).update(payload).eq("id", editId!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("notas_fiscais_projeto" as any).insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notas_fiscais_projeto", projetoId] });
      toast.success(isEdit ? "Nota fiscal atualizada!" : "Nota fiscal adicionada!");
      onOpenChange(false);
    },
    onError: () => toast.error("Erro ao salvar nota fiscal"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <DialogTitle className="text-lg font-semibold text-white">
            {isEdit ? "Editar Nota Fiscal" : "Adicionar Nota Fiscal"}
          </DialogTitle>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <DialogDescription className="sr-only">Formulário de nota fiscal</DialogDescription>

        <div className="px-6 pb-6 pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>NF Número *</Label>
              <Input placeholder="Ex: NF-2024-001" value={numero} onChange={e => setNumero(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Data *</Label>
              <Input type="date" value={data} onChange={e => setData(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Fornecedor *</Label>
            <Select value={fornecedor} onValueChange={setFornecedor}>
              <SelectTrigger><SelectValue placeholder="Selecione o fornecedor" /></SelectTrigger>
              <SelectContent>
                {fornecedores.map(f => (
                  <SelectItem key={f.id} value={f.nome_fantasia || f.razao_social}>
                    {f.nome_fantasia || f.razao_social}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Categoria *</Label>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger><SelectValue placeholder="Selecione a categoria" /></SelectTrigger>
                <SelectContent>
                  {categorias.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Total da NF (R$) *</Label>
              <Input placeholder="Ex: 4234" value={total} onChange={e => setTotal(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Financiador (Opcional)</Label>
            <Select value={financiador} onValueChange={setFinanciador}>
              <SelectTrigger><SelectValue placeholder="Selecione o financiador" /></SelectTrigger>
              <SelectContent>
                {financiadores.map(f => (
                  <SelectItem key={f.id} value={f.nome}>{f.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Observações (Opcional)</Label>
            <Textarea placeholder="Informações adicionais..." rows={3} value={observacoes} onChange={e => setObservacoes(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label>Arquivo da Nota Fiscal</Label>
            <input type="file" ref={fileRef} className="hidden" accept=".pdf,.xml"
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
            <p className="text-xs text-muted-foreground">Formatos aceitos: PDF, XML</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              disabled={!numero || !categoria || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "Salvando..." : isEdit ? "Salvar Alterações" : "Adicionar Nota Fiscal"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
