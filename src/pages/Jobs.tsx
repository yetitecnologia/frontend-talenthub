import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Search,
  Filter,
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
  description_md?: string;
  skills_required: string[];
  skills_nice: string[];
  languages: string[];
  certifications: string[];
  is_active: boolean;
  created_at: string;
  empresa_id: string;
  nome_fantasia?: string;
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [areaFilter, setAreaFilter] = useState<string>("all-areas");
  const [seniorityFilter, setSeniorityFilter] = useState<string>("all-levels");
  const [workModelFilter, setWorkModelFilter] = useState<string>("all-models");

  const API_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    fetchJobs();
  }, []);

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

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companies?.nome_fantasia
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      job.skills_required.some((skill) =>
        skill.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesArea = areaFilter === "all-areas" || job.area === areaFilter;
    const matchesSeniority =
      seniorityFilter === "all-levels" || job.seniority === seniorityFilter;
    const matchesWorkModel =
      workModelFilter === "all-models" || job.work_model === workModelFilter;

    return matchesSearch && matchesArea && matchesSeniority && matchesWorkModel;
  });

  const areas = [...new Set(jobs.map((job) => job.area).filter(Boolean))];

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
    <div className="min-h-screen bg-gradient-to-br from-[#0f1020] via-[#181a2a] to-[#1a1c2e] text-white relative overflow-hidden">
      {/* Hero Section - Dark, Gradient, Grid, Glow */}
      <section className="relative py-16 md:py-24 flex items-center animate-fade-in">
        {/* Glow radial */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none z-0">
          <div className="absolute inset-0 rounded-full bg-gradient-radial from-purple-600/40 via-indigo-500/30 to-transparent blur-3xl opacity-70"></div>
          {/* Grid effect */}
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
              Encontre vagas <br />
              que combinam com você
            </h1>
            <p className="text-xl text-zinc-300 mb-8 animate-fade-in">
              Descubra oportunidades e acelere seu crescimento profissional com
              tecnologia e segurança.
            </p>
          </div>
          <div className="hidden md:flex flex-1 items-center justify-center animate-pop-in">
            <div className="w-64 h-64 rounded-2xl bg-gradient-to-br from-purple-800 via-indigo-700 to-purple-900 flex items-center justify-center shadow-2xl">
              <svg width="64" height="64" fill="none" viewBox="0 0 24 24">
                <rect width="24" height="24" rx="6" fill="#181a2a" />
                <path
                  d="M12 7v5l3 3"
                  stroke="#7c3aed"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
        {/* Animations CSS for hero */}
        <style>{`
          .bg-gradient-radial {
            background: radial-gradient(circle at 50% 50%, #7c3aed88 0%, #6366f188 60%, transparent 100%);
          }
        `}</style>
      </section>

      {/* Filters */}
      <section className="bg-[#181a2a] shadow-sm animate-fade-in">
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
            <Select value={areaFilter} onValueChange={setAreaFilter}>
              <SelectTrigger className="w-full md:w-48 bg-[#181a2a] border border-zinc-800 text-white focus:ring-2 focus:ring-purple-400 transition-all">
                <SelectValue placeholder="Área" />
              </SelectTrigger>
              <SelectContent className="bg-[#181a2a] border-zinc-800 text-white">
                <SelectItem value="all-areas">Todas as áreas</SelectItem>
                {areas.map((area) => (
                  <SelectItem key={area} value={area}>
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={seniorityFilter} onValueChange={setSeniorityFilter}>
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
            <Select value={workModelFilter} onValueChange={setWorkModelFilter}>
              <SelectTrigger className="w-full md:w-48 bg-[#181a2a] border border-zinc-800 text-white focus:ring-2 focus:ring-purple-400 transition-all">
                <SelectValue placeholder="Modelo" />
              </SelectTrigger>
              <SelectContent className="bg-[#181a2a] border-zinc-800 text-white">
                <SelectItem value="all-models">Todos os modelos</SelectItem>
                <SelectItem value="remoto">Remoto</SelectItem>
                <SelectItem value="presencial">Presencial</SelectItem>
                <SelectItem value="hibrido">Híbrido</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Jobs Grid */}
      <section className="py-8 animate-fade-in">
        <div className="container">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-zinc-100 animate-slide-in-up">
              {filteredJobs.length} vagas encontradas
            </h2>
          </div>
          {filteredJobs.length === 0 ? (
            <div className="text-center py-12 animate-fade-in">
              <Briefcase className="h-12 w-12 text-zinc-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2 text-zinc-300">
                Nenhuma vaga encontrada
              </h3>
              <p className="text-zinc-400">
                Tente ajustar os filtros ou buscar por outros termos
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="hover:shadow-2xl transition-all cursor-pointer bg-[#181a2a] border border-zinc-800 animate-pop-in"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1 text-zinc-100 animate-fade-in">
                          {job.title}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 text-zinc-400 animate-fade-in">
                          <Factory className="h-3 w-3 text-purple-400" />
                          {job.nome_fantasia || "Empresa não informada"}
                        </CardDescription>
                        <CardDescription className="flex items-center gap-1 text-zinc-400 animate-fade-in">
                          <Briefcase className="h-3 w-3 text-purple-400" />
                          {job.area}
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
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                        <MapPin className="h-3 w-3 text-purple-400" />
                        <span>
                          {job.city && job.state
                            ? `${job.city}, ${job.state}`
                            : getWorkModelLabel(job.work_model)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                        <DollarSign className="h-3 w-3 text-purple-400" />
                        <span>
                          {formatSalary(job.salary_min, job.salary_max)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-zinc-400 animate-fade-in">
                        <Clock className="h-3 w-3 text-purple-400" />
                        <span>
                          Publicado{" "}
                          {new Date(job.created_at).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>
                    {job.skills_required.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2 text-zinc-200 animate-fade-in">
                          Principais habilidades:
                        </p>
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
                      </div>
                    )}
                    <Button
                      asChild
                      className="w-full bg-purple-700 text-white hover:bg-purple-800 transition-all animate-fade-in"
                    >
                      <Link to={`/jobs/${job.id}`}>Ver detalhes</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
      {/* Animations CSS */}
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
}
