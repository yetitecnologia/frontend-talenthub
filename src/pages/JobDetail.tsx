import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin,
  DollarSign,
  Clock,
  Briefcase,
  CheckCircle,
  Star,
  ArrowLeft,
  Send,
  Crown,
  Flag,
  Factory,
} from "lucide-react";
import ApplyJobForm from "@/components/jobs/ApplyJobForm";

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
  created_at: string;
  benefits?: string[];
  require_registration?: boolean;
  nome_fantasia?: string;
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchJob();
      checkApplicationStatus();
    }
  }, [id, user]);

  const fetchJob = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/jobs/${id}`
      );

      if (!response.ok) {
        console.error("Error fetching job:", response.statusText);
        navigate("/jobs");
        return;
      }

      const data = await response.json();

      let benefits: string[] = [];
      const rawBenefits = data["benefits"];
      if (Array.isArray(rawBenefits)) {
        benefits = rawBenefits;
      } else if (typeof rawBenefits === "string") {
        try {
          benefits = JSON.parse(rawBenefits);
        } catch {
          benefits = [];
        }
      }
      setJob({ ...data, benefits });
    } catch (error) {
      console.error("Error fetching job:", error);
      navigate("/jobs");
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    if (!user) return;
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/applications/candidate/${user.userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        console.error("Error checking application status:", response.statusText);
        return;
      }
      const data = await response.json();
      setHasApplied(!!data);
    } catch (error) {
      console.error("Error checking application status:", error);
    }
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "Salário a combinar";
    if (min && max)
      return `R$ ${min.toLocaleString()} - R$ ${max.toLocaleString()}`;
    if (min) return `A partir de R$ ${min.toLocaleString()}`;
    return `Até R$ ${max?.toLocaleString()}`;
  };

  const getSeniorityLabel = (seniority: string) => {
    const labels = {
      junior: "Júnior",
      pleno: "Pleno",
      senior: "Sênior",
      lead: "Lead",
    };
    return labels[seniority as keyof typeof labels] || seniority;
  };

  const getWorkModelLabel = (model: string) => {
    const labels = {
      remoto: "Remoto",
      presencial: "Presencial",
      hibrido: "Híbrido",
    };
    return labels[model as keyof typeof labels] || model;
  };

  const handleApplicationSuccess = () => {
    setHasApplied(true);
    setShowApplyDialog(false);
    toast({
      title: "Candidatura enviada!",
      description:
        "Sua candidatura foi enviada com sucesso. Você receberá atualizações por email.",
    });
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

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white flex items-center justify-center">
        <div className="container py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Vaga não encontrada</h1>
            <Button
              className="bg-purple-700 text-white hover:bg-purple-800"
              onClick={() => navigate("/jobs")}
            >
              Voltar para vagas
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden">
      {/* Glow radial */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[600px] h-[600px] pointer-events-none z-0">
        <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-70"></div>
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <pattern
              id="grid-detail"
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
          <rect width="100%" height="100%" fill="url(#grid-detail)" />
        </svg>
      </div>
      <div className="container py-8 relative z-10">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/jobs")}
            className="mb-4 text-purple-400 hover:bg-purple-900/20"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para vagas
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-3xl mb-2 text-white animate-fade-in">
                      {job.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-base text-zinc-400 animate-fade-in">
                      <span className="flex items-center gap-1">
                        <Factory className="h-4 w-4 text-purple-400" />
                        {job.nome_fantasia || "Empresa não informada"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-base text-zinc-400 animate-fade-in">
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4 text-purple-400" />
                        {job.area}
                      </span>
                      <Badge
                        variant="default"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {getSeniorityLabel(job.seniority)}
                      </Badge>
                    </div>
                  </div>
                  {!hasApplied &&
                    (job.require_registration ? (
                      user &&
                      user?.role === "candidate" && (
                        <Dialog
                          open={showApplyDialog}
                          onOpenChange={setShowApplyDialog}
                        >
                          <DialogTrigger asChild>
                            <Button
                              size="lg"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Candidatar-se
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white">
                            <DialogHeader>
                              <DialogTitle className="text-white">
                                Candidatar-se para {job.title}
                              </DialogTitle>
                            </DialogHeader>
                            <ApplyJobForm
                              job={job}
                              onSuccess={handleApplicationSuccess}
                            />
                          </DialogContent>
                        </Dialog>
                      )
                    ) : (
                      <Dialog
                        open={showApplyDialog}
                        onOpenChange={setShowApplyDialog}
                      >
                        <DialogTrigger asChild>
                          <Button
                            size="lg"
                            className="bg-purple-700 text-white hover:bg-purple-800"
                          >
                            <Send className="h-4 w-4 mr-2" />
                            Candidatar-se
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white">
                          <DialogHeader>
                            <DialogTitle className="text-white">
                              Candidatar-se para {job.title}
                            </DialogTitle>
                          </DialogHeader>
                          <ApplyJobForm
                            job={job}
                            onSuccess={handleApplicationSuccess}
                          />
                        </DialogContent>
                      </Dialog>
                    ))}
                  {hasApplied && user.role == 'candidate' && (
                    <Badge
                      variant="default"
                      className="flex items-center gap-1 bg-purple-900 text-purple-200 animate-fade-in"
                    >
                      <CheckCircle className="h-3 w-3" />
                      Candidatura enviada
                    </Badge>
                  )}
                  {!user && job.require_registration && (
                    <Button
                      className="bg-purple-700 text-white hover:bg-purple-800"
                      onClick={() => navigate("/auth")}
                    >
                      Entrar para candidatar
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-2 text-zinc-400 animate-fade-in">
                    <MapPin className="h-4 w-4 text-purple-400" />
                    <span>
                      {job.city && job.state
                        ? `${job.city}, ${job.state}`
                        : getWorkModelLabel(job.work_model)}
                    </span>
                    <Badge
                      variant="default"
                      className="bg-purple-900 text-purple-200 animate-fade-in"
                    >
                      {getWorkModelLabel(job.work_model)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400 animate-fade-in">
                    <DollarSign className="h-4 w-4 text-purple-400" />
                    <span>{formatSalary(job.salary_min, job.salary_max)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400 animate-fade-in">
                    <Clock className="h-4 w-4 text-purple-400" />
                    <span>
                      Publicado em{" "}
                      {new Date(job.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Job Description */}
            <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
              <CardHeader>
                <CardTitle className="text-2xl text-white animate-fade-in">
                  Sobre a vaga
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-zinc-300 animate-fade-in">
                  {job.description_md ? (
                    <pre className="whitespace-pre-wrap break-words font-sans text-zinc-300 bg-transparent border-none p-0 m-0">
                      {job.description_md}
                    </pre>
                  ) : (
                    <p className="text-zinc-400">
                      Descrição não disponível para esta vaga.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {job.benefits.length > 0 && (
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <Crown className="h-5 w-5 text-purple-400" />
                    Benefícios
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((benefit) => (
                      <Badge
                        key={benefit}
                        variant="default"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {benefit}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            {/* Required Skills */}
            {job.skills_required.length > 0 && (
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <CheckCircle className="h-5 w-5 text-purple-400" />
                    Habilidades Obrigatórias
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.skills_required.map((skill) => (
                      <Badge
                        key={skill}
                        variant="default"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Nice to Have Skills */}
            {job.skills_nice.length > 0 && (
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <Star className="h-5 w-5 text-purple-400" />
                    Habilidades Desejáveis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.skills_nice.map((skill) => (
                      <Badge
                        key={skill}
                        variant="default"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Languages */}
            {job.languages.length > 0 && (
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <Flag className="h-5 w-5 text-purple-400" />
                    Idiomas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.languages.map((language) => (
                      <Badge
                        key={language}
                        variant="default"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {language}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Certifications */}
            {job.certifications.length > 0 && (
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="text-white animate-fade-in">
                    Certificações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.certifications.map((cert) => (
                      <Badge
                        key={cert}
                        variant="outline"
                        className="bg-purple-900 text-purple-200 animate-fade-in"
                      >
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      {/* Animations CSS */}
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
    </div>
  );
}
