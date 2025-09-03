import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, Settings, User, Briefcase, Shield } from "lucide-react";

export function Header() {
  const { user, signout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signout();
    navigate("/");
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4" />;
      case "recruiter":
        return <Briefcase className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-[#181a2a]/60 bg-gradient-to-br from-[#181a2a]/70 via-purple-900/40 to-[#181a2a]/60 backdrop-blur-xl shadow-xl animate-fade-in">
      {/* Gradiente e grid de fundo */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <div className="absolute inset-0 bg-gradient-radial from-purple-800/40 via-indigo-700/30 to-transparent blur-2xl opacity-60"></div>
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <pattern
              id="grid-header"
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
          <rect width="100%" height="100%" fill="url(#grid-header)" />
        </svg>
      </div>
      <div className="container flex h-16 items-center justify-between relative z-10">
        <div className="flex items-center space-x-4">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="h-8 w-8 bg-gradient-to-r from-purple-800 via-indigo-700 to-purple-900 rounded-md flex items-center justify-center shadow-md animate-pop-in">
              <Briefcase className="h-5 w-5 text-purple-200 group-hover:text-purple-400 transition-colors" />
            </div>
            <span className="text-2xl font-extrabold text-white group-hover:text-purple-400 transition-colors animate-fade-in">
              TalentHub
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 ml-8">
            <Link
              to="/jobs"
              className="text-sm font-semibold px-3 py-1 rounded transition-all hover:text-purple-400 hover:bg-purple-900/20 focus:outline-none focus:ring-2 focus:ring-purple-400 text-white animate-fade-in"
            >
              Vagas
            </Link>
            {user?.role === "candidate" && (
              <Link
                to="/candidate"
                className={`text-sm font-semibold px-3 py-1 rounded transition-all hover:text-purple-400 hover:bg-purple-900/20 focus:outline-none focus:ring-2 focus:ring-purple-400 animate-fade-in text-white`}
              >
                Dashboard
              </Link>
            )}

            {(user?.role === "recruiter" || user?.role === "admin") && (
              <Link
                to="/admin"
                className={`text-sm font-semibold px-3 py-1 rounded transition-all hover:text-purple-400 hover:bg-purple-900/20 focus:outline-none focus:ring-2 focus:ring-purple-400 ${
                  user?.role === "admin"
                    ? "text-purple-400 bg-purple-900/20"
                    : "text-white"
                } animate-fade-in`}
              >
                Painel Admin
              </Link>
            )}
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full border border-purple-700 shadow-md animate-pop-in"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gradient-to-br from-purple-800 via-indigo-700 to-purple-900 text-purple-200 font-bold">
                      {getUserInitials(user?.name || user.email || "U")}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 bg-[#181a2a] border border-zinc-800 text-white animate-pop-in"
                align="end"
                forceMount
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold leading-none text-white">
                      {user?.name || "Usuário"}
                    </p>
                    <p className="text-xs leading-none text-zinc-400">
                      {user.email}
                    </p>
                    {user?.role && (
                      <div className="flex items-center space-x-1 text-xs text-zinc-400">
                        {getRoleIcon(user.role)}
                        <span className="capitalize">
                          {user.role == "admin" ? "Administrador" : user.role}
                        </span>
                      </div>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="hover:bg-purple-900/20 text-white"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                className="text-purple-400 hover:bg-purple-900/20 animate-pop-in"
                onClick={() => navigate("/auth")}
              >
                Entrar
              </Button>
              <Button
                className="bg-purple-700 text-white hover:bg-purple-800 animate-pop-in"
                onClick={() => navigate("/auth?mode=signup")}
              >
                Cadastrar
              </Button>
            </div>
          )}
        </div>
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
    </header>
  );
}
