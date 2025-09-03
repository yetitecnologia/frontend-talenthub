import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
const API_URL = import.meta.env.VITE_API_URL;
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Briefcase,
  Clock,
  MapPin,
  DollarSign,
  FileText,
  User,
  Phone,
  Mail,
  Calendar,
  ExternalLink,
  Brain,
  Edit,
  Newspaper,
  Lock,
} from "lucide-react";
import { DiscTestForm } from "@/components/candidate/DiscTestForm";

interface DiscResult {
  counts: Record<string, number>;
  predominant: string;
}
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function CandidateDashboard() {
  // Estado para edição do perfil
  const [editProfile, setEditProfile] = useState({
    phone: "",
    city: "",
    state: "",
    years_experience: "",
    salary_expectation: "",
  });
  // Preenche o formulário de edição quando o perfil é carregado
  const [loading, setLoading] = useState(true);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [applications, setApplications] = useState(null);
  const [savingDisc, setSavingDisc] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showQualModal, setShowQualModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [newLanguage, setNewLanguage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (candidateProfile) {
      setEditProfile({
        phone: candidateProfile.phone || "",
        city: candidateProfile.city || "",
        state: candidateProfile.state || "",
        years_experience: candidateProfile.years_experience?.toString() || "",
        salary_expectation:
          candidateProfile.salary_expectation?.toString() || "",
      });
    }
  }, [candidateProfile]);
  const [certifications, setCertifications] = useState<string[]>([]);
  const [newCert, setNewCert] = useState("");
  const [savingQualifications, setSavingQualifications] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploadingResume(true);
    setResumeError("");
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      const response = await fetch(
        `${API_URL}/api/candidates/resume/${candidateProfile.id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      if (!response.ok) {
        const errorText = await response.text();
        setResumeError("Erro ao enviar currículo: " + errorText);
      } else {
        toast.success("Currículo enviado com sucesso!");
        fetchCandidateProfile();
        setShowResumeModal(false);
        setResumeFile(null);
      }
    } catch (err) {
      setResumeError("Erro ao enviar currículo");
      console.error(err);
    }
    setUploadingResume(false);
  };
  const [showDiscTest, setShowDiscTest] = useState(false);

  const { user, token } = useAuth();

  const fetchCandidateProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/candidates/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch candidate profile");
      const data = await response.json();
      setCandidateProfile(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/applications/candidate/${candidateProfile.id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!response.ok) throw new Error("Failed to fetch applications");
      const data = await response.json();
      setApplications(data);
      console.log("Applications: ", data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveQualifications = async () => {
    setSavingQualifications(true);
    try {
      const response = await fetch(
        `${API_URL}/api/candidates/qualifications/${candidateProfile.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ skills, certifications, languages }),
        }
      );
      if (!response.ok) throw new Error("Failed to save qualifications");
      toast.success("Qualificações salvas com sucesso");
      fetchCandidateProfile();
      setShowQualModal(false);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar qualificações");
    } finally {
      setSavingQualifications(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }
    try {
      const response = await fetch(`${API_URL}/api/candidates/change-password/${user.userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: newPassword }),
      });
      if (!response.ok) throw new Error("Failed to change password");
      toast.success("Senha alterada com sucesso");
      setShowChangePasswordModal(false);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao alterar senha");
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "novo":
        return "Candidatura enviada";
      case "interview":
        return "Em entrevista";
      case "hired":
        return "Contratado";
      case "rejected":
        return "Rejeitado";
      default:
        return "Desconhecido";
    }
  };

  useEffect(() => {
    if (token) {
      setLoading(true);
      fetchCandidateProfile().finally(() => setLoading(false));
    }
  }, [token]);

  useEffect(() => {
    if (token && candidateProfile) {
      fetchApplications();
    }
  }, [token, candidateProfile]);

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return "A combinar";
    if (min && max)
      return `R$ ${min.toLocaleString()} - R$ ${max.toLocaleString()}`;
    if (min) return `A partir de R$ ${min.toLocaleString()}`;
    return `Até R$ ${max?.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white flex items-center justify-center">
        <div className="container py-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card
                key={i}
                className="animate-pulse bg-[#181a2a] border border-zinc-800"
              >
                <CardHeader>
                  <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
                  <div className="h-3 bg-zinc-800 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-zinc-800 rounded"></div>
                    <div className="h-3 bg-zinc-800 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden pt-20">
      {/* Glow radial */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[600px] h-[600px] pointer-events-none z-0">
        <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-70"></div>
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <pattern
              id="grid-dashboard"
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
          <rect width="100%" height="100%" fill="url(#grid-dashboard)" />
        </svg>
      </div>
      <div className="container py-8 relative z-10">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold mb-2 text-white animate-slide-in-up">
            Meu Dashboard
          </h1>
          <p className="text-zinc-300 animate-fade-in">
            Acompanhe suas candidaturas e gerencie seu perfil
          </p>
        </div>

        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList className="bg-[#181a2a] border border-zinc-800">
            <TabsTrigger
              value="applications"
              className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
            >
              Minhas Candidaturas
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="text-white data-[state=active]:bg-purple-900 data-[state=active]:text-purple-400"
            >
              Meu Perfil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-zinc-300">
                    Total de Candidaturas
                  </CardTitle>
                  <Briefcase className="h-4 w-4 text-purple-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {Array.isArray(applications) ? applications.length : 0}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-zinc-300">
                    Em Processo
                  </CardTitle>
                  <Clock className="h-4 w-4 text-purple-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {Array.isArray(applications)
                      ? applications.filter((app) =>
                          ["novo", "triagem", "entrevista", "oferta"].includes(
                            app.status
                          )
                        ).length
                      : 0}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-zinc-300">
                    Aprovadas
                  </CardTitle>
                  <Badge
                    variant="default"
                    className="h-4 w-4 text-purple-400 bg-purple-900"
                  />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {Array.isArray(applications)
                      ? applications.filter(
                          (app) => app.status === "contratado"
                        ).length
                      : 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-white animate-slide-in-up">
                Candidaturas Recentes
              </h2>
              {!Array.isArray(applications) || applications.length === 0 ? (
                <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                  <CardContent className="text-center py-12">
                    <Briefcase className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2 text-white">
                      Nenhuma candidatura ainda
                    </h3>
                    <p className="text-zinc-400 mb-4">
                      Que tal explorar algumas vagas disponíveis?
                    </p>
                    <Button
                      className="bg-purple-700 text-white hover:bg-purple-800"
                      onClick={() => navigate("/jobs")}
                    >
                      Explorar Vagas
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {Array.isArray(applications) &&
                    applications.map((application) =>
                      application ? (
                        <Card
                          key={application.application_id}
                          className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in"
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg text-white animate-fade-in">
                                  {application.job_title}
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2 mt-1 text-zinc-400 animate-fade-in">
                                  <Briefcase className="h-3 w-3 text-purple-400" />
                                  {application.job_area}
                                </CardDescription>
                              </div>
                              <Badge
                                variant="default"
                                className="bg-purple-900 text-purple-200 animate-fade-in"
                              >
                                {getStatusLabel(application.status)}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="grid gap-2 md:grid-cols-2">
                              <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                                <MapPin className="h-3 w-3 text-purple-400" />
                                <span>
                                  {application.job_city && application.job_state
                                    ? `${application.job_city}, ${application.job_state}`
                                    : application.job_work_model}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                                <DollarSign className="h-3 w-3 text-purple-400" />
                                <span>
                                  {formatSalary(
                                    application.salary_min,
                                    application.salary_max
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                                <Calendar className="h-3 w-3 text-purple-400" />
                                <span>
                                  Candidatura em{" "}
                                  {new Date(
                                    application.application_created_at
                                  ).toLocaleDateString("pt-BR")}
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                className="bg-purple-700 text-white hover:bg-purple-800"
                                onClick={() =>
                                  navigate(`/jobs/${application.job_id}`)
                                }
                              >
                                Ver detalhes
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ) : null
                    )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <User className="h-5 w-5 text-purple-400" />
                    Informações Pessoais
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const response = await fetch(
                          `${API_URL}/api/candidates/profile/${candidateProfile.id}`,
                          {
                            method: "PUT",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                              phone: editProfile.phone,
                              city: editProfile.city,
                              state: editProfile.state,
                              years_experience: Number(
                                editProfile.years_experience
                              ),
                              salary_expectation: Number(
                                editProfile.salary_expectation
                              ),
                            }),
                          }
                        );
                        if (!response.ok)
                          throw new Error("Erro ao salvar perfil");
                        const updated = await response.json();
                        setCandidateProfile(updated);
                        toast.success("Perfil atualizado com sucesso!");
                      } catch (err) {
                        toast.error("Erro ao salvar perfil");
                      }
                    }}
                  >
                    <div className="flex items-center gap-2 text-zinc-400 animate-fade-in mb-2 justify-between">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-purple-400" />
                        <span>{user?.email}</span>
                      </div>
                      <Button
                        onClick={() => setShowChangePasswordModal(true)}
                        className="bg-purple-700 text-purple-100 hover:bg-purple-800"
                        type="button"
                      >
                        <Lock className="h-4 w-4 mr-1" />
                        Alterar Senha
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <label
                          className="block text-sm text-zinc-300 mb-1 pl-1"
                          htmlFor="phone"
                        >
                          Telefone
                        </label>
                        <Phone className="absolute left-2 top-9 h-4 w-4 text-purple-400" />
                        <input
                          id="phone"
                          name="phone"
                          value={editProfile.phone}
                          onChange={(e) =>
                            setEditProfile((p) => ({
                              ...p,
                              phone: e.target.value,
                            }))
                          }
                          className="bg-zinc-900 text-white rounded px-8 py-2 border border-zinc-700 w-full focus:border-purple-500"
                        />
                      </div>
                      <div className="relative">
                        <label
                          className="block text-sm text-zinc-300 mb-1 pl-1"
                          htmlFor="city"
                        >
                          Cidade
                        </label>
                        <MapPin className="absolute left-2 top-9 h-4 w-4 text-purple-400" />
                        <input
                          id="city"
                          name="city"
                          value={editProfile.city}
                          onChange={(e) =>
                            setEditProfile((p) => ({
                              ...p,
                              city: e.target.value,
                            }))
                          }
                          placeholder="Cidade"
                          className="bg-zinc-900 text-white rounded px-8 py-2 border border-zinc-700 w-full focus:border-purple-500"
                        />
                      </div>
                      <div className="relative">
                        <label
                          className="block text-sm text-zinc-300 mb-1 pl-1"
                          htmlFor="state"
                        >
                          Estado
                        </label>
                        <MapPin className="absolute left-2 top-9 h-4 w-4 text-purple-400" />
                        <input
                          id="state"
                          name="state"
                          value={editProfile.state}
                          onChange={(e) =>
                            setEditProfile((p) => ({
                              ...p,
                              state: e.target.value,
                            }))
                          }
                          placeholder="Estado"
                          className="bg-zinc-900 text-white rounded px-8 py-2 border border-zinc-700 w-full focus:border-purple-500"
                        />
                      </div>
                      <div className="relative">
                        <label
                          className="block text-sm text-zinc-300 mb-1 pl-1"
                          htmlFor="years_experience"
                        >
                          Anos de experiência
                        </label>
                        <Briefcase className="absolute left-2 top-9 h-4 w-4 text-purple-400" />
                        <input
                          id="years_experience"
                          name="years_experience"
                          type="number"
                          value={editProfile.years_experience}
                          onChange={(e) =>
                            setEditProfile((p) => ({
                              ...p,
                              years_experience: e.target.value,
                            }))
                          }
                          placeholder="Ex: 3"
                          className="bg-zinc-900 text-white rounded px-8 py-2 border border-zinc-700 w-full focus:border-purple-500"
                        />
                      </div>
                    </div>
                    <div className="relative">
                      <label
                        className="block text-sm text-zinc-300 mb-1 pl-1"
                        htmlFor="salary_expectation"
                      >
                        Pretensão salarial
                      </label>
                      <DollarSign className="absolute left-2 top-9 h-4 w-4 text-purple-400" />
                      <input
                        id="salary_expectation"
                        name="salary_expectation"
                        type="number"
                        value={editProfile.salary_expectation}
                        onChange={(e) =>
                          setEditProfile((p) => ({
                            ...p,
                            salary_expectation: e.target.value,
                          }))
                        }
                        placeholder="Ex: 5000"
                        className="bg-zinc-900 text-white rounded px-8 py-2 border border-zinc-700 w-full focus:border-purple-500"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="mt-2 bg-purple-700 hover:bg-purple-800 text-white"
                    >
                      Salvar perfil
                    </Button>
                  </form>
                </CardContent>
              </Card>
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <FileText className="h-5 w-5 text-purple-400" />
                    Qualificações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    className="bg-purple-700 text-white hover:bg-purple-800 mb-4"
                    onClick={() => {
                      setSkills(candidateProfile?.skills_extracted || []);
                      setLanguages(candidateProfile?.languages || []);
                      setCertifications(candidateProfile?.certifications || []);
                      setShowQualModal(true);
                    }}
                  >
                    Adicionar Qualificações
                  </Button>
                  {/* Exibe apenas dados do banco, mas sempre mostra botões de ação */}
                  {!candidateProfile ||
                  (!candidateProfile.skills_extracted?.length &&
                    !candidateProfile.languages?.length &&
                    !candidateProfile.certifications?.length) ? (
                    <div className="text-zinc-400 text-center py-8">
                      Você ainda não tem qualificações.
                    </div>
                  ) : (
                    <>
                      {candidateProfile?.skills_extracted?.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Habilidades
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {candidateProfile.skills_extracted.map((skill) => (
                              <Badge
                                key={skill}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in"
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {candidateProfile?.languages?.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Idiomas
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {candidateProfile.languages.map((language) => (
                              <Badge
                                key={language}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in"
                              >
                                {language}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {candidateProfile?.certifications?.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Certificações
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {candidateProfile.certifications.map((cert) => (
                              <Badge
                                key={cert}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in"
                              >
                                {cert}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  <Dialog
                    open={showChangePasswordModal}
                    onOpenChange={setShowChangePasswordModal}
                  >
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                      <DialogHeader>
                        <DialogTitle>Alterar Senha</DialogTitle>
                      </DialogHeader>
                      <DialogDescription>
                        Preencha sua nova senha.
                      </DialogDescription>
                      <form action="" method="post">
                        <div className="flex items-center justify-evenly gap-2">
                          <Input
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            type="password"
                            placeholder="Nova Senha"
                          />
                          <Input
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            type="password"
                            placeholder="Confirmar Nova Senha"
                          />
                        </div>
                      </form>
                      <DialogFooter>
                        <Button
                          className="bg-purple-900 hover:bg-purple-800"
                          onClick={() => setShowChangePasswordModal(false)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          className="bg-purple-700 hover:bg-purple-800"
                          type="submit"
                          onClick={handleChangePassword}
                        >
                          Salvar
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  {/* Modal para adicionar qualificações */}
                  <AlertDialog
                    open={showQualModal}
                    onOpenChange={setShowQualModal}
                  >
                    <AlertDialogContent className="bg-[#181a2a] border border-purple-700 text-white max-w-lg">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-purple-400 text-xl">
                          Adicionar Qualificações
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-zinc-300 mb-2">
                          Preencha suas habilidades, idiomas e certificações.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="mb-4">
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Habilidades
                          </h4>
                          <form
                            className="flex gap-2 mb-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (newSkill.trim()) {
                                setSkills([...skills, newSkill.trim()]);
                                setNewSkill("");
                              }
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Adicionar habilidade"
                              className="bg-zinc-900 text-white rounded px-3 py-1 border border-zinc-700 w-full"
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                            />
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              type="submit"
                            >
                              Adicionar
                            </Button>
                          </form>
                          <div className="flex flex-wrap gap-1">
                            {skills.map((skill, idx) => (
                              <Badge
                                key={skill + idx}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in cursor-pointer"
                                onClick={() =>
                                  setSkills(skills.filter((_, i) => i !== idx))
                                }
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Idiomas
                          </h4>
                          <form
                            className="flex gap-2 mb-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (newLanguage.trim()) {
                                setLanguages([
                                  ...languages,
                                  newLanguage.trim(),
                                ]);
                                setNewLanguage("");
                              }
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Adicionar idioma"
                              className="bg-zinc-900 text-white rounded px-3 py-1 border border-zinc-700 w-full"
                              value={newLanguage}
                              onChange={(e) => setNewLanguage(e.target.value)}
                            />
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              type="submit"
                            >
                              Adicionar
                            </Button>
                          </form>
                          <div className="flex flex-wrap gap-1">
                            {languages.map((language, idx) => (
                              <Badge
                                key={language + idx}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in cursor-pointer"
                                onClick={() =>
                                  setLanguages(
                                    languages.filter((_, i) => i !== idx)
                                  )
                                }
                              >
                                {language}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2 text-zinc-300">
                            Certificações
                          </h4>
                          <form
                            className="flex gap-2 mb-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (newCert.trim()) {
                                setCertifications([
                                  ...certifications,
                                  newCert.trim(),
                                ]);
                                setNewCert("");
                              }
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Adicionar certificação"
                              className="bg-zinc-900 text-white rounded px-3 py-1 border border-zinc-700 w-full"
                              value={newCert}
                              onChange={(e) => setNewCert(e.target.value)}
                            />
                            <Button
                              size="sm"
                              className="bg-purple-700 text-white hover:bg-purple-800"
                              type="submit"
                            >
                              Adicionar
                            </Button>
                          </form>
                          <div className="flex flex-wrap gap-1">
                            {certifications.map((cert, idx) => (
                              <Badge
                                key={cert + idx}
                                variant="default"
                                className="text-xs bg-purple-900 text-purple-200 animate-fade-in cursor-pointer"
                                onClick={() =>
                                  setCertifications(
                                    certifications.filter((_, i) => i !== idx)
                                  )
                                }
                              >
                                {cert}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <AlertDialogFooter>
                        <Button
                          className="bg-purple-900/50 text-white/50 hover:bg-purple-900/70 hover:text-white"
                          onClick={() => setShowQualModal(false)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          className="bg-purple-700 text-white hover:bg-purple-800"
                          disabled={savingQualifications}
                          onClick={async () => {
                            await handleSaveQualifications();
                            setShowQualModal(false);
                          }}
                        >
                          {savingQualifications
                            ? "Salvando..."
                            : "Salvar Qualificações"}
                        </Button>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <div>
                    <CardTitle className="flex items-center gap-2 text-white animate-fade-in mb-4">
                      <Newspaper className="h-5 w-5 text-purple-400" />
                      Currículo
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-purple-700 text-white hover:bg-purple-800 w-full"
                        onClick={() => setShowResumeModal(true)}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Alterar Currículo
                      </Button>
                      {/* <Button
                        size="sm"
                        className="bg-purple-700 text-white hover:bg-purple-800"
                        onClick={() =>
                          candidateProfile?.resume_url &&
                          handleDownloadResume(candidateProfile.resume_url)
                        }
                        disabled={!candidateProfile?.resume_url}
                      >
                        <FileText className="h-3 w-3 mr-1" />
                        Baixar Currículo
                      </Button> */}
                    </div>
                    <AlertDialog
                      open={showResumeModal}
                      onOpenChange={setShowResumeModal}
                    >
                      <AlertDialogContent className="bg-[#181a2a] border border-purple-700 text-white max-w-lg">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-purple-400 text-xl">
                            Alterar Currículo
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-zinc-300 mb-2">
                            Selecione um arquivo PDF para enviar como seu novo
                            currículo.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="mb-4">
                          <input
                            type="file"
                            accept="application/pdf"
                            className="bg-zinc-900 text-white rounded px-3 py-2 border border-zinc-700 w-full"
                            onChange={(e) =>
                              setResumeFile(e.target.files?.[0] || null)
                            }
                            disabled={uploadingResume}
                          />
                          {resumeError && (
                            <div className="text-red-400 text-sm mt-2">
                              {resumeError}
                            </div>
                          )}
                        </div>
                        <AlertDialogFooter>
                          <Button
                            className="bg-purple-900/50 text-white/50 hover:bg-purple-900/70 hover:text-white"
                            onClick={() => setShowResumeModal(false)}
                            disabled={uploadingResume}
                          >
                            Cancelar
                          </Button>
                          <Button
                            className="bg-purple-700 text-white hover:bg-purple-800"
                            disabled={!resumeFile || uploadingResume}
                            onClick={handleResumeUpload}
                          >
                            {uploadingResume
                              ? "Enviando..."
                              : "Salvar Currículo"}
                          </Button>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-[#181a2a] border border-zinc-800 text-white animate-pop-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white animate-fade-in">
                    <Brain className="h-5 w-5 text-purple-400" />
                    Teste DISC
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-zinc-300 mb-4">
                    Descubra seu perfil comportamental e destaque-se nas vagas!
                  </p>
                  <div className="mb-3">
                    {candidateProfile && candidateProfile.disc_result && (
                      <div className="flex flex-col gap-4 p-4">
                        <div className="flex flex-col items-center gap-2">
                          <>
                            <div className="flex items-center justify-center mb-2">
                              {/* Ícone do perfil */}
                              {candidateProfile.disc_result.predominant.includes(
                                "Estabilidade"
                              ) && (
                                <span className="bg-green-500 rounded-full p-3">
                                  <svg width="32" height="32" fill="none">
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="16"
                                      fill="#22c55e"
                                    />
                                    <path
                                      d="M16 9a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zm0 12a1 1 0 0 1-1-1v-4a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1z"
                                      fill="#fff"
                                    />
                                  </svg>
                                </span>
                              )}
                              {candidateProfile.disc_result.predominant.includes(
                                "Dominância"
                              ) && (
                                <span className="bg-red-500 rounded-full p-3">
                                  <svg width="32" height="32" fill="none">
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="16"
                                      fill="#ef4444"
                                    />
                                    <path
                                      d="M16 9v14"
                                      stroke="#fff"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </span>
                              )}
                              {candidateProfile.disc_result.predominant.includes(
                                "Influência"
                              ) && (
                                <span className="bg-yellow-400 rounded-full p-3">
                                  <svg width="32" height="32" fill="none">
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="16"
                                      fill="#facc15"
                                    />
                                    <path
                                      d="M16 9a7 7 0 1 1 0 14a7 7 0 0 1 0-14z"
                                      fill="#fff"
                                    />
                                  </svg>
                                </span>
                              )}
                              {candidateProfile.disc_result.predominant.includes(
                                "Conformidade"
                              ) && (
                                <span className="bg-blue-500 rounded-full p-3">
                                  <svg width="32" height="32" fill="none">
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="16"
                                      fill="#3b82f6"
                                    />
                                    <path
                                      d="M10 16h12"
                                      stroke="#fff"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </span>
                              )}
                            </div>
                            <div className="text-2xl font-bold text-purple-400 mb-1 text-center">
                              Perfil Predominante:{" "}
                              {candidateProfile.disc_result.predominant}
                            </div>
                            {/* Descrição do perfil */}
                            {candidateProfile.disc_result.predominant.includes(
                              "Estabilidade"
                            ) && (
                              <div className="text-center text-zinc-200 mb-2">
                                Pessoas com alta Estabilidade são pacientes,
                                calmas, cooperativas e leais.
                              </div>
                            )}
                            {candidateProfile.disc_result.predominant.includes(
                              "Dominância"
                            ) && (
                              <div className="text-center text-zinc-200 mb-2">
                                Pessoas com alta Dominância são diretas,
                                objetivas, competitivas e orientadas a
                                resultados.
                              </div>
                            )}
                            {candidateProfile.disc_result.predominant.includes(
                              "Influência"
                            ) && (
                              <div className="text-center text-zinc-200 mb-2">
                                Pessoas com alta Influência são comunicativas,
                                otimistas, persuasivas e sociáveis.
                              </div>
                            )}
                            {candidateProfile.disc_result.predominant.includes(
                              "Conformidade"
                            ) && (
                              <div className="text-center text-zinc-200 mb-2">
                                Pessoas com alta Conformidade são organizadas,
                                analíticas, detalhistas e cautelosas.
                              </div>
                            )}
                          </>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <AlertDialog
                      open={
                        showDiscTest &&
                        candidateProfile &&
                        !candidateProfile.disc_result
                      }
                      onOpenChange={setShowDiscTest}
                    >
                      {candidateProfile && !candidateProfile.disc_result && (
                        <AlertDialogTrigger asChild>
                          <Button className="bg-purple-700 hover:bg-purple-800 text-white font-semibold px-6 py-2 rounded shadow">
                            Realizar teste DISC
                          </Button>
                        </AlertDialogTrigger>
                      )}
                      <AlertDialogContent className="bg-[#181a2a] border border-purple-700 text-white max-w-5xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2 text-purple-400 text-2xl">
                            <span role="img" aria-label="DISC">
                              🧠
                            </span>{" "}
                            Teste DISC
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-zinc-300">
                            Responda as perguntas para descobrir seu perfil
                            comportamental.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-2">
                          <DiscTestForm
                            onCancel={() => setShowDiscTest(false)}
                            onSubmit={async (result: DiscResult) => {
                              setSavingDisc(true);
                              try {
                                const response = await fetch(
                                  `${API_URL}/api/candidates/disc/${candidateProfile.id}`,
                                  {
                                    method: "PUT",
                                    headers: {
                                      "Content-Type": "application/json",
                                      Authorization: `Bearer ${token}`,
                                    },
                                    body: JSON.stringify({
                                      disc_result: result,
                                    }),
                                  }
                                );
                                if (!response.ok) {
                                  console.error(
                                    "Erro ao salvar DISC:",
                                    await response.text()
                                  );
                                } else {
                                  setCandidateProfile({
                                    ...candidateProfile,
                                    disc_result: result,
                                  });
                                  setShowDiscTest(false);
                                }
                              } catch (err) {
                                console.error("Erro ao salvar DISC:", err);
                              }
                              setSavingDisc(false);
                            }}
                            loading={savingDisc}
                          />
                        </div>
                        <AlertDialogFooter>
                          <Button
                            className="bg-purple-700 text-white hover:bg-purple-800"
                            onClick={() => setShowDiscTest(false)}
                          >
                            Cancelar
                          </Button>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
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
