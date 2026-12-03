const express = require ("express");
const cors = require("cors");
require("dotenv").config();
const conexao = require("./database");


const app = express();

app.use(cors());
app.use(express.json())

app.get("/", (req,res) => {
    res.json({
        mensagem: "API NassauTickets funcionando!"
    });
});
app.get("/senhas", async (req, res) => {
  try {
    const [senhas] = await conexao.query(`
  SELECT
    s.*,
    a.nome AS atendente,
    au.guiche
  FROM senhas s
  LEFT JOIN (
    SELECT senha_id, atendente_id, guiche
    FROM auditoria
    WHERE acao = 'INÍCIO DO ATENDIMENTO'
  ) au ON au.senha_id = s.id
  LEFT JOIN atendentes a ON a.id = au.atendente_id
`);
    res.json(senhas);
  } catch (erro) {
    console.error("Erro ao buscar senhas:", erro);
    res.status(500).json({ erro: "Erro ao buscar senhas." });
  }
});
app.get("/auditoria", async (req, res) => {
  try {
    const [registros] = await conexao.query(`
      SELECT
        s.codigo AS senha,
        a.nome AS atendente,
        au.guiche,
        au.acao,
        au.data_hora AS horario
      FROM auditoria au
      JOIN senhas s ON s.id = au.senha_id
      JOIN atendentes a ON a.id = au.atendente_id
      ORDER BY au.data_hora DESC
    `);

    res.json(registros);
  } catch (erro) {
    console.error("Erro ao buscar auditoria:", erro);
    res.status(500).json({
      erro: "Erro ao buscar auditoria."
    });
  }
});
app.post("/senhas", async (req, res) => {
  try {
    const {
      codigo,
      tipo,
      status,
      chamadas,
      emissao
    } = req.body;

    const dataFormatada = new Date(emissao)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const [resultado] = await conexao.execute(
      `INSERT INTO senhas
       (codigo, tipo, status, chamadas, data_emissao)
       VALUES (?, ?, ?, ?, ?)`,
      [codigo, tipo, status, chamadas, dataFormatada]
    );

    res.status(201).json({
      mensagem: "Senha cadastrada com sucesso!",
      id: resultado.insertId
    });

  } catch (erro) {
    console.error("Erro ao cadastrar senha:", erro.message);
    res.status(500).json({
      erro: "Não foi possível cadastrar a senha."
    });
  }
});


  app.put("/senhas/:codigo/chamar", async (req, res) => {
  try {
    const { codigo } = req.params;
    console.log("CHAMADA RECEBIDA:", codigo);

    const [senhas] = await conexao.execute(
      "SELECT * FROM senhas WHERE codigo = ?",
      [codigo]
    );

    if (senhas.length === 0) {
      return res.status(404).json({
        erro: "Senha não encontrada."
      });
    }

    const senha = senhas[0];
    if (senha.chamadas >=2){
        return res.status(400).json({
            erro: "Essa senha já recebeu duas chamadas."
        });
    }
    const chamadas = senha.chamadas + 1;
    const status = chamadas === 1
      ? "CHAMADA"
      : "CHAMADA_NOVAMENTE";

    const horario = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const [resultado] = await conexao.execute(
      `UPDATE senhas
       SET primeira_chamada = CASE
             WHEN chamadas = 0 THEN ?
             ELSE primeira_chamada
           END,
           segunda_chamada = CASE
             WHEN chamadas = 1 THEN ?
             ELSE segunda_chamada
           END,
           status = ?,
           chamadas = ?
       WHERE codigo = ?`,
      [
        horario,
        horario,
        status,
        chamadas,
        codigo
      ]
    );
console.log("RESULTADO DO UPDATE:", resultado);
    res.json({
      mensagem: "Chamada registrada com sucesso!",
      status,
      chamadas
    });

  } catch (erro) {
    console.error("Erro ao registrar chamada:", erro);
    res.status(500).json({
      erro: "Não foi possível registrar a chamada."
    });
  }
});

app.put("/senhas/:codigo/iniciar", async (req, res) => {
  try {
    const { codigo } = req.params;

    const [senhas] = await conexao.execute(
      "SELECT * FROM senhas WHERE codigo = ?",
      [codigo]
    );

    if (senhas.length === 0) {
      return res.status(404).json({
        erro: "Senha não encontrada."
      });
    }

    const senha = senhas[0];

    if (!["CHAMADA", "CHAMADA_NOVAMENTE"].includes(senha.status)) {
      return res.status(400).json({
        erro: "A senha não está pronta para iniciar atendimento."
      });
    }

    await conexao.execute(
      `UPDATE senhas
       SET status = 'EM_ATENDIMENTO',
           inicio_atendimento = NOW()
       WHERE codigo = ?`,
      [codigo]
    );

    res.json({
      mensagem: "Atendimento iniciado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao iniciar atendimento:", erro);
    res.status(500).json({
      erro: "Não foi possível iniciar o atendimento."
    });
  }
});

app.put("/senhas/:codigo/finalizar", async (req, res) => {
  try {
    const { codigo } = req.params;

    const [resultado] = await conexao.execute(
      `UPDATE senhas
       SET status = 'ATENDIDA',
           fim_atendimento = NOW()
       WHERE codigo = ?
         AND status = 'EM_ATENDIMENTO'`,
      [codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(400).json({
        erro: "Não foi possível finalizar essa senha."
      });
    }

    res.json({
      mensagem: "Atendimento finalizado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao finalizar atendimento:", erro);

    res.status(500).json({
      erro: "Não foi possível finalizar o atendimento."
    });
  }
});

app.put("/senhas/:codigo/ausencia", async (req, res) => {
  try {
    const { codigo } = req.params;

    const [resultado] = await conexao.execute(
      `UPDATE senhas
       SET status = 'NAO_COMPARECEU'
       WHERE codigo = ?
       AND status = 'CHAMADA_NOVAMENTE'`,
      [codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(400).json({
        erro: "Não foi possível registrar a ausência dessa senha."
      });
    }

    res.json({
      mensagem: "Ausência registrada com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao registrar ausência:", erro);
    res.status(500).json({
      erro: "Não foi possível registrar a ausência no banco."
    });
  }
});

app.post("/auditoria", async (req, res) => {
  try {
    const { senha, atendente, guiche, acao, horario } = req.body;

    const [registros] = await conexao.execute(
      `SELECT s.id AS senha_id, a.id AS atendente_id
       FROM senhas s
       JOIN atendentes a ON a.nome = ?
       WHERE s.codigo = ?`,
      [atendente, senha]
    );

    if (registros.length === 0) {
      return res.status(404).json({
        erro: "Senha ou atendente não encontrado."
      });
    }

    await conexao.execute(
      `INSERT INTO auditoria
       (senha_id, atendente_id, guiche, acao, data_hora)
       VALUES (?, ?, ?, ?, ?)`,
      [
        registros[0].senha_id,
        registros[0].atendente_id,
        guiche,
        acao,
        new Date(horario).toISOString().slice(0, 19).replace("T", " ")
      ]
    );

    res.status(201).json({
      mensagem: "Auditoria registrada com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao registrar auditoria:", erro);

    res.status(500).json({
      erro: "Não foi possível registrar a auditoria."
    });
  }
});

app.post("/encerrar-expediente", async (req, res) => {
  const { atendente, guiche } = req.body;
  let conexaoTransacao;

  try {
    conexaoTransacao = await conexao.getConnection();
    await conexaoTransacao.beginTransaction();

    const [atendentes] = await conexaoTransacao.execute(
      "SELECT id FROM atendentes WHERE nome = ?",
      [atendente]
    );

    if (atendentes.length === 0) {
      throw new Error("Atendente não encontrado.");
    }

    const atendenteId = atendentes[0].id;

    const [senhas] = await conexaoTransacao.execute(
      "SELECT id, codigo FROM senhas WHERE status = 'AGUARDANDO'"
    );

    for (const senha of senhas) {
      await conexaoTransacao.execute(
        "UPDATE senhas SET status = 'DESCARTADA' WHERE id = ?",
        [senha.id]
      );

      await conexaoTransacao.execute(
        `INSERT INTO auditoria
        (senha_id, atendente_id, guiche, acao, data_hora)
        VALUES (?, ?, ?, ?, NOW())`,
        [
          senha.id,
          atendenteId,
          guiche,
          "DESCARTADA NO ENCERRAMENTO"
        ]
      );
    }

    await conexaoTransacao.commit();

    res.json({
      mensagem: "Expediente encerrado com sucesso!",
      descartadas: senhas.length
    });

  } catch (erro) {
    if (conexaoTransacao) {
      await conexaoTransacao.rollback();
    }

    console.error("Erro ao encerrar expediente:", erro);
    res.status(500).json({
      erro: erro.message || "Erro ao encerrar expediente."
    });

  } finally {
    if (conexaoTransacao) {
      conexaoTransacao.release();
    }
  }
});

conexao.getConnection()
.then((Connection) => {
    console.log("MySQL conectado com sucesso!");
    Connection.release();
})
.catch((erro) => {
    console.error("Erro ao conectar ao MySQL:", erro.message);
});
const PORT = 3001;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});