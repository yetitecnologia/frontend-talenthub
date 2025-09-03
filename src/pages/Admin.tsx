import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase,
  Users,
  FileText,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  DollarSign,
  User,
  ExternalLink,
  Bot,
  Star,
  CheckCircle,
  ArrowLeft,
  MessageCircle,
  Send,
  Factory,
} from "lucide-react";
import EditJobModal from "@/components/admin/EditJobModal";
import CreateCompanyForm from "@/components/admin/CreateCompanyForm";
import CreateJobForm from "@/components/admin/CreateJobForm";
import { downloadResume } from "@/lib/storage";
import { extractPdfText } from "@/lib/storage";
import { Textarea } from "@/components/ui/textarea";
import EditCompanyModal from "@/components/admin/EditCompanyModal";
import { set } from "date-fns";

export default function Admin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [activeCompanies, setActiveCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("jobs");
  const [createJobModalOpen, setCreateJobModalOpen] = useState(false);
  const [createCompanyModalOpen, setCreateCompanyModalOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editCompanyModalOpen, setEditCompanyModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editJobModalOpen, setEditJobModalOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [topCandidates, setTopCandidates] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [sendMessage, setSendMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [candidateSelected, setCandidateSelected] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [showLoaderModal, setShowLoaderModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  const handleViewResume = (resume: string) => {
    console.log("teste> ", resume)
    setShowResumeModal(true);
  };

  const analyzeCandidates = async (jobId: string) => {
    setAnalyzing(true);
    setShowLoaderModal(true);
    try {
      const response = await fetch(`${API_URL}/api/candidates/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId }),
      });

      if (!response.ok) {
        const data = await response.json();
        console.error(
          "Error analyzing candidates:",
          data.error || response.statusText
        );
        return;
      }

      const data = await response.json();
      setTopCandidates(data || []);
      toast({
        title: "Sucesso",
        description: "Candidatos analisados com sucesso.",
      });
    } catch (error) {
      console.error("Error analyzing candidates:", error);
    } finally {
      setAnalyzing(false);
      setShowLoaderModal(false);
    }
  };

  const toggleCompanyStatus = async (companyId: string, isActive: boolean) => {
    try {
      const response = await fetch(
        `${API_URL}/api/companies/status/${companyId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: companyId, isActive: !isActive }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        console.error(
          "Error toggling company status:",
          data.error || response.statusText
        );
        return;
      }
      toast({
        title: "Sucesso",
        description: `Empresa ${
          isActive ? "ativada" : "desativada"
        } com sucesso!`,
      });
      fetchCompanies();
    } catch (error) {
      console.error("Error toggling company status:", error);
    }
  };

  const toggleJobStatus = async (jobId: string, isActive: boolean) => {
    try {
      const response = await fetch(`${API_URL}/api/jobs/status/${jobId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: jobId, isActive: !isActive }),
      });

      if (!response.ok) {
        const data = await response.json();
        console.error(
          "Error toggling job status:",
          data.error || response.statusText
        );
        return;
      }
      toast({
        title: "Sucesso",
        description: `Vaga ${
          !isActive ? "ativada" : "desativada"
        } com sucesso!`,
      });

      fetchJobs();
    } catch (error) {
      console.error("Error toggling job status:", error);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/jobs`);
      const data = await response.json();

      if (!response.ok) {
        console.error(
          "Error fetching jobs:",
          data.error || response.statusText
        );
        return;
      }
      setJobs(data || []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/candidates/with-applications`
      );
      const data = await response.json();

      if (!response.ok) {
        console.error(
          "Error fetching candidates:",
          data.error || response.statusText
        );
        return;
      }

      setCandidates(data || []);
    } catch (error) {
      console.error("Error fetching candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await fetch(`${API_URL}/api/companies`);
      const data = await response.json();

      if (!response.ok) {
        console.error(
          "Error fetching companies:",
          data.error || response.statusText
        );
        return;
      }

      setCompanies(data || []);
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveCompanies = async () => {
    try {
      const response = await fetch(`${API_URL}/api/companies/active`);
      const data = await response.json();

      if (!response.ok) {
        console.error(
          "Error fetching active companies:",
          data.error || response.statusText
        );
        return;
      }

      setActiveCompanies(data || []);
    } catch (error) {
      console.error("Error fetching active companies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (user.role !== "admin" && user.role !== "recruiter") {
      navigate("/");
      return;
    }

    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchJobs(),
        fetchCandidates(),
        fetchCompanies(),
        fetchActiveCompanies(),
      ]);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar os dados",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "A combinar";
    if (min && max)
      return `R$ ${min.toLocaleString()} - R$ ${max.toLocaleString()}`;
    if (min) return `A partir de R$ ${min.toLocaleString()}`;
    return `Até R$ ${max?.toLocaleString()}`;
  };

  const handleDownloadResume = async (resumeUrl: string) => {
    try {
      await downloadResume(resumeUrl);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível baixar o currículo",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white flex items-center justify-center">
        <div className="container py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-zinc-800 rounded w-1/4"></div>
            <div className="h-32 bg-zinc-800 rounded"></div>
            <div className="h-64 bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCandidates = candidates.filter(
    (candidate) =>
      candidate.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (candidate.city &&
        candidate.city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalApplications = candidates.reduce(
    (total, candidate) => total + candidate.applications.length,
    0
  );
  const newApplications = candidates.reduce(
    (total, candidate) =>
      total +
      candidate.applications.filter((app) => app.status === "novo").length,
    0
  );

  const toE164BR = (raw) => {
    const digits = raw.replace(/\D/g, "");
    const cleaned = digits.replace(/^0+/, "");
    if (cleaned.startsWith("55")) return cleaned;
    return "55" + cleaned;
  };

  const openWhatsApp = (phone, message) => {
    const phoneE164 = toE164BR(phone);
    const text = encodeURIComponent(message);
    const url = `https://wa.me/${phoneE164}?text=${text}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden pt-20">
      
      <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[700px] h-[700px] pointer-events-none z-0">
        <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-70"></div>
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <pattern
              id="grid-admin"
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
          <rect width="100%" height="100%" fill="url(#grid-admin)" />
        </svg>
      </div>
      <div className="container py-8 relative z-10">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold mb-2 text-white animate-slide-in-up">
            Painel Administrativo
          </h1>
          <p className="text-zinc-300 animate-fade-in">
            Gerencie vagas, candidaturas e candidatos
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-300">
                Total de Vagas
              </CardTitle>
              <Briefcase className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{jobs.length}</div>
              <p className="text-xs text-zinc-400">
                {jobs.filter((job) => job.is_active).length} ativas
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-300">
                Candidaturas
              </CardTitle>
              <FileText className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {totalApplications}
              </div>
              <p className="text-xs text-zinc-400">{newApplications} novas</p>
            </CardContent>
          </Card>

          <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-300">
                Candidatos
              </CardTitle>
              <Users className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {candidates.length}
              </div>
              <p className="text-xs text-zinc-400">Total registrados</p>
            </CardContent>
          </Card>

          <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-300">
                Empresas
              </CardTitle>
              <Factory className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {companies.length}
              </div>
              <p className="text-xs text-zinc-400">Total registrados</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[#181a2a] border border-zinc-800">
            <TabsTrigger
              value="jobs"
              className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
            >
              Vagas
            </TabsTrigger>
            <TabsTrigger
              value="candidates"
              className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
            >
              Candidatos
            </TabsTrigger>
            <TabsTrigger
              value="companies"
              className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
            >
              Empresas
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 ">
                <Search className="absolute left-3 top-3 h-4 w-4 text-purple-400" />
                <Input
                  placeholder="Pesquisar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-[#181a2a] border border-zinc-800 text-white placeholder:text-zinc-400"
                />
              </div>
              {activeTab === "jobs" && (
                <Button
                  className="bg-purple-700 text-white hover:bg-purple-800"
                  onClick={() => setCreateJobModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Vaga
                </Button>
              )}
              {activeTab === "companies" && (
                <Button
                  className="bg-purple-700 text-white hover:bg-purple-800"
                  onClick={() => setCreateCompanyModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Empresa
                </Button>
              )}
              {/* Modal de criação de vaga */}
              <Dialog
                open={createJobModalOpen}
                onOpenChange={setCreateJobModalOpen}
              >
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                  <CreateJobForm
                    showHeader={false}
                    companies={activeCompanies}
                    onSuccess={() => {
                      setCreateJobModalOpen(false);
                      fetchJobs();
                    }}
                  />
                </DialogContent>
              </Dialog>
              {/* Modal de criação de empresa */}
              <Dialog
                open={createCompanyModalOpen}
                onOpenChange={setCreateCompanyModalOpen}
              >
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                  <CreateCompanyForm
                    onSuccess={() => {
                      setCreateCompanyModalOpen(false);
                      fetchCompanies();
                    }}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <TabsContent value="companies" className="space-y-4">
            {companies.length === 0 ? (
              <p className="text-zinc-400">Nenhuma empresa cadastrada.</p>
            ) : (
              companies.map((company) => (
                <Card
                  key={company.id}
                  className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-white animate-fade-in">
                          {company.nome_fantasia}
                        </CardTitle>
                        <CardDescription className="mt-2 text-zinc-400 animate-fade-in">
                          {company.razao_social} - CNPJ: {company.cnpj}
                        </CardDescription>
                        <CardDescription className="mt-1 text-zinc-400 animate-fade-in">
                          {company.endereco}
                        </CardDescription>
                        <CardDescription className="mt-1 text-zinc-400 animate-fade-in">
                          Responsável: {company.responsavel}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={
                            !company.is_active
                              ? "bg-gray-600"
                              : "bg-green-800 text-purple-200"
                          }
                        >
                          {company.is_active ? "Ativa" : "Inativa"}
                        </Badge>
                        <Button
                          size="sm"
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          onClick={() => {
                            setEditingCompanyId(company.id);
                            setEditCompanyModalOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 text-white" />
                        </Button>
                        <Button
                          size="sm"
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          onClick={() =>
                            toggleCompanyStatus(company.id, company.is_active)
                          }
                        >
                          {company.is_active ? "Desativar" : "Ativar"}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="jobs" className="space-y-4">
            {filteredJobs.map((job) => (
              <Card
                key={job.id}
                className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in py-6"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-white animate-fade-in">
                        {job.title}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-4 mt-2 text-zinc-400 animate-fade-in">
                        <span className="flex items-center gap-1">
                          <Factory className="h-3 w-3 text-purple-400" />
                          {job.nome_fantasia || "Empresa não informada"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3 text-purple-400" />
                          {job.area}
                        </span>
                        {job.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-purple-400" />
                            {job.city}, {job.state}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-purple-400" />
                          {formatSalary(job.salary_min, job.salary_max)}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          !job.is_active
                            ? "bg-gray-600"
                            : "bg-green-800 text-purple-200"
                        }
                      >
                        {job.is_active ? "Ativa" : "Inativa"}
                      </Badge>
                      <TooltipProvider delayDuration={200}>
                        {analyzing ||
                        candidates.filter((c) =>
                          c.applications.some((a) => a.job.id === job.id)
                        ).length < 0 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span>
                                <Button
                                  size="sm"
                                  className="bg-purple-700 text-white hover:bg-purple-800"
                                  onClick={() => analyzeCandidates(job.id)}
                                  disabled
                                >
                                  {analyzing ? (
                                    <>
                                      <Bot className="mr-2" /> Analisando...
                                    </>
                                  ) : (
                                    <>
                                      <Bot className="mr-2" /> Analisar com I.A
                                    </>
                                  )}
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              É necessário pelo menos 2 candidatos para
                              analisar.
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <Button
                            size="sm"
                            className="bg-purple-700 text-white hover:bg-purple-800"
                            onClick={() => analyzeCandidates(job.id)}
                          >
                            {analyzing ? (
                              <>
                                <Bot className="mr-2" /> Analisando...
                              </>
                            ) : (
                              <>
                                <Bot className="mr-2" /> Analisar com I.A
                              </>
                            )}
                          </Button>
                        )}
                      </TooltipProvider>
                      <div className="flex items-center gap-1">
                        {/* <Button
                          size="sm"
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          onClick={() => {
                            setActiveTab("candidates");
                          }}
                        >
                          <Users className="h-4 w-4 text-white" />
                        </Button> */}
                        <Button
                          size="sm"
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          onClick={() => {
                            setEditingJobId(job.id);
                            setEditJobModalOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 text-white" />
                        </Button>
                        <Button
                          size="sm"
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          onClick={() => toggleJobStatus(job.id, job.is_active)}
                        >
                          {job.is_active ? "Desativar" : "Ativar"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mt-2">
                    {Array.isArray(job.benefits) && job.benefits.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {job.benefits.map((benefit) => (
                          <Badge
                            key={benefit}
                            variant="default"
                            className="bg-purple-950 text-purple-200 border border-purple-700"
                          >
                            {benefit}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {topCandidates.length > 0 ||
                    (job.analysis_result && job.analysis_result.length > 0) ? (
                      <div className="mt-4">
                        <h4 className="text-purple-400 font-bold mb-2">
                          Top 5 candidatos{" "}
                          <small>(Inteligência Artificial)</small>
                        </h4>
                        <ul className="space-y-1">
                          {(
                            (topCandidates.length > 0
                              ? topCandidates
                              : job.analysis_result) || []
                          )
                            .slice()
                            .sort(
                              (a: any, b: any) =>
                                (b.score ?? 0) - (a.score ?? 0)
                            )
                            .map((c: any, i: number) => {
                              let icon = null;
                              if (i === 0) {
                                icon = (
                                  <span title="1º lugar" className="ml-1">
                                    🥇
                                  </span>
                                );
                              } else if (i === 1) {
                                icon = (
                                  <span title="2º lugar" className="ml-1">
                                    🥈
                                  </span>
                                );
                              } else if (i === 2) {
                                icon = (
                                  <span title="3º lugar" className="ml-1">
                                    🥉
                                  </span>
                                );
                              } else if (i === 3) {
                                icon = (
                                  <span title="4º lugar" className="ml-1">
                                    🏅
                                  </span>
                                );
                              } else if (i === 4) {
                                icon = (
                                  <span title="5º lugar" className="ml-1">
                                    🎖️
                                  </span>
                                );
                              }
                              return (
                                <li
                                  key={i}
                                  className="text-white flex items-center gap-2"
                                >
                                  {icon} {c.name}{" "}
                                  <span className="text-purple-300">
                                    ({c.score})
                                  </span>
                                  <Button
                                    size="sm"
                                    className="bg-purple-700 text-white hover:bg-purple-800 ml-2"
                                    onClick={() => {
                                      setSelectedResult(c);
                                      setShowResultModal(true);
                                    }}
                                  >
                                    Ver resultado
                                  </Button>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    ) : null}
                    <Dialog
                      open={showResultModal}
                      onOpenChange={setShowResultModal}
                    >
                      <DialogContent className="bg-[#181a2a] border border-purple-400 text-white animate-pop-in max-w-6xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-white text-2xl flex items-center gap-2">
                            <Bot className="h-6 w-6 text-purple-400" />{" "}
                            Resultado da Análise
                            <small className="ml-2 text-base text-purple-300">
                              (Inteligência Artificial)
                            </small>
                          </DialogTitle>
                        </DialogHeader>
                        {selectedResult && (
                          <div className="space-y-6">
                            <div className="flex items-center gap-4 mb-2">
                              <Avatar className="w-12 h-12">
                                <AvatarFallback className="bg-purple-900 text-purple-200 font-bold text-lg w-12 h-12 flex items-center justify-center">
                                  {selectedResult.name
                                    ?.split(" ")
                                    .map((n: string) => n[0])
                                    .join("")
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex items-center justify-between w-full">
                                <div>
                                  <div className="text-xl font-bold text-white">
                                    {selectedResult.name}
                                  </div>
                                  <div className="text-purple-400 font-semibold text-lg">
                                    Score: {selectedResult.score}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {/* <Button
                                    onClick={() => {
                                      handleViewResume(selectedResult.url);
                                    }}
                                  >
                                    <Search className="h-4 w-4 inline" /> Ver
                                    Currículo
                                  </Button> */}
                                  <Button
                                    onClick={() => {
                                      setSendMessage(true);
                                      setMessage(
                                        `Olá ${selectedResult.name}, você foi selecionado para uma entrevista, gostaria de agendar um horário?`
                                      );
                                      setCandidateSelected(selectedResult);
                                    }}
                                    className="bg-purple-700 text-white hover:bg-purple-800"
                                  >
                                    <MessageCircle className="h-4 w-4 inline" />{" "}
                                    Chamar para entrevista
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                              {selectedResult.justification &&
                                typeof selectedResult.justification ===
                                  "object" && (
                                  <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {selectedResult.justification.motivo && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-green-900/40 to-green-700/20 border-l-4 border-green-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-green-300 mb-1">
                                              Motivo
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .motivo
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification.exp && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-green-900/40 to-green-700/20 border-l-4 border-green-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-green-300 mb-1">
                                              Experiências anteriores
                                            </div>
                                            <div className="text-white">
                                              {selectedResult.justification.exp}
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification
                                        .justificativa && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-green-900/40 to-green-700/20 border-l-4 border-green-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-green-300 mb-1">
                                              Justificativa
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .justificativa
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification
                                        .positives && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-emerald-900/40 to-emerald-700/20 border-l-4 border-emerald-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-emerald-300 mb-1">
                                              Pontos Fortes
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .positives
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification
                                        .negatives && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-red-900/40 to-red-700/20 border-l-4 border-red-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-red-300 mb-1">
                                              Pontos Fracos
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .negatives
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification
                                        .potencial && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-blue-900/40 to-blue-700/20 border-l-4 border-blue-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-blue-300 mb-1">
                                              Potencial
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .potencial
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      {selectedResult.justification
                                        .suggested_courses && (
                                        <div className="p-4 rounded-lg bg-gradient-to-r from-purple-900/40 to-purple-700/20 border-l-4 border-purple-400 flex gap-3 items-start">
                                          <div>
                                            <div className="font-bold text-purple-300 mb-1">
                                              Cursos Sugeridos
                                            </div>
                                            <div className="text-white">
                                              {
                                                selectedResult.justification
                                                  .suggested_courses
                                              }
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </>
                                )}
                              {(selectedResult.justification ||
                                selectedResult.Justificativa) &&
                                typeof selectedResult.justification ===
                                  "string" && (
                                  <div className="p-4 rounded-lg bg-gradient-to-r from-purple-900/40 to-purple-700/20 border-l-4 border-purple-400 flex gap-3 items-start">
                                    <FileText className="h-5 w-5 text-purple-400 mt-1" />
                                    <div>
                                      <div className="font-bold text-purple-300 mb-1">
                                        Justificativa
                                      </div>
                                      <div className="text-white">
                                        {selectedResult.justification}
                                      </div>
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-zinc-400 animate-fade-in mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-purple-400" />
                      Criada em{" "}
                      {new Date(job.created_at).toLocaleDateString("pt-BR")}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3 text-purple-400" />
                      {job.applications_count || 0} candidaturas
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="candidates" className="space-y-4">
            {filteredCandidates.map((candidate) => (
              <Card
                key={candidate.id}
                className="bg-[rgb(24,26,42)] border border-zinc-800 text-white animate-pop-in"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2 text-white animate-fade-in">
                        {candidate.users.name}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-purple-400 hover:bg-purple-900/40 hover:text-purple-100"
                          onClick={() => {
                            setSelectedCandidate(candidate);
                            setCandidateModalOpen(true);
                          }}
                        >
                          <User className="w-4 h-4" />
                        </Button>
                        {candidate.resume_url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-purple-400 hover:bg-purple-900/40 hover:text-purple-100"
                            onClick={() =>
                              handleDownloadResume(candidate.resume_url)
                            }
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}
                      </CardTitle>
                      <CardDescription className="mt-2 text-zinc-400 animate-fade-in">
                        {candidate.years_experience && (
                          <span>
                            {candidate.years_experience} anos de experiência
                          </span>
                        )}
                        {candidate.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-purple-400" />
                            {candidate.city}, {candidate.state}
                          </span>
                        )}
                        {candidate.salary_expectation && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-purple-400" />
                            R$ {candidate.salary_expectation.toLocaleString()}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-zinc-400 animate-fade-in">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-purple-400" />
                        Cadastrado em{" "}
                        {new Date(candidate.created_at).toLocaleDateString(
                          "pt-BR"
                        )}
                      </span>
                      {candidate.phone && <span>{candidate.phone}</span>}
                    </div>
                    {candidate.applications.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 text-zinc-300">
                          Candidaturas ({candidate.applications.length})
                        </h4>
                        <div className="space-y-2">
                          {candidate.applications.map((application) => (
                            <div
                              key={application.id}
                              className="flex items-center justify-between p-3 border border-zinc-800 rounded-lg bg-[#181a2a]"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-white">
                                    {application.job.title}
                                  </span>
                                  {/* <Badge variant="default">
                                    {getStatusLabel(application.status)}
                                  </Badge> */}
                                </div>
                                <div className="text-sm text-zinc-400">
                                  {application.job.area} •{" "}
                                  {new Date(
                                    application.created_at
                                  ).toLocaleDateString("pt-BR")}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {candidate.applications.length === 0 && (
                      <div className="text-sm text-zinc-400">
                        Nenhuma candidatura encontrada
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>

        <EditJobModal
          isOpen={editJobModalOpen}
          onClose={() => {
            setEditJobModalOpen(false);
            setEditingJobId(null);
          }}
          jobId={editingJobId}
          onSuccess={() => {
            fetchJobs();
            toast({
              title: "Sucesso",
              description: "Vaga atualizada com sucesso",
            });
          }}
        />

        <EditCompanyModal
          isOpen={editCompanyModalOpen}
          onClose={() => {
            setEditCompanyModalOpen(false);
            setEditingCompanyId(null);
          }}
          companyId={editingCompanyId}
          onSuccess={() => {
            fetchCompanies();
            toast({
              title: "Sucesso",
              description: "Dados da empresa atualizados com sucesso",
            });
          }}
        />

        <Dialog open={showResumeModal} onOpenChange={setShowResumeModal}>
          <DialogContent className="bg-[#181a2a] border border-purple-400 text-white animate-pop-in max-w-6xl max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Currículo</h3>
              {selectedCandidate && (
                <iframe
                  src={selectedCandidate.resume_url}
                  className="w-full h-[60vh] border border-zinc-800"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={candidateModalOpen} onOpenChange={setCandidateModalOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <DialogHeader>
              <DialogTitle className="text-white">
                Detalhes do Candidato
              </DialogTitle>
            </DialogHeader>
            {selectedCandidate && (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-lg bg-purple-900 text-purple-200">
                      {selectedCandidate.users.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white">
                      {selectedCandidate.users.name}
                    </h3>
                    <div className="space-y-2 mt-2">
                      {selectedCandidate.years_experience && (
                        <p className="text-sm text-zinc-400">
                          {selectedCandidate.years_experience} anos de
                          experiência
                        </p>
                      )}
                      {selectedCandidate.city && (
                        <p className="text-sm text-zinc-400 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-purple-400" />
                          {selectedCandidate.city}, {selectedCandidate.state}
                        </p>
                      )}
                      {selectedCandidate.salary_expectation && (
                        <p className="text-sm text-zinc-400 flex items-center gap-1">
                          <DollarSign className="h-3 w-3 text-purple-400" />
                          R${" "}
                          {selectedCandidate.salary_expectation.toLocaleString()}
                        </p>
                      )}
                      {selectedCandidate.phone && (
                        <p className="text-sm text-zinc-400">
                          {selectedCandidate.phone}
                        </p>
                      )}
                    </div>
                  </div>
                  {selectedCandidate.resume_url && (
                    <Button
                      size="sm"
                      className="bg-purple-700 text-white hover:bg-purple-800"
                      onClick={() =>
                        handleDownloadResume(selectedCandidate.resume_url!)
                      }
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Currículo
                    </Button>
                  )}
                </div>

                <div className="text-sm text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-purple-400" />
                    Cadastrado em{" "}
                    {new Date(selectedCandidate.created_at).toLocaleDateString(
                      "pt-BR"
                    )}
                  </span>
                </div>

                {selectedCandidate.applications.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3 text-zinc-300">
                      Candidaturas ({selectedCandidate.applications.length})
                    </h4>
                    <div className="space-y-3">
                      {selectedCandidate.applications.map((application) => (
                        <div
                          key={application.id}
                          className="p-4 border border-zinc-800 rounded-lg bg-[#181a2a]"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-white">
                                  {application.job.title}
                                </span>
                                <Badge variant="default">
                                  {application.status}
                                </Badge>
                              </div>
                              <div className="text-sm text-zinc-400">
                                {application.job.area} •{" "}
                                {new Date(
                                  application.created_at
                                ).toLocaleDateString("pt-BR")}
                              </div>
                            </div>
                          </div>
                          {/* <div className="flex gap-2 flex-wrap">
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              onClick={() =>
                                updateApplicationStatus(
                                  application.id,
                                  "triagem"
                                )
                              }
                              disabled={application.status === "triagem"}
                            >
                              Triagem
                            </Button>
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              onClick={() =>
                                updateApplicationStatus(
                                  application.id,
                                  "entrevista"
                                )
                              }
                              disabled={application.status === "entrevista"}
                            >
                              Entrevista
                            </Button>
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              onClick={() =>
                                updateApplicationStatus(
                                  application.id,
                                  "oferta"
                                )
                              }
                              disabled={application.status === "oferta"}
                            >
                              Oferta
                            </Button>
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              onClick={() =>
                                updateApplicationStatus(
                                  application.id,
                                  "rejeitado"
                                )
                              }
                              disabled={application.status === "rejeitado"}
                            >
                              Rejeitar
                            </Button>
                          </div> */}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selectedCandidate.applications.length === 0 && (
                  <div className="text-sm text-zinc-400 p-4 bg-[#181a2a] rounded-lg text-center">
                    Nenhuma candidatura encontrada
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
        <Dialog open={sendMessage} onOpenChange={setSendMessage}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
            <DialogHeader>
              <DialogTitle className="text-white">Enviar mensagem</DialogTitle>
            </DialogHeader>
            {candidateSelected && (
              <>
                <DialogDescription className="text-sm text-zinc-400">
                  <span className="text-muted-foreground mt-2">
                    Abaixo segue uma sugestão de mensagem, altere conforme sua
                    necessidade.
                  </span>
                  <Textarea
                    className="bg-[#23243a] border border-zinc-700 text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                    placeholder="Digite sua mensagem aqui..."
                    onChange={(e) => setMessage(e.target.value)}
                    value={message}
                  />
                </DialogDescription>
                <Button
                  type="submit"
                  className="bg-purple-700 text-white hover:bg-purple-800"
                  onClick={() => openWhatsApp("5519998040243", message)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Abrir conversa no Whatsapp
                </Button>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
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
      {/* Modal de loader IA */}
      <Dialog open={showLoaderModal} onOpenChange={() => {}}>
        <DialogContent className="flex flex-col items-center justify-center gap-6 max-w-xs bg-[#181a2a] border border-purple-400 text-white animate-pop-in">
          <Bot className="h-12 w-12 text-purple-400 animate-spin-slow" />
          <div className="text-lg font-semibold text-purple-300 text-center">
            Analisando candidatos, <br /> por favor aguarde...
          </div>
          <div className="flex items-center justify-center">
            <svg
              className="animate-spin h-8 w-8 text-purple-400"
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
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          </div>
          <div className="text-xs text-zinc-400 text-center">
            Não feche esta janela enquanto a análise estiver em andamento.
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
