function EmissaoSenha({
tipo,
setTipo,
fila,
senhaAtual,
historico,
emitirSenha,
chamarProximaSenha,
chamarNovamente,
iniciarAtendimento,
finalizarAtendimento,
registrarAusencia,
}) {
const nomes = {
SP: "Atendimento prioritário",
SE: "Retirada de exames",
SG: "Atendimento geral",
};

const cartao = {
background: "#fff",
padding: "20px",
marginBottom: "18px",
borderRadius: "10px",
boxShadow: "0 2px 8px #00000015",
};

const botao = {
background: "#145a91",
color: "#fff",
border: "none",
padding: "12px 18px",
margin: "5px",
borderRadius: "6px",
cursor: "pointer",
};

return (
<main style={{
maxWidth: "850px",
margin: "30px auto",
padding: "20px",
fontFamily: "Arial",
color: "#243447",
}}>
<h1 style={{ textAlign: "center", color: "#123b65" }}>
NassauTickets
</h1>

<section style={cartao}>
<h3>Emissão de senha</h3>

<select
value={tipo}
onChange={(e) => setTipo(e.target.value)}
style={{ width: "100%", padding: "12px" }}
>
<option value="">Selecione o atendimento</option>
<option value="SP">SP - Prioritário</option>
<option value="SE">SE - Retirada de exames</option>
<option value="SG">SG - Geral</option>
</select>

<button style={botao} onClick={emitirSenha}>
Emitir senha
</button>
</section>

<section style={cartao}>
<h3>Atendimento atual</h3>

{senhaAtual ? (
<>
<h2 style={{ color: "#145a91" }}>{senhaAtual.id}</h2>
<p>{nomes[senhaAtual.tipo]}</p>
<p>Estado: {senhaAtual.estado}</p>
<p>Chamadas: {senhaAtual.chamadas}</p>

<button
style={botao}
onClick={chamarNovamente}
disabled={senhaAtual.estado !== "CHAMADA"}
>
Chamar novamente
</button>

<button
style={botao}
onClick={iniciarAtendimento}
disabled={!["CHAMADA", "CHAMADA_NOVAMENTE"].includes(senhaAtual.estado)}
>
Iniciar atendimento
</button>

<button
style={botao}
onClick={finalizarAtendimento}
disabled={senhaAtual.estado !== "EM_ATENDIMENTO"}
>
Finalizar atendimento
</button>

<button
style={botao}
onClick={registrarAusencia}
disabled={senhaAtual.estado !== "CHAMADA_NOVAMENTE"}
>
Não compareceu
</button>
</>
) : (
<>
<p>Nenhum atendimento em andamento.</p>
<button style={botao} onClick={chamarProximaSenha}>
Chamar próxima senha
</button>
</>
)}
</section>

<section style={cartao}>
<h3>Fila de espera</h3>

{fila.length === 0 ? (
<p>Fila vazia.</p>
) : (
fila.map((senha) => (
<p key={senha.id}>
{senha.id} - {nomes[senha.tipo]}
</p>
))
)}
</section>
</main>
);
}

export default EmissaoSenha;
