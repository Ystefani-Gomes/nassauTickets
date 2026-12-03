import { useState, useEffect } from "react";
import EmissaoSenha from "./pages/EmissaoSenha";
import Painel from "./pages/Painel";
import Relatorios from "./pages/Relatorios";
import Login from "./pages/Login";

function App() {
const [usuarioLogado, setUsuarioLogado] = useState(null);
const ehGestor = usuarioLogado?.perfil =="gestor";
const [proximaPrioritaria, setProximaPrioritaria] = useState (true);

  const [tela, setTela] = useState("atendente");

  const [tipo, setTipo] = useState("");
  const [fila, setFila] = useState(() => {
  return JSON.parse(localStorage.getItem("nassau_fila")) || [];
});

const [historico, setHistorico] = useState(() => {
  return JSON.parse(localStorage.getItem("nassau_historico")) || [];
});

const [auditoria, setAuditoria] = useState(() => {
  return JSON.parse(localStorage.getItem("nassau_auditoria")) || [];
});
  const [senhaAtual, setSenhaAtual] = useState(() => {
  return JSON.parse(localStorage.getItem("nassau_senha_atual")) || null;
});

const [sequencias, setSequencias] = useState(() => {
  return JSON.parse(localStorage.getItem("nassau_sequencias")) || {
    SP: 0,
    SE: 0,
    SG: 0,
  };
});
  useEffect(() => {
  localStorage.setItem("nassau_fila", JSON.stringify(fila));
  localStorage.setItem("nassau_historico", JSON.stringify(historico));
  localStorage.setItem("nassau_auditoria", JSON.stringify(auditoria));
  localStorage.setItem("nassau_sequencias", JSON.stringify(sequencias));
  localStorage.setItem("nassau_senha_atual", JSON.stringify(senhaAtual));
}, [fila, historico, auditoria, sequencias, senhaAtual]);

useEffect(() => {
  async function carregarSenhas() {
    try {
      const resposta = await fetch("http://localhost:3001/senhas");

     if (!resposta.ok) {
  const detalhe = await resposta.json();

  throw new Error(
    `Erro ${resposta.status}: ${detalhe.erro || "Falha ao carregar senhas."}`
  );
}

      const senhasBanco = await resposta.json();

      const senhasFormatadas = senhasBanco.map((senha) => ({
        id: senha.codigo,
        tipo: senha.tipo,
        estado: senha.status,
        chamadas: senha.chamadas,
        emissao: senha.data_emissao,
        primeiraChamada: senha.primeira_chamada,
        segundaChamada: senha.segunda_chamada,
        inicioAtendimento: senha.inicio_atendimento,
        fimAtendimento: senha.fim_atendimento,
        atendente: senha.atendente || null,
        guiche: senha.guiche || null,
      }));

      setFila(
        senhasFormatadas.filter(
          (senha) => senha.estado == "AGUARDANDO"
        )
      );

const senhaEmAndamento = senhasFormatadas.find(
  (senha) =>
    ["CHAMADA", "CHAMADA_NOVAMENTE", "EM_ATENDIMENTO"].includes(senha.estado)
);

setSenhaAtual(senhaEmAndamento || null);

    } catch (erro) {
      console.error("ERRO NA CHAMADA:", erro);
      alert(erro.message);
      return;
    }
  }

  carregarSenhas();
}, []);


  const atendente = "Atendente 01";
  const guiche = "Guichê 01";

  const ordem = proximaPrioritaria
  ? ["SP", "SE", "SG"]
  : ["SE", "SG", "SP"];
  useEffect(() => {
  function verificarExpediente() {
    const agora = new Date();

    if (agora.getHours() >= 17) {
      encerrarExpediente();
    }
  }

  verificarExpediente();

  const intervalo = setInterval(verificarExpediente, 60000);

  return () => clearInterval(intervalo);
}, [fila]);

  function anunciarSenha(senha, ultimaChamada = false) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const nomes = {
      SP: "Atendimento prioritário",
      SE: "Retirada de exames",
      SG: "Atendimento geral",
    };

    const numero = senha.id.split("-").pop();
    const numeroFalado = numero.split("").join(" ");

    const mensagem = ultimaChamada
      ? `Última chamada! ${nomes[senha.tipo]}. Senha ${numeroFalado}. Comparecer ao guichê número um.`
      : `${nomes[senha.tipo]}. Senha ${numeroFalado}. Comparecer ao guichê número um.`;

    const fala = new SpeechSynthesisUtterance(mensagem);
    fala.lang = "pt-BR";
    fala.rate = 0.9;
    fala.pitch = 1;

    window.speechSynthesis.speak(fala);
  }

  function atualizarHistorico(senha) {
    setHistorico((atual) => {
      const existe = atual.some((item) => item.id === senha.id);

      if (existe) {
        return atual.map((item) =>
          item.id === senha.id ? senha : item
        );
      }

      return [senha, ...atual];
    });
  }

  async function registrarAuditoria(senha, acao, horario) {
  const registro = {
    senha: senha.id,
    tipo: senha.tipo,
    atendente,
    guiche,
    acao,
    horario,
  };

  setAuditoria((atual) => [
    ...atual,
    registro,
  ]);

console.log("DADOS DA AUDITORIA:", registro);
  
  try {
    const resposta = await fetch("http://localhost:3001/auditoria", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        senha: senha.id,
        atendente,
        guiche,
        acao,
        horario,
      }),
    });

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.erro || "Erro ao registrar auditoria.");
    }

    console.log("Auditoria salva no MySQL!");
  } catch (erro) {
    console.error("Erro ao salvar auditoria:", erro);
    alert(erro.message);
  }
}

  async function emitirSenha() {
    if (!tipo) {
      alert("Selecione o tipo de atendimento.");
      return;
    }

    const numero = sequencias[tipo] + 1;
    const agora = new Date();
    const horario = agora.toISOString();

    const data =
      String(agora.getFullYear()).slice(-2) +
      String(agora.getMonth() + 1).padStart(2, "0") +
      String(agora.getDate()).padStart(2, "0");

    const novaSenha = {
      id: `${data}-${tipo}${String(numero).padStart(3, "0")}`,
      tipo,
      estado: "AGUARDANDO",
      chamadas: 0,
      emissao: horario,
      primeiraChamada: null,
      segundaChamada: null,
      inicioAtendimento: null,
      fimAtendimento: null,
      atendente: null,
      guiche: null,
    };

    try {
      const resposta = await fetch("http://localhost:3001/senhas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codigo: novaSenha.id,
          tipo: novaSenha.tipo,
          status: novaSenha.estado,
          chamadas: novaSenha.chamadas,
          emissao: novaSenha.emissao,
        }),
      });

      if (!resposta.ok) {
        throw new Error("Erro ao salvar senha no banco.");
      }
    } catch (erro) {
      alert("Não foi possível salvar a senha no banco de dados.");
      console.error(erro);
      return;
    }

    setSequencias((atual) => ({
      ...atual,
      [tipo]: numero,
    }));

    setFila((atual) => [...atual, novaSenha]);
    atualizarHistorico(novaSenha);
    registrarAuditoria(novaSenha, "EMISSÃO", horario);

    alert("Senha emitida: " + novaSenha.id);
  }
async function encerrarExpediente() {
  const hoje = new Date().toLocaleDateString("pt-BR");
  const encerramentoRegistrado = localStorage.getItem("nassau_encerramento");

  if (encerramentoRegistrado === hoje) {
    return;
  }

try {
    const resposta = await fetch("http://localhost:3001/encerrar-expediente", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            atendente,
            guiche
        })
    });

    if (!resposta.ok) {
        const erro = await resposta.json();
        throw new Error(erro.erro || "Erro ao encerrar expediente.");
    }

    const resultado = await resposta.json();
    console.log(resultado.mensagem);
    console.log("Senhas descartadas no banco:", resultado.descartadas);

} catch (erro) {
    alert(erro.message);
    console.error("Erro ao encerrar expediente:", erro);
    return;
}

  const horario = new Date();

  const descartadas = fila.map((senha) => ({
    ...senha,
    estado: "DESCARTADA",
  }));

  setFila([]);

  setHistorico((atual) => {
    const atualizado = [...atual];

    descartadas.forEach((senha) => {
      const indice = atualizado.findIndex(
        (item) => item.id === senha.id
      );

      if (indice !== -1) {
        atualizado[indice] = senha;
      }
    });

    return atualizado;
  });

  setAuditoria((atual) => [
    ...atual,
    ...descartadas.map((senha) => ({
        senha: senha.id,
        tipo: senha.tipo,
        atendente,
        guiche,
        acao: "DESCARTADA NO ENCERRAMENTO",
        horario,
    })),
]);

  localStorage.setItem("nassau_encerramento", hoje);

  alert("Expediente encerrado. Senhas restantes foram descartadas.");
}
  async function chamarProximaSenha() {
    
    const agora = new Date();
const hora = agora.getHours();

if (hora < 7 || hora >= 17) {
alert("Fora do horário de atendimento. O expediente funciona das 07h às 17h.");
  return;
}
    if (senhaAtual) {
      alert("Conclua o atendimento atual primeiro.");
      return;
    }

   let indice = -1;

if (proximaPrioritaria) {
  indice = fila.findIndex((senha) => senha.tipo === "SP");
} else {
  indice = fila.findIndex((senha) => senha.tipo === "SE" || senha.tipo === "SG");
}

// Se não houver senha do grupo esperado, chama a disponível
if (indice === -1) {
  indice = fila.findIndex((senha) =>
    proximaPrioritaria
      ? senha.tipo === "SE" || senha.tipo === "SG"
      : senha.tipo === "SP"
  );
}
    if (indice === -1) {
      alert("Não existem senhas aguardando.");
      return;
    }
const selecionada = fila[indice];

    try {
  const resposta = await fetch(
  `http://localhost:3001/senhas/${encodeURIComponent(selecionada.id)}/chamar`,
    {
      method: "PUT",
    }
  );

  if (!resposta.ok) {
    throw new Error("Não foi possível registrar a chamada no banco.");
  }
  setProximaPrioritaria(!proximaPrioritaria);
} catch (erro) {
  console.error("ERRO NA CHAMADA:", erro);
  alert("Detalhe do erro: " + erro.message);
  return;
}
    const horario = new Date().toISOString();

    const chamada = {
      ...selecionada,
      estado: "CHAMADA",
      chamadas: 1,
      primeiraChamada: horario,
      atendente,
      guiche,
    };

    setFila((atual) =>
      atual.filter((_, i) => i !== indice)
    );

    setSenhaAtual(chamada);
    atualizarHistorico(chamada);
    registrarAuditoria(chamada, "PRIMEIRA CHAMADA", horario);
    anunciarSenha(chamada);
  }

async function chamarNovamente() {
  if (!senhaAtual || senhaAtual.chamadas !== 1) {
    alert("Não é possível realizar outra chamada.");
    return;
  }

  try {
    const resposta = await fetch(
      `http://localhost:3001/senhas/${encodeURIComponent(senhaAtual.id)}/chamar`,
      {
        method: "PUT",
      }
    );

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(
        erro.erro || "Erro ao registrar segunda chamada."
      );
    }

    const horario = new Date().toISOString();

    const atualizada = {
      ...senhaAtual,
      estado: "CHAMADA_NOVAMENTE",
      chamadas: 2,
      segundaChamada: horario,
    };

    setSenhaAtual(atualizada);
    atualizarHistorico(atualizada);
    registrarAuditoria(atualizada, "SEGUNDA CHAMADA", horario);
    anunciarSenha(atualizada, true);

  } catch (erro) {
    alert(erro.message);
    console.error("Erro na segunda chamada:", erro);
  }
}
  async function iniciarAtendimento() {
  if (
    !senhaAtual ||
    !["CHAMADA", "CHAMADA_NOVAMENTE"].includes(senhaAtual.estado)
  ) {
    alert("Não existe senha chamada para iniciar.");
    return;
  }

  try {
    const resposta = await fetch(
      `http://localhost:3001/senhas/${encodeURIComponent(senhaAtual.id)}/iniciar`,
      {
        method: "PUT",
      }
    );

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.erro || "Erro ao iniciar atendimento.");
    }

    const horario = new Date().toISOString();

    const atualizada = {
      ...senhaAtual,
      estado: "EM_ATENDIMENTO",
      inicioAtendimento: horario,
    };

    setSenhaAtual(atualizada);
    atualizarHistorico(atualizada);
    registrarAuditoria(atualizada, "INÍCIO DO ATENDIMENTO", horario);

    alert("Atendimento iniciado com sucesso!");

  } catch (erro) {
    alert(erro.message);
    console.error("Erro ao iniciar atendimento:", erro);
  }
}

    

async function finalizarAtendimento() {
  if (!senhaAtual || senhaAtual.estado !== "EM_ATENDIMENTO") {
    alert("Não existe atendimento em andamento.");
    return;
  }

  try {
    const resposta = await fetch(
      `http://localhost:3001/senhas/${encodeURIComponent(senhaAtual.id)}/finalizar`,
      {
        method: "PUT",
      }
    );

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.erro || "Erro ao finalizar atendimento.");
    }

    const horario = new Date().toISOString();

    const finalizada = {
      ...senhaAtual,
      estado: "ATENDIDA",
      fimAtendimento: horario,
    };

    atualizarHistorico(finalizada);
    registrarAuditoria(finalizada, "FINALIZAÇÃO", horario);
    setSenhaAtual(null);

    alert("Atendimento finalizado!");
  } catch (erro) {
    alert(erro.message);
    console.error("Erro ao finalizar atendimento:", erro);
  }
}

 async function registrarAusencia() {
  if (!senhaAtual || senhaAtual.estado !== "CHAMADA_NOVAMENTE") {
    alert("A senha precisa receber duas chamadas.");
    return;
  }

  try {
    const resposta = await fetch(
      `http://localhost:3001/senhas/${encodeURIComponent(senhaAtual.id)}/ausencia`,
      { method: "PUT" }
    );

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.erro || "Erro ao registrar ausência.");
    }

    const horario = new Date().toISOString();

    const ausente = {
      ...senhaAtual,
      estado: "NÃO_COMPARECEU",
    };

    atualizarHistorico(ausente);
    registrarAuditoria(ausente, "NÃO COMPARECEU", horario);
    setSenhaAtual(null);

    alert("Ausência registrada e salva no banco!");

  } catch (erro) {
    alert(erro.message);
    console.error("Erro ao registrar ausência:", erro);
  }
}

  if (!usuarioLogado) {
  return <Login onLogin={setUsuarioLogado} />;
}
  return (
    <div>
      <nav style={{
        backgroundColor: "#123b65",
        padding: "15px",
        display: "flex",
        justifyContent: "center",
        gap: "12px",
        flexWrap: "wrap",
      }}>
        <button
          type="button"
          onClick={() => setTela("atendente")}
          style={{
            padding: "14px 22px",
            background: tela === "atendente" ? "#f0b429" : "#fff",
            color: "#123b65",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Área do atendente
        </button>

        <button
          type="button"
          onClick={() => setTela("painel")}
          style={{
            padding: "14px 22px",
            background: tela === "painel" ? "#f0b429" : "#fff",
            color: "#123b65",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Painel de chamadas
        </button>
        {ehGestor && ( 
        <button
  type="button"
  onClick={() => setTela("relatorios")}
  style={{
    padding: "14px 22px",
    background: tela === "relatorios" ? "#f0b429" : "#fff",
    color: "#123b65",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  }}
>
  Relatórios
</button>
        )}
      </nav>
<div style={{ textAlign: "right", padding: "10px 15px"}}>
    <button
    type="button"
    onClick={() => {
        setUsuarioLogado(null);
        setTela("atendente");
    }}
    style={{padding: "12px 22px",
        background: "#dc3545",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold",
    }}
>
    Sair
</button>
</div>
      <div style={{
        display: tela === "atendente" ? "block" : "none"
      }}>
        <EmissaoSenha
          tipo={tipo}
          setTipo={setTipo}
          fila={fila}
          senhaAtual={senhaAtual}
          emitirSenha={emitirSenha}
          chamarProximaSenha={chamarProximaSenha}
          chamarNovamente={chamarNovamente}
          iniciarAtendimento={iniciarAtendimento}
          finalizarAtendimento={finalizarAtendimento}
          registrarAusencia={registrarAusencia}
        />
      </div>

      <div style={{
        display: tela === "painel" ? "block" : "none"
      }}>
        <Painel
          senhaAtual={senhaAtual}
          historico={historico.slice(0, 5).filter(
            (senha) => senha.primeiraChamada !== null
          )}
        />
      </div>
      <div style={{
  display: tela === "relatorios" ? "block" : "none"
}}>
  <Relatorios
    historico={historico}
    auditoria={auditoria}
  />
</div>
    </div>
  );
}

export default App;