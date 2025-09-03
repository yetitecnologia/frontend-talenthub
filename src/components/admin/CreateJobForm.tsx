import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, X, Bot, Mic } from "lucide-react";


interface CreateJobFormProps {
  onSuccess?: () => void;
  initialData?: any;
  isEditing?: boolean;
  showHeader?: boolean;
  companies?: any[];
}

export default function CreateJobForm({
  onSuccess,
  initialData,
  isEditing = false,
  showHeader = true,
  companies,
}: CreateJobFormProps) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    area: initialData?.area || "",
    seniority: (initialData?.seniority || "") as
      | "junior"
      | "pleno"
      | "senior"
      | "lead"
      | "",
    work_model: (initialData?.work_model || "") as
      | "remoto"
      | "presencial"
      | "hibrido"
      | "",
    city: initialData?.city || "",
    state: initialData?.state || "",
    salary_min: initialData?.salary_min?.toString() || "",
    salary_max: initialData?.salary_max?.toString() || "",
    description_md: initialData?.description_md || "",
    require_registration: initialData?.require_registration ?? true,
    benefits: Array.isArray(initialData?.benefits)
      ? initialData?.benefits
      : initialData?.benefits
      ? JSON.parse(initialData.benefits)
      : [],
    disc_profile: initialData?.disc_profile || {
      D: 0,
      I: 0,
      S: 0,
      C: 0,
    },
    empresa_id: initialData?.empresa_id ? String(initialData.empresa_id) : "",
    cbo: initialData?.cbo || "",
  });

  const [skills, setSkills] = useState({
    required: (initialData?.skills_required || []) as string[],
    nice: (initialData?.skills_nice || []) as string[],
    languages: (initialData?.languages || []) as string[],
    certifications: (initialData?.certifications || []) as string[],
  });

  const [newSkill, setNewSkill] = useState({
    required: "",
    nice: "",
    languages: "",
    certifications: "",
    benefit: "",
  });

  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [recording, setRecording] = useState(false);
  const [empresas, setEmpresas] = useState<any[]>(companies || []);
  const [cboList, setCboList] = useState<any[]>([]);
  const [cboSearch, setCboSearch] = useState("");
  const [cboDropdownOpen, setCboDropdownOpen] = useState(false);

  useEffect(() => {
    if (isEditing && formData.cbo && cboList.length > 0) {
      const selected = cboList.find((cbo) => cbo.code === formData.cbo);
      if (selected) {
        setCboSearch(`${selected.code} - ${selected.name}`);
      }
    }
  }, [isEditing, formData.cbo, cboList]);

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchCBO = async () => {
    const url =
      "https://cdn.jsdelivr.net/gh/lucassmacedo/cbo-brasil/json/CBO2002%20-%20Ocupacao.json";
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) throw new Error("Falha ao baixar CBO");
    const data = await response.json();
    setCboList(data);
  };

  const fetchCompanies = async () => {
    const response = await fetch(`${API_URL}/api/companies`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      console.error(
        "Error fetching companies:",
        data.error || response.statusText
      );
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar as empresas",
      });
      return;
    }

    const data = await response.json();
    setEmpresas(data || []);
  };

  useEffect(() => {
    fetchCompanies();
    fetchCBO();
  }, []);

  const addSkill = (
    type: "required" | "nice" | "languages" | "certifications" | "benefit"
  ) => {
    const skill = newSkill[type].trim();
    if (type === "benefit") {
      if (skill && !formData.benefits.includes(skill)) {
        setFormData((prev) => ({
          ...prev,
          benefits: [...prev.benefits, skill],
        }));
        setNewSkill((prev) => ({ ...prev, benefit: "" }));
      }
      return;
    }
    if (skill && !skills[type].includes(skill)) {
      setSkills((prev) => ({
        ...prev,
        [type]: [...prev[type], skill],
      }));
      setNewSkill((prev) => ({
        ...prev,
        [type]: "",
      }));
    }
  };

  const removeSkill = (
    type: "required" | "nice" | "languages" | "certifications" | "benefit",
    skill: string
  ) => {
    if (type === "benefit") {
      setFormData((prev) => ({
        ...prev,
        benefits: prev.benefits.filter((s) => s !== skill),
      }));
      return;
    }
    setSkills((prev) => ({
      ...prev,
      [type]: prev[type].filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Você precisa estar logado para criar uma vaga",
      });
      return;
    }

    if (!formData.seniority) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, selecione o nível de senioridade",
      });
      return;
    }

    if (!formData.work_model) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, selecione o modelo de trabalho",
      });
      return;
    }

    setLoading(true);

    let jobData;

    if (isEditing) {
      jobData = {
        title: formData.title,
        area: formData.area,
        seniority: formData.seniority as "junior" | "pleno" | "senior" | "lead",
        work_model: formData.work_model as "remoto" | "presencial" | "hibrido",
        city: formData.city || null,
        state: formData.state || null,
        salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
        description_md: formData.description_md,
        skills_required: skills.required,
        skills_nice: skills.nice,
        languages: skills.languages,
        certifications: skills.certifications,
        is_active: true,
        require_registration: formData.require_registration,
        benefits: JSON.stringify(formData.benefits),
        disc_profile: formData.disc_profile,
        empresa_id: formData.empresa_id,
        cbo: formData.cbo,
      };

      try {
        const response = await fetch(
          `${API_URL}/api/jobs/edit/${initialData.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(jobData),
          }
        );
        if (!response.ok) {
          throw new Error("Failed to update job");
        }
        toast({
          title: "Sucesso",
          description: "Vaga atualizada com sucesso",
        });
        onSuccess();
      } catch (error) {
        console.error("Error updating job:", error);
      }
    } else {
      jobData = {
        title: formData.title,
        area: formData.area,
        seniority: formData.seniority as "junior" | "pleno" | "senior" | "lead",
        work_model: formData.work_model as "remoto" | "presencial" | "hibrido",
        city: formData.city || null,
        state: formData.state || null,
        salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
        description_md: formData.description_md,
        skills_required: skills.required,
        skills_nice: skills.nice,
        languages: skills.languages,
        certifications: skills.certifications,
        created_by: user.userId,
        is_active: true,
        require_registration: formData.require_registration,
        benefits: JSON.stringify(formData.benefits),
        disc_profile: formData.disc_profile,
        empresa_id: formData.empresa_id,
        cbo: formData.cbo,
      };

      try {
        const response = await fetch(`${API_URL}/api/jobs/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(jobData),
        });
        if (!response.ok) {
          throw new Error("Failed to create job");
        }
        toast({
          description: "Vaga criada com sucesso",
        });
      } catch (error) {
        toast({
          description: "Erro ao criar vaga",
        });
        console.error("Error creating job:", error);
      } finally {
        setLoading(false);
        onSuccess();
      }
    }
  };

  return (
    <div
      className={
        showHeader
          ? "min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden"
          : ""
      }
    >
      {showHeader && (
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[700px] h-[700px] pointer-events-none z-0">
          <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-70"></div>
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
            <defs>
              <pattern
                id="grid-createjob"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#7c3aed22"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-createjob)" />
          </svg>
        </div>
      )}
      <div
        className={
          showHeader ? "container py-8 max-w-4xl relative z-10" : "max-w-4xl"
        }
      >
        {showHeader && (
          <div className="mb-6">
            <Button
              variant="ghost"
              className="text-purple-400 hover:bg-purple-900/20 mb-4"
              onClick={() => navigate("/admin")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Admin
            </Button>
            <h1 className="text-4xl font-extrabold mb-2 text-white animate-slide-in-up">
              {isEditing ? "Editar Vaga" : "Criar Nova Vaga"}
            </h1>
            <p className="text-zinc-300 animate-fade-in">
              {isEditing
                ? "Atualize as informações da vaga"
                : "Preencha as informações da nova vaga de emprego"}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div
            className={
              showHeader
                ? "bg-[#181a2a] border border-zinc-800 text-white rounded-xl p-6 animate-pop-in"
                : "space-y-4"
            }
          >
            {showHeader && (
              <h2 className="text-lg font-bold mb-4 text-white animate-fade-in">
                Informações Básicas
              </h2>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Empresa *</Label>
                <Select
                  required
                  value={formData.empresa_id}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      empresa_id: value,
                    }))
                  }
                  disabled={!empresas || empresas.length === 0}
                >
                  <SelectTrigger className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all">
                    <SelectValue
                      placeholder="Selecione a empresa"
                      className="text-white"
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-[#23243a] border-zinc-700 text-white">
                    {(empresas || []).map((company) => (
                      <SelectItem key={company.id} value={String(company.id)}>
                        {company.nome_fantasia}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cbo">CBO (Ocupação) *</Label>
                <div className="relative">
                  <input
                    type="text"
                    value={cboSearch}
                    onChange={(e) => {
                      setCboSearch(e.target.value);
                      setCboDropdownOpen(true);
                    }}
                    onFocus={() => setCboDropdownOpen(true)}
                    onBlur={() =>
                      setTimeout(() => setCboDropdownOpen(false), 150)
                    }
                    placeholder="Digite para pesquisar ocupação..."
                    className="w-full px-2 py-2 rounded bg-[#23243a] text-white border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {cboDropdownOpen && (
                    <ul className="absolute left-0 right-0 max-h-64 overflow-y-auto bg-[#23243a] border border-zinc-700 z-20 rounded shadow-lg mt-1">
                      {cboList
                        .filter((cbo) => cbo.name && cbo.name.trim() !== "")
                        .filter(
                          (cbo) =>
                            cboSearch.trim() === "" ||
                            cbo.name
                              .toLowerCase()
                              .includes(cboSearch.toLowerCase()) ||
                            cbo.code
                              .toLowerCase()
                              .includes(cboSearch.toLowerCase())
                        )
                        .slice(0, 100)
                        .map((cbo) => (
                          <li
                            key={cbo.code + "-" + cbo.name}
                            className="px-3 py-2 cursor-pointer hover:bg-purple-900"
                            onMouseDown={() => {
                              setFormData((prev) => ({
                                ...prev,
                                cbo: cbo.code,
                                title: `${cbo.name}`,
                              }));
                              setCboSearch(`${cbo.code} - ${cbo.name}`);
                              setCboDropdownOpen(false);
                            }}
                          >
                            {cbo.code} - {cbo.name}
                          </li>
                        ))}
                      {cboList
                        .filter((cbo) => cbo.name && cbo.name.trim() !== "")
                        .filter(
                          (cbo) =>
                            cboSearch.trim() === "" ||
                            cbo.name
                              .toLowerCase()
                              .includes(cboSearch.toLowerCase()) ||
                            cbo.code
                              .toLowerCase()
                              .includes(cboSearch.toLowerCase())
                        ).length === 0 && (
                        <li className="px-3 py-2 text-zinc-400">
                          Nenhuma ocupação encontrada
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Título da Vaga *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="ex: Desenvolvedor Frontend React"
                  required
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Área *</Label>
                <Input
                  id="area"
                  value={formData.area}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, area: e.target.value }))
                  }
                  placeholder="ex: Tecnologia"
                  required
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Benefícios</Label>
              <div className="flex gap-2">
                <Input
                  value={newSkill.benefit}
                  onChange={(e) =>
                    setNewSkill((prev) => ({
                      ...prev,
                      benefit: e.target.value,
                    }))
                  }
                  placeholder="ex: Vale alimentação"
                  onKeyPress={(e) =>
                    e.key === "Enter" &&
                    (e.preventDefault(), addSkill("benefit"))
                  }
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
                <Button
                  type="button"
                  className="bg-purple-600 text-white hover:bg-purple-700"
                  onClick={() => addSkill("benefit")}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.benefits.map((benefit) => (
                  <Badge
                    key={benefit}
                    variant="default"
                    className="flex items-center gap-1 bg-purple-950 text-purple-200 border border-purple-700"
                  >
                    {benefit}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeSkill("benefit", benefit)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="seniority">Nível de Senioridade *</Label>
                <Select
                  value={formData.seniority}
                  onValueChange={(
                    value: "junior" | "pleno" | "senior" | "lead"
                  ) => setFormData((prev) => ({ ...prev, seniority: value }))}
                >
                  <SelectTrigger className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all">
                    <SelectValue
                      placeholder="Selecione o nível"
                      className="text-white"
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-[#23243a] border-zinc-700 text-white">
                    <SelectItem value="junior">Júnior</SelectItem>
                    <SelectItem value="pleno">Pleno</SelectItem>
                    <SelectItem value="senior">Sênior</SelectItem>
                    <SelectItem value="lead">Lead</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="work_model">Modelo de Trabalho *</Label>
                <Select
                  value={formData.work_model}
                  onValueChange={(value: "remoto" | "presencial" | "hibrido") =>
                    setFormData((prev) => ({ ...prev, work_model: value }))
                  }
                >
                  <SelectTrigger className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all">
                    <SelectValue
                      placeholder="Selecione o modelo"
                      className="text-white"
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-[#23243a] border-zinc-700 text-white">
                    <SelectItem value="remoto">Remoto</SelectItem>
                    <SelectItem value="presencial">Presencial</SelectItem>
                    <SelectItem value="hibrido">Híbrido</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_min">Salário Mínimo</Label>                
                <Input
                  id="salary_min"
                  type="number"
                  value={formData.salary_min}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      salary_min: e.target.value,
                    }))
                  }
                  placeholder="ex: 1000"
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_max">Salário Max</Label>
                <Input
                  id="salary_max"
                  type="number"
                  value={formData.salary_max}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      salary_max: e.target.value,
                    }))
                  }
                  placeholder="ex: 2000"
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      city: e.target.value,
                    }))
                  }
                  placeholder="ex: Itapira"
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">Estado</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      state: e.target.value,
                    }))
                  }
                  placeholder="ex: SP"
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center justify-between w-full">
                  <Label htmlFor="description">Descrição da Vaga</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      disabled={loading || formData.title.trim() === ""}
                      className="mt-1 bg-purple-700 hover:bg-purple-800 h-6"
                      onClick={async () => {
                        setLoading(true);
                        try {
                          const response = await fetch(
                            `${API_URL}/api/jobs/generate-description`,
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({
                                title: formData.title,
                                city: formData.city,
                                state: formData.state,
                                description_md: formData.description_md,
                              }),
                            }
                          );
                          const result = await response.json();
                          let improved = result.improved_description?.trim();
                          if (improved) {
                            improved = improved.replace(/\*/g, "");
                            setFormData((prev) => ({
                              ...prev,
                              description_md: improved,
                            }));
                            toast({
                              title: "Descrição gerada!",
                              description: "O texto foi gerado com IA.",
                            });
                          } else {
                            toast({
                              variant: "destructive",
                              title: "Erro",
                              description:
                                "Não foi possível gerar a descrição.",
                            });
                          }
                        } catch (err) {
                          toast({
                            variant: "destructive",
                            title: "Erro",
                            description: "Falha ao conectar à API.",
                          });
                        } finally {
                          setLoading(false);
                        }
                      }}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg
                            className="animate-spin h-4 w-4 text-purple-500"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8z"
                            />
                          </svg>
                          Gerando...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Bot className="text-white" /> Sugerir descrição com
                          I.A
                        </span>
                      )}
                    </Button>
                    <Button
                      type="button"
                      className="mt-1 bg-purple-700 hover:bg-purple-800 h-6"
                      title="Gravar descrição por voz"
                      onClick={() => {
                        setRecording(true);
                        if (
                          !(
                            "webkitSpeechRecognition" in window ||
                            "SpeechRecognition" in window
                          )
                        ) {
                          toast({
                            variant: "destructive",
                            title: "Microfone não suportado",
                            description:
                              "Seu navegador não suporta reconhecimento de voz.",
                          });
                          return;
                        }
                        let SpeechRecognition =
                          window.SpeechRecognition ||
                          window.webkitSpeechRecognition;
                        const recognition = new SpeechRecognition();
                        recognition.lang = "pt-BR";
                        recognition.interimResults = false;
                        recognition.maxAlternatives = 1;
                        toast({
                          title: "Gravando...",
                          description: "Fale a descrição da vaga.",
                        });
                        recognition.start();
                        recognition.onresult = (event) => {
                          const transcript = event.results[0][0].transcript;
                          setFormData((prev) => ({
                            ...prev,
                            description_md: prev.description_md
                              ? prev.description_md + "\n" + transcript
                              : transcript,
                          }));
                          toast({
                            title: "Transcrição concluída!",
                            description: "Texto adicionado à descrição.",
                          });
                          setRecording(false);
                        };
                        recognition.onerror = (event) => {
                          toast({
                            variant: "destructive",
                            title: "Erro ao gravar",
                            description: event.error,
                          });
                          setLoading(false);
                        };
                      }}
                    >
                      <Mic className="text-white" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 items-start">
                <Textarea
                  id="description"
                  disabled={loading || recording}
                  value={formData.description_md}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description_md: e.target.value,
                    }))
                  }
                  placeholder="Preencha a descrição..."
                  rows={6}
                  className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
              <small className="text-muted-foreground">
                *Atenção, a Inteligência Artificial pode cometer erros, por
                favor, revise o texto gerado antes de utilizá-lo.
              </small>
            </div>
            <div className="grid gap-4 md:grid-cols-1">
              <div className="space-y-4 mt-4">
                <h3 className="text-lg font-bold mb-2 text-white">
                  Perfil DISC desejado para a vaga
                </h3>
                <div className="space-y-4">
                  {[
                    {
                      key: "D",
                      label: "Dominância",
                      color: "bg-red-500/20 border border-red-700 text-center",
                    },
                    {
                      key: "I",
                      label: "Influência",
                      color:
                        "bg-yellow-400/20 border border-yellow-700 text-center",
                    },
                    {
                      key: "S",
                      label: "Estabilidade",
                      color:
                        "bg-green-500/20 border border-green-700 text-center",
                    },
                    {
                      key: "C",
                      label: "Conformidade",
                      color:
                        "bg-purple-500/20 border border-purple-700 text-center",
                    },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center gap-4">
                      <Label
                        className={`w-32 font-semibold ${item.color} text-white rounded px-2 py-1`}
                      >
                        {item.label}
                      </Label>
                      <div className="flex-1">
                        <Slider
                          min={0}
                          max={100}
                          step={25}
                          value={[formData.disc_profile[item.key]]}
                          onValueChange={([val]) =>
                            setFormData((prev) => ({
                              ...prev,
                              disc_profile: {
                                ...prev.disc_profile,
                                [item.key]: val,
                              },
                            }))
                          }
                        />
                      </div>
                      <span className="w-10 text-right font-bold text-white">
                        {formData.disc_profile[item.key]}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className={
              showHeader
                ? "bg-[#181a2a] border border-zinc-800 text-white rounded-xl p-6 animate-pop-in"
                : "space-y-6"
            }
          >
            {showHeader && (
              <h2 className="text-lg font-bold mb-4 text-white animate-fade-in">
                Habilidades e Requisitos
              </h2>
            )}

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Habilidades Obrigatórias</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill.required}
                    onChange={(e) =>
                      setNewSkill((prev) => ({
                        ...prev,
                        required: e.target.value,
                      }))
                    }
                    placeholder="ex: React"
                    onKeyPress={(e) =>
                      e.key === "Enter" &&
                      (e.preventDefault(), addSkill("required"))
                    }
                    className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                  />
                  <Button
                    type="button"
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={() => addSkill("required")}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.required.map((skill) => (
                    <Badge
                      key={skill}
                      variant="default"
                      className="flex items-center gap-1 bg-purple-950 text-purple-200 border border-purple-700"
                    >
                      {skill}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeSkill("required", skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Habilidades Desejáveis</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill.nice}
                    onChange={(e) =>
                      setNewSkill((prev) => ({ ...prev, nice: e.target.value }))
                    }
                    placeholder="ex: TypeScript"
                    onKeyPress={(e) =>
                      e.key === "Enter" &&
                      (e.preventDefault(), addSkill("nice"))
                    }
                    className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                  />
                  <Button
                    type="button"
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={() => addSkill("nice")}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.nice.map((skill) => (
                    <Badge
                      key={skill}
                      variant="default"
                      className="flex items-center gap-1 bg-purple-950 text-purple-200 border border-purple-700"
                    >
                      {skill}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeSkill("nice", skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Idiomas</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill.languages}
                    onChange={(e) =>
                      setNewSkill((prev) => ({
                        ...prev,
                        languages: e.target.value,
                      }))
                    }
                    placeholder="ex: Inglês Fluente"
                    onKeyPress={(e) =>
                      e.key === "Enter" &&
                      (e.preventDefault(), addSkill("languages"))
                    }
                    className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                  />
                  <Button
                    type="button"
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={() => addSkill("languages")}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.languages.map((skill) => (
                    <Badge
                      key={skill}
                      variant="default"
                      className="flex items-center gap-1 bg-purple-950 text-purple-200 border border-purple-700"
                    >
                      {skill}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeSkill("languages", skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Certificações</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill.certifications}
                    onChange={(e) =>
                      setNewSkill((prev) => ({
                        ...prev,
                        certifications: e.target.value,
                      }))
                    }
                    placeholder="ex: AWS Solutions Architect"
                    onKeyPress={(e) =>
                      e.key === "Enter" &&
                      (e.preventDefault(), addSkill("certifications"))
                    }
                    className="bg-[#23243a] border border-purple-700 text-white placeholder:text-purple-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                  />
                  <Button
                    type="button"
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={() => addSkill("certifications")}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.certifications.map((skill) => (
                    <Badge
                      key={skill}
                      variant="default"
                      className="flex items-center gap-1 bg-purple-950 text-purple-200 border border-purple-700"
                    >
                      {skill}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeSkill("certifications", skill)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-700 text-white hover:bg-purple-800 animate-pop-in"
            >
              {loading
                ? isEditing
                  ? "Atualizando..."
                  : "Criando..."
                : isEditing
                ? "Atualizar Vaga"
                : "Criar Vaga"}
            </Button>
          </div>
        </form>
      </div>
      {showHeader && (
        <style>{`
          .bg-gradient-radial {
            background: radial-gradient(circle at 50% 50%, #7c3aed88 0%, #6366f188 60%, transparent 100%);
          }
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes slide-in-up {
            from { opacity: 0; transform: translateY(40px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pop-in {
            0% { opacity: 0; transform: scale(0.7); }
            80% { opacity: 1; transform: scale(1.05); }
            100% { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in { animation: fade-in 0.7s cubic-bezier(.4,0,.2,1) both; }
          .animate-slide-in-up { animation: slide-in-up 0.8s cubic-bezier(.4,0,.2,1) both; }
          .animate-pop-in { animation: pop-in 0.6s cubic-bezier(.4,0,.2,1) both; }
        `}</style>
      )}
    </div>
  );
}
