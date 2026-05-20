import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminLogin } from "../../lib/api.ts";

const schema = z.object({
  email:    z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});
type FormData = z.infer<typeof schema>;

export default function AdminLogin() {
  const navigate = useNavigate();
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true); setError(null);
    try {
      const { token } = await adminLogin(data.email, data.password);
      localStorage.setItem("admin_token", token);
      navigate("/admin/productos");
    } catch {
      setError("Credenciales incorrectas.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="admin-login-page" className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-bg2 border border-white/[0.07] rounded-2xl p-8 shadow-2xl">
        <p className="text-primary font-bold text-lg mb-2">✦ Sky Gráfica</p>
        <h1 className="text-2xl font-bold mb-8">Panel de administración</h1>

        <form id="admin-login-form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <div>
            <label htmlFor="admin-email" className="form-label">Email</label>
            <input id="admin-email" type="email"
              className={`form-input mt-1 ${errors.email ? "input-error" : ""}`}
              {...register("email")} />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="admin-password" className="form-label">Contraseña</label>
            <input id="admin-password" type="password"
              className={`form-input mt-1 ${errors.password ? "input-error" : ""}`}
              {...register("password")} />
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          {error && <div className="alert-error" role="alert">{error}</div>}

          <button id="admin-login-btn" type="submit" className="btn-primary w-full py-3" disabled={loading}>
            {loading ? "Entrando…" : "Ingresar"}
          </button>
        </form>
      </div>
    </main>
  );
}
