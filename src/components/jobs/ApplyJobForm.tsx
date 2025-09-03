import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, Loader2 } from "lucide-react";

interface Job {
  id: string;
  title: string;
  area: string;
  require_registration?: boolean;
}

interface ApplyJobFormProps {
  job: Job;
  onSuccess: () => void;
}

interface CandidateProfile {
  id: string;
  phone?: string;
  linkedin?: string;
  portfolio?: string;
  city?: string;
  state?: string;
  years_experience?: number;
  salary_expectation?: number;
  consent_lgpd: boolean;
  resume_url?: string;
}

export default function ApplyJobForm({ job, onSuccess }: ApplyJobFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [candidateProfile, setCandidateProfile] =
    useState<CandidateProfile | null>(null);
  const [formData, setFormData] = useState({
    phone: "",
    linkedin: "",
    portfolio: "",
    city: "",
    state: "",
    years_experience: "",
    salary_expectation: "",
    consent_lgpd: false,
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const { user, token } = useAuth();
  const { toast } = useToast();

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (job.require_registration) {
      const fetchCandidateProfile = async () => {
        if (!user) return;
        try {
          const response = await fetch(
            `${API_URL}/api/candidates/by-user/${user.userId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          const data = await response.json();
          if (data) {
            setCandidateProfile(data);
            setFormData({
              phone: data.phone || "",
              linkedin: data.linkedin || "",
              portfolio: data.portfolio || "",
              city: data.city || "",
              state: data.state || "",
              years_experience: data.years_experience?.toString() || "",
              salary_expectation: data.salary_expectation?.toString() || "",
              consent_lgpd: data.consent_lgpd || false,
            });
          }
        } catch (error) {
          console.error("Error fetching candidate profile:", error);
        }
      };
      fetchCandidateProfile();
    }
  }, [user, job]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast({
        variant: "destructive",
        title: "Formato inválido",
        description:
          "Por favor, envie apenas arquivos PDF ou Word (.docx, .doc)",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Arquivo muito grande",
        description: "O arquivo deve ter no máximo 10MB",
      });
      return;
    }

    setResumeFile(file);
  };

  const uploadResume = async (file: File): Promise<string | null> => {
    try {
      const sanitizeFileName = (name: string) => {
        return name
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .replace(/_+/g, "_");
      };
      const safeName = sanitizeFileName(file.name);
      const fileName = user?.userId
        ? `${user.userId}/${Date.now()}-${safeName}`
        : `anon/${Date.now()}-${Math.random()
            .toString(36)
            .substring(2, 10)}-${safeName}`;

      const formData = new FormData();
      formData.append("resume", file, fileName);

      const response = await fetch(
        `${API_URL}/api/candidates/resume/${user.userId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        console.error("Error uploading resume:", response.statusText);
        toast({
          variant: "destructive",
          title: "Erro no upload",
          description: "Não foi possível fazer upload do currículo",
        });
        return null;
      }

      const { data } = await response.json();
      toast({
        title: "Upload bem-sucedido",
        description: "Seu currículo foi enviado com sucesso",
      });
      onSuccess();
      return data?.url || null;
    } catch (error) {
      console.error("Error uploading resume:", error);
      return null;
    }
  };

  const createOrUpdateCandidateProfile = async (resumeUrl?: string) => {
    const profileData = job.require_registration
      ? {
          user_id: user?.userId,
          phone: formData.phone,
          linkedin: formData.linkedin,
          portfolio: formData.portfolio,
          city: formData.city,
          state: formData.state,
          years_experience: formData.years_experience
            ? parseInt(formData.years_experience)
            : null,
          salary_expectation: formData.salary_expectation
            ? parseInt(formData.salary_expectation)
            : null,
          consent_lgpd: formData.consent_lgpd,
          ...(resumeUrl && { resume_url: resumeUrl }),
        }
      : {
          phone: formData.phone,
          city: formData.city,
          state: formData.state,
          years_experience: formData.years_experience
            ? parseInt(formData.years_experience)
            : null,
          salary_expectation: formData.salary_expectation
            ? parseInt(formData.salary_expectation)
            : null,
          consent_lgpd: formData.consent_lgpd,
          ...(resumeUrl && { resume_url: resumeUrl }),
        };

    if (job.require_registration && candidateProfile) {
      const response = await fetch(
        `${API_URL}/api/candidates/profile/${candidateProfile.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(profileData),
        }
      );
      const data = await response.json();
      return data;
    } else {
      const response = await fetch(`${API_URL}/api/candidates`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      });
      const data = await response.json();
      return data;
    }
  };

  const createApplication = async (candidateId: string) => {
    const response = await fetch(`${API_URL}/api/applications`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        job_id: job.id,
        candidate_id: candidateId,
        status: "novo",
      }),
    });

    const data = await response.json();
    return data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.consent_lgpd) {
      toast({
        variant: "destructive",
        title: "Consentimento LGPD obrigatório",
        description:
          "É necessário aceitar os termos de privacidade para continuar",
      });
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      let resumeUrl = candidateProfile?.resume_url;

      // Upload new resume if provided
      if (resumeFile) {
        setUploadProgress(25);
        resumeUrl = await uploadResume(resumeFile);
        if (!resumeUrl && resumeFile) {
          setLoading(false);
          return;
        }
        setUploadProgress(50);
      }

      // Create or update candidate profile
      const responseProfile =
        await createOrUpdateCandidateProfile(resumeUrl);
      if (responseProfile.error) {
        console.error(
          "Error creating/updating candidate profile:",
          responseProfile.error
        );
        toast({
          variant: "destructive",
          title: "Erro no perfil",
          description: "Não foi possível salvar seu perfil",
        });
        setLoading(false);
        return;
      }

      setUploadProgress(75);

      const responseApplication = await createApplication(responseProfile.id);

      console.log("Response Application: ", JSON.stringify(responseApplication));
      if (responseApplication.error) {
        console.error("Error creating application:", responseApplication.error);
        toast({
          variant: "destructive",
          title: "Erro na candidatura",
          description: "Não foi possível enviar sua candidatura",
        });
        setLoading(false);
        return;
      }

      setUploadProgress(100);
      onSuccess();
    } catch (error) {
      console.error("Error submitting application:", error);
      toast({
        variant: "destructive",
        title: "Erro inesperado",
        description: "Ocorreu um erro ao enviar sua candidatura",
      });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Resume Upload */}
      <div className="space-y-2">
        <Label htmlFor="resume">
          Currículo *
          {candidateProfile?.resume_url && !resumeFile && (
            <span className="text-sm text-muted-foreground ml-2">
              (Você já possui um currículo cadastrado)
            </span>
          )}
        </Label>
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
          <input
            id="resume"
            type="file"
            accept=".pdf,.docx,.doc"
            onChange={handleFileChange}
            className="hidden"
          />
          <label htmlFor="resume" className="cursor-pointer">
            <div className="flex flex-col items-center space-y-2">
              {resumeFile ? (
                <>
                  <FileText className="h-8 w-8 text-purple-400" />
                  <span className="text-sm font-medium">{resumeFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    Clique para alterar
                  </span>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm">
                    {candidateProfile?.resume_url
                      ? "Clique para enviar um novo currículo"
                      : "Clique para enviar seu currículo"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PDF ou Word (máx. 10MB)
                  </span>
                </>
              )}
            </div>
          </label>
        </div>
        {!candidateProfile?.resume_url && !resumeFile && (
          <p className="text-sm text-destructive">
            * Obrigatório para primeira candidatura
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Telefone *</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="(11) 99999-9999"
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="years_experience">Anos de experiência *</Label>
          <Input
            id="years_experience"
            type="number"
            min="0"
            max="50"
            placeholder="3"
            value={formData.years_experience}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                years_experience: e.target.value,
              }))
            }
            required
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="city">Cidade *</Label>
          <Input
            id="city"
            type="text"
            placeholder="São Paulo"
            value={formData.city}
            required
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, city: e.target.value }))
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="state">Estado *</Label>
          <Input
            id="state"
            type="text"
            placeholder="SP"
            value={formData.state}
            required
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, state: e.target.value }))
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="linkedin">LinkedIn</Label>
        <Input
          id="linkedin"
          type="url"
          placeholder="https://linkedin.com/in/seu-perfil"
          value={formData.linkedin}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, linkedin: e.target.value }))
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolio">Portfólio/GitHub</Label>
        <Input
          id="portfolio"
          type="url"
          placeholder="https://github.com/seu-usuario"
          value={formData.portfolio}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, portfolio: e.target.value }))
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="salary_expectation">Pretensão salarial (R$)</Label>
        <Input
          id="salary_expectation"
          type="number"
          placeholder="5000"
          value={formData.salary_expectation}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              salary_expectation: e.target.value,
            }))
          }
        />
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="consent_lgpd"
          checked={formData.consent_lgpd}
          className="border-purple-400 text-purple-100 hover:bg-purple-900/20 check-500"
          onCheckedChange={(checked) =>
            setFormData((prev) => ({
              ...prev,
              consent_lgpd: checked as boolean,
            }))
          }
          required
        />
        <Label htmlFor="consent_lgpd" className="text-sm">
          Aceito os{" "}
          <a
            href="/privacy"
            className="text-primary hover:underline text-purple-400"
            target="_blank"
          >
            termos de privacidade e LGPD
          </a>{" "}
          e autorizo o tratamento dos meus dados para fins de recrutamento *
        </Label>
      </div>

      {loading && uploadProgress > 0 && (
        <div className="space-y-2">
          <Progress value={uploadProgress} />
          <p className="text-sm text-muted-foreground text-center">
            Enviando candidatura... {uploadProgress}%
          </p>
        </div>
      )}

      <Button
        type="submit"
        className="w-full bg-purple-700 text-white hover:bg-purple-800"
        disabled={
          loading ||
          (!candidateProfile?.resume_url && !resumeFile) ||
          !formData.consent_lgpd
        }
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Enviando candidatura...
          </>
        ) : (
          "Enviar candidatura"
        )}
      </Button>
    </form>
  );
}
