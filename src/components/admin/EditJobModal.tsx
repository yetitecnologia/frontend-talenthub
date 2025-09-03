import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import CreateJobForm from "./CreateJobForm";

interface Job {
  id: string;
  title: string;
  area: string;
  seniority: "junior" | "pleno" | "senior" | "lead";
  work_model: "remoto" | "presencial" | "hibrido";
  city?: string;
  state?: string;
  salary_min?: number;
  salary_max?: number;
  description_md?: string;
  skills_required: string[];
  skills_nice: string[];
  languages: string[];
  certifications: string[];
  is_active: boolean;
  created_by: string;
  empresa_id: string;
}

interface EditJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
  onSuccess: () => void;
}

export default function EditJobModal({
  isOpen,
  onClose,
  jobId,
  onSuccess,
}: EditJobModalProps) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (isOpen && jobId) {
      fetchJob();
    }
  }, [isOpen, jobId]);

  const fetchJob = async () => {
    if (!jobId) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/jobs/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Error fetching job:", data.error || response.statusText);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível carregar os dados da vaga",
        });
        onClose();
        return;
      }
      setJob(data);
    } catch (error) {
      console.error("Error fetching job:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro inesperado ao carregar a vaga",
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    onSuccess();
    onClose();
    setJob(null);
  };

  const handleClose = () => {
    onClose();
    setJob(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
          </div>
        ) : job ? (
          <CreateJobForm
            initialData={job}
            isEditing={true}
            showHeader={false}
            onSuccess={handleSuccess}
          />
        ) : (
          <div className="py-8 text-center">
            <p className="text-zinc-400">
              Não foi possível carregar os dados da vaga.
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
