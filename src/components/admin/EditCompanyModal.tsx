import React, { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import CreateCompanyForm from "./CreateCompanyForm";
import { DialogTitle } from "@radix-ui/react-dialog";

interface Companies {
  id: string;
  nome_fantasia: string;
  razao_social: string;
  cnpj: string;
  endereco: string;
  responsavel: string;
  is_active: boolean;
}

interface EditCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string | null;
  onSuccess: () => void;
}

export default function EditCompanyModal({
  isOpen,
  onClose,
  companyId,
  onSuccess,
}: EditCompanyModalProps) {
  const [company, setCompany] = useState<Companies | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (isOpen && companyId) {
      fetchCompany();
    }
  }, [isOpen, companyId]);

  const fetchCompany = async () => {
    if (!companyId || !token) return;

    try {
      const response = await fetch(`${API_URL}/api/companies/${companyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        console.error(
          "Error fetching company:",
          data.error || response.statusText
        );
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível carregar os dados da empresa",
        });
        onClose();
        return;
      }

      const data = await response.json();
      setCompany(data);
    } catch (error) {
      console.error("Error fetching company:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro inesperado ao carregar a empresa",
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    onSuccess();
    onClose();
    setCompany(null);
  };

  const handleClose = () => {
    onClose();
    setCompany(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in"
        aria-description="Edição de empresa"
      >
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
          </div>
        ) : company ? (
          <CreateCompanyForm
            initialData={company}
            isEditing={true}
            showHeader={false}
            onSuccess={handleSuccess}
          />
        ) : (
          <div className="py-8 text-center">
            <p className="text-zinc-400">
              Não foi possível carregar os dados da empresa.
            </p>
            <Button
              onClick={handleClose}
              className="mt-4 border-purple-400 text-purple-100 hover:bg-purple-900/20 animate-pop-in"
            >
              Fechar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
