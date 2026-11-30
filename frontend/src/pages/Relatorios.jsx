import { useState } from "react";
function Relatorios({ historico = [], auditoria = [] }) {
  const [periodo, setPeriodo] = useState("diario");
  const [dataSelecionada, setDataSelecionada] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [ano, mes, dia] = dataSelecionada.split("-");

  function pertenceAoPeriodo(horario) {
    if (!horario) return false;

    const data = new Date(horario);

    if (periodo === "diario") {
      return (
        data.getFullYear() === Number(ano) &&
        data.getMonth() + 1 === Number(mes) &&
        data.getDate() === Number(dia)
      );
    }

    return (
      data.getFullYear() === Number(ano) &&
      data.getMonth() + 1 === Number(mes)
    );
  }

  const senhas = historico.filter((senha) =>
    pertenceAoPeriodo(senha.emissao)
  );

  const emitidas = senhas.length;
  const atendidas = senhas.filter(
    (senha) => senha.estado === "ATENDIDA"
  ).length;

  const ausentes = senhas.filter(
    (senha) => senha.estado === "NÃO_COMPARECEU"
  ).length;

  const quantidade = {
    SP: senhas.filter((s) => s.tipo === "SP").length,
    SE: senhas.filter((s) => s.tipo === "SE").length,
    SG: senhas.filter((s) => s.tipo === "SG").length,
  };

  const tempos = senhas
    .filter((s) => s.inicioAtendimento && s.fimAtendimento)
    .map((s) =>
      new Date(s.fimAtendimento) - new Date(s.inicioAtendimento)
    );

  const tempoMedio = tempos.length
    ? (tempos.reduce((a, b) => a + b, 0) / tempos.length / 60000).toFixed(1)
    : "0.0";

  const registrosAuditoria = auditoria.filter((registro) =>
    pertenceAoPeriodo(registro.horario)
  );

  const cartao = {
    background: "#fff",
    color: "#123b65",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px #00000015",
  };

  return (
    <main style={{
      maxWidth: "1000px",
      margin: "30px auto",
      padding: "20px",
      fontFamily: "Arial",
      color: "#123b65",
    }}>
      <h1 style={{ textAlign: "center" }}>
        Relatórios NassauTickets
      </h1>

      <section style={cartao}>
        <h3>Período do relatório</h3>

        <select
          value={periodo}
          onChange={(e) => setPeriodo(e.target.value)}
          style={{ padding: "10px", marginRight: "10px" }}
        >
          <option value="diario">Diário</option>
          <option value="mensal">Mensal</option>
        </select>

        <input
          type="date"
          value={dataSelecionada}
          onChange={(e) => setDataSelecionada(e.target.value)}
        />
      </section>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px",
        marginTop: "20px",
      }}>
        <div style={cartao}>
          <h3>Senhas emitidas</h3>
          <h2>{emitidas}</h2>
        </div>

        <div style={cartao}>
          <h3>Senhas atendidas</h3>
          <h2>{atendidas}</h2>
        </div>

        <div style={cartao}>
          <h3>Não compareceram</h3>
          <h2>{ausentes}</h2>
        </div>

        <div style={cartao}>
          <h3>Tempo médio</h3>
          <h2>{tempoMedio} min</h2>
        </div>
      </section>

      <section style={{ ...cartao, marginTop: "20px" }}>
        <h2>Senhas por tipo</h2>
        <p>SP - Prioritárias: {quantidade.SP}</p>
        <p>SE - Retirada de exames: {quantidade.SE}</p>
        <p>SG - Gerais: {quantidade.SG}</p>
      </section>

      <section style={{ ...cartao, marginTop: "20px" }}>
        <h2>Relatório detalhado</h2>

        {senhas.length === 0 ? (
          <p>Nenhuma senha encontrada nesse período.</p>
        ) : (
          senhas.map((senha) => (
            <div key={senha.id} style={{
              padding: "12px 0",
              borderBottom: "1px solid #ddd",
            }}>
              <strong>{senha.id}</strong>
              <p>Estado: {senha.estado}</p>
              <p>
                Emissão: {new Date(senha.emissao).toLocaleString("pt-BR")}
              </p>
              <p>Atendente: {senha.atendente || "Não atribuído"}</p>
              <p>Guichê: {senha.guiche || "Não atribuído"}</p>
            </div>
          ))
        )}
      </section>

      <section style={{ ...cartao, marginTop: "20px" }}>
        <h2>Auditoria</h2>

        {registrosAuditoria.length === 0 ? (
          <p>Nenhum registro de auditoria.</p>
        ) : (
          registrosAuditoria.map((registro, indice) => (
            <div key={indice} style={{
              padding: "12px 0",
              borderBottom: "1px solid #ddd",
            }}>
              <strong>{registro.senha}</strong>
              <p>Ação: {registro.acao}</p>
              <p>Atendente: {registro.atendente}</p>
              <p>Guichê: {registro.guiche}</p>
              <p>
                Horário: {new Date(registro.horario).toLocaleString("pt-BR")}
              </p>
            </div>
          ))
        )}
      </section>
    </main>
  );
}

export default Relatorios;