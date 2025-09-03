import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Search,
  MapPin,
  DollarSign,
  Briefcase,
  Users,
  TrendingUp,
  Clock,
  ArrowRight,
  Factory,
} from "lucide-react";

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
  skills_required: string[];
  created_at: string;
  nome_fantasia: string;
}

const Index = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedArea, setSelectedArea] = useState("all-areas");
  const [selectedLevel, setSelectedLevel] = useState("all-levels");

  const API_URL = import.meta.env.VITE_API_URL;

  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [jobs, searchTerm, selectedArea, selectedLevel]);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/jobs/active-jobs`);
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

  const filterJobs = () => {
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job?.nome_fantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.skills_required.some((skill) =>
            skill.toLowerCase().includes(searchTerm.toLowerCase())
          )
      );
    }

    if (selectedArea !== "all-areas") {
      filtered = filtered.filter((job) => job.area === selectedArea);
    }

    if (selectedLevel !== "all-levels") {
      filtered = filtered.filter((job) => job.seniority === selectedLevel);
    }

    setFilteredJobs(filtered);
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

  const uniqueAreas = Array.from(new Set(jobs.map((job) => job.area))).filter(
    Boolean
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden">
      <section className="relative py-16 md:py-24 flex items-center animate-fade-in">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none z-0">
          <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-90"></div>

          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
            <defs>
              <pattern
                id="grid"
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
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="container relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 max-w-xl">
            <span className="text-purple-400 font-medium text-lg mb-2 block animate-fade-in">
              A plataforma para sua carreira
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight animate-slide-in-up">
              Encontre sua próxima oportunidade
            </h1>
            <p className="text-xl text-zinc-300 mb-8 animate-fade-in">
              Descubra vagas que combinam com seu perfil e acelere sua carreira
            </p>
          </div>
          <div className="hidden md:flex flex-1 items-center justify-center animate-pop-in">
            <div className="w-64 h-64 rounded-2xl bg-gradient-to-br from-purple-800 via-indigo-700 to-purple-900 flex items-center justify-center shadow-2xl">
              <Briefcase className="h-16 w-16 text-purple-400" />
            </div>
          </div>
        </div>

        <style>{`
          .bg-gradient-radial {
            background: radial-gradient(circle at 50% 50%, #7c3aed88 0%, #6366f188 60%, transparent 100%);
          }
        `}</style>
      </section>

      <section className="border-b bg-[#181a2a] shadow-sm animate-fade-in">
        <div className="container py-6">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
              <Input
                placeholder="Buscar por título, área ou habilidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#181a2a] border border-zinc-800 text-white focus:ring-2 focus:ring-purple-400 transition-all mt-0"
              />
            </div>
            <Select value={selectedArea} onValueChange={setSelectedArea}>
              <SelectTrigger className="w-full md:w-48 bg-[#181a2a] border border-zinc-800 text-white focus:ring-2 focus:ring-purple-400 transition-all">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent className="bg-[#181a2a] border-zinc-800 text-white">
                <SelectItem value="all-areas">Todas as áreas</SelectItem>
                {uniqueAreas.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-full md:w-48 bg-[#181a2a] border border-zinc-800 text-white focus:ring-2 focus:ring-purple-400 transition-all">
                <SelectValue placeholder="Nível" />
              </SelectTrigger>
              <SelectContent className="bg-[#181a2a] border-zinc-800 text-white">
                <SelectItem value="all-levels">Todos os níveis</SelectItem>
                <SelectItem value="junior">Júnior</SelectItem>
                <SelectItem value="pleno">Pleno</SelectItem>
                <SelectItem value="senior">Sênior</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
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
          ) : filteredJobs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="hover:shadow-2xl transition-all duration-200 cursor-pointer group bg-[#181a2a] border border-zinc-800 animate-pop-in"
                >
                  <Link to={`/jobs/${job.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg group-hover:text-purple-400 transition-colors text-white">
                            {job.title}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1 text-zinc-400">
                            <Briefcase className="h-3 w-3 text-purple-400" />
                            {job.area}
                          </CardDescription>
                          <CardDescription className="flex items-center gap-2 mt-1 text-zinc-400">
                            <Factory className="h-3 w-3 text-purple-400" />
                            {job.nome_fantasia || "Empresa não informada"}
                          </CardDescription>
                        </div>
                        <Badge
                          variant="default"
                          className="bg-purple-900 text-purple-200 animate-fade-in"
                        >
                          {getSeniorityLabel(job.seniority)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-zinc-400">
                        <MapPin className="h-3 w-3 text-purple-400" />
                        <span>
                          {job.city && job.state
                            ? `${job.city}, ${job.state} • ${getWorkModelLabel(
                                job.work_model
                              )}`
                            : getWorkModelLabel(job.work_model)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-3 w-3 text-purple-400" />
                        <span className="font-medium text-white">
                          {formatSalary(job.salary_min, job.salary_max)}
                        </span>
                      </div>
                      {job.skills_required.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {job.skills_required.slice(0, 3).map((skill) => (
                            <Badge
                              key={skill}
                              variant="default"
                              className="text-xs bg-purple-900 text-purple-200 animate-fade-in"
                            >
                              {skill}
                            </Badge>
                          ))}
                          {job.skills_required.length > 3 && (
                            <Badge
                              variant="default"
                              className="text-xs bg-purple-900 text-purple-200 animate-fade-in"
                            >
                              +{job.skills_required.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1 text-xs text-zinc-400">
                          <Clock className="h-3 w-3 text-purple-400" />
                          {new Date(job.created_at).toLocaleDateString("pt-BR")}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="group-hover:bg-purple-900/20 text-purple-400 hover:text-purple-100"
                        >
                          Ver detalhes
                          <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-white">
                Nenhuma vaga encontrada
              </h3>
              <p className="text-zinc-400">
                Tente ajustar os filtros ou remover alguns critérios de busca
              </p>
            </div>
          )}

          {filteredJobs.length >= 20 && (
            <div className="text-center mt-12">
              <Button
                variant="outline"
                size="lg"
                className="border-purple-400 text-purple-100 hover:bg-purple-900/20"
                onClick={() => navigate("/jobs")}
              >
                Ver todas as vagas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      <style>{`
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
};

export default Index;
