function Painel({ senhaAtual = null, historico = [] }) {
const nomes = {
SP: "Prioritário",
SE: "Retirada de exames",
SG: "Geral",
};

return (
<main style={{
minHeight: "100vh",
background: "#102b46",
color: "#fff",
textAlign: "center",
padding: "35px 20px",
fontFamily: "Arial, sans-serif",
}}>
<h1>NASSAUTICKETS</h1>
<h2>Painel de Chamadas</h2>

<section style={{
background: "#fff",
color: "#123b65",
maxWidth: "650px",
margin: "30px auto",
padding: "30px",
borderRadius: "15px",
}}>
<h2>Senha chamada</h2>

{senhaAtual ? (
<>
<h1 style={{ fontSize: "42px" }}>
{senhaAtual.id}
</h1>
<h2>{nomes[senhaAtual.tipo]}</h2>
<p>Estado: {senhaAtual.estado}</p>
</>
) : (
<h2>Aguardando próxima chamada</h2>
)}
</section>

<section style={{
background: "#fff",
color: "#123b65",
maxWidth: "650px",
margin: "30px auto",
padding: "25px",
borderRadius: "15px",
}}>
<h2>Últimas cinco senhas chamadas</h2>

{historico.length === 0 ? (
<p>Nenhuma senha chamada.</p>
) : (
historico.map((senha) => (
<div
key={senha.id}
style={{
padding: "12px",
borderBottom: "1px solid #ddd",
}}
>
<strong>{senha.id}</strong>
<p>
{nomes[senha.tipo]} — {senha.estado}
</p>
</div>
))
)}
</section>
</main>
);
}

export default Painel;