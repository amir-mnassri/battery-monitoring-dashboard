import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BatteryFull, Lock, User } from "lucide-react";
import api from "../api/axios";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("username", username);
      params.append("password", password);

      const res = await api.post("/login", params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      localStorage.setItem("token", res.data.access_token);
      navigate("/");
    } catch (err) {
      setError("Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-[#111827] border border-slate-800 rounded-lg p-8 w-full max-w-sm"
      >
        <div className="flex items-center gap-2 mb-6 justify-center">
          <BatteryFull className="text-cyan-400" size={28} />
          <h1 className="text-lg font-bold text-white font-mono">SUPERVISION BATTERIES</h1>
        </div>

        {error && (
          <p className="text-red-400 text-sm font-mono mb-4 text-center">{error}</p>
        )}

        <div className="mb-4">
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">
            Utilisateur
          </label>
          <div className="relative mt-1">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#0a0f1c] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white font-mono focus:outline-none focus:border-cyan-700"
              required
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">
            Mot de passe
          </label>
          <div className="relative mt-1">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0a0f1c] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white font-mono focus:outline-none focus:border-cyan-700"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cyan-600 hover:bg-cyan-500 transition text-white font-mono text-sm py-2 rounded-lg disabled:opacity-50"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </div>
  );
}

export default Login;
