import { useState } from "react";

function Login({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
function entrar(e) {
  e.preventDefault();

  if (usuario === "atendente" && senha === "1234") {
    onLogin({
      usuario: "Atendente 01",
      perfil: "atendente",
    });
    return;
  }

  if (usuario === "gestor" && senha === "1234") {
    onLogin({
      usuario: "Gestor",
      perfil: "gestor",
    });
    return;
  }

  setErro("Usuário ou senha incorretos.");
}

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#eef2f7",
      fontFamily: "Arial"
    }}>
      <form
        onSubmit={entrar}
        style={{
          background: "#fff",
          padding: "35px",
          borderRadius: "12px",
          width: "320px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
        }}
      >
        <h1 style={{ color: "#123b65", textAlign: "center" }}>
          NassauTickets
        </h1>

        <p style={{ textAlign: "center", color: "#666" }}>
          Acesso ao sistema
        </p>

        <label>Usuário</label>
        <input
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          placeholder="Digite seu usuário"
          style={{
            width: "100%",
            padding: "12px",
            margin: "8px 0 18px",
            boxSizing: "border-box"
          }}
        />

        <label>Senha</label>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Digite sua senha"
          style={{
            width: "100%",
            padding: "12px",
            margin: "8px 0 18px",
            boxSizing: "border-box"
          }}
        />

        {erro && (
          <p style={{ color: "red", fontSize: "13px" }}>
            {erro}
          </p>
        )}

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "13px",
            background: "#123b65",
            color: "#fff",
            border: "none",
            borderRadius: "7px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          Entrar
        </button>
      </form>
    </div>
  );
}

export default Login;