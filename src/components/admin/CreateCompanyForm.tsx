import React, { useState, useEffect } from "react";
import { Building2, FileText, User, MapPin, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../integrations/supabase/client";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { on } from "events";

interface CreateCompanyFormProps {
  onSuccess?: () => void;
  initialData?: any;
  isEditing?: boolean;
  showHeader?: boolean;
}

export default function CreateCompanyForm({
  onSuccess,
  initialData,
}: CreateCompanyFormProps) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    cnpj: "",
    nome_fantasia: "",
    razao_social: "",
    endereco: "",
    responsavel: "",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        cnpj: initialData.cnpj || "",
        nome_fantasia: initialData.nome_fantasia || "",
        razao_social: initialData.razao_social || "",
        endereco: initialData.endereco || "",
        responsavel: initialData.responsavel || "",
      });
    }
  }, [initialData]);
  const [fetching, setFetching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const { token } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    if (initialData && initialData.id) {
      try {
        const response = await fetch(
          `${API_URL}/api/companies/edit/${initialData.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(form),
          }
        );
        const data = await response.json();

        if (!response.ok) {
          toast({
            title: "Erro",
            description: data.error || response.statusText,
          });
          console.error(
            "Error fetching companies:",
            data.error || response.statusText
          );
          return;
        }

        setForm({
          cnpj: data.cnpj || "",
          nome_fantasia: data.nome_fantasia || "",
          razao_social: data.razao_social || "",
          endereco: data.endereco || "",
          responsavel: data.responsavel || "",
        });
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        setLoading(false);
        toast({
          title: "Sucesso",
          description: "Dados salvos com sucesso!",
        });
        if (onSuccess) onSuccess();
      }
    } else {
      try {
        const response = await fetch(`${API_URL}/api/companies/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });
        const data = await response.json();

        if (!response.ok) {
          toast({
            title: "Erro",
            description: data.error || response.statusText,
          });
          console.error(
            "Error fetching companies:",
            data.error || response.statusText
          );
          return;
        }

        setForm({
          cnpj: data.cnpj || "",
          nome_fantasia: data.nome_fantasia || "",
          razao_social: data.razao_social || "",
          endereco: data.endereco || "",
          responsavel: data.responsavel || "",
        });
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        if (onSuccess) onSuccess();
        setLoading(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
        <Building2 className="h-6 w-6 text-purple-400" /> Dados da Empresa
      </h2>
      <div className="mb-4 items-center gap-2">
        <label className="text-zinc-400 mb-1 flex items-center gap-1">
          <Search className="h-4 w-4 text-purple-400" /> CNPJ
        </label>
        <input
          name="cnpj"
          value={form.cnpj}
          onChange={handleChange}
          className="w-full p-2 rounded bg-[#23243a] border border-zinc-700 text-white"
          required
        />
        {fetching && <span className="ml-2 text-purple-400">Buscando...</span>}
      </div>
      <div className="mb-4 items-center gap-2">
        <label className="text-zinc-400 mb-1 flex items-center gap-1">
          <FileText className="h-4 w-4 text-purple-400" /> Nome Fantasia
        </label>
        <input
          name="nome_fantasia"
          value={form.nome_fantasia}
          onChange={handleChange}
          className="w-full p-2 rounded bg-[#23243a] border border-zinc-700 text-white"
          required
        />
      </div>
      <div className="mb-4 items-center gap-2">
        <label className="text-zinc-400 mb-1 flex items-center gap-1">
          <FileText className="h-4 w-4 text-purple-400" /> Razão Social
        </label>
        <input
          name="razao_social"
          value={form.razao_social}
          onChange={handleChange}
          className="w-full p-2 rounded bg-[#23243a] border border-zinc-700 text-white"
          required
        />
      </div>
      <div className="mb-4 items-center gap-2">
        <label className="text-zinc-400 mb-1 flex items-center gap-1">
          <MapPin className="h-4 w-4 text-purple-400" /> Endereço
        </label>
        <input
          name="endereco"
          value={form.endereco}
          onChange={handleChange}
          className="w-full p-2 rounded bg-[#23243a] border border-zinc-700 text-white"
          required
        />
      </div>
      <div className="mb-4 items-center gap-2">
        <label className="text-zinc-400 mb-1 flex items-center gap-1">
          <User className="h-4 w-4 text-purple-400" /> Nome do Responsável
        </label>
        <input
          name="responsavel"
          value={form.responsavel}
          onChange={handleChange}
          className="w-full p-2 rounded bg-[#23243a] border border-zinc-700 text-white"
          required
        />
      </div>
      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={loading}
          className="flex-1 bg-purple-700 text-white hover:bg-purple-800 animate-pop-in"
        >
          {loading ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
