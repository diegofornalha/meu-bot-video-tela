// O contrato do repositório com o meu-bot: o manifesto de um módulo só (o que o "Importar pelo link" aceita), a versão,
// nenhum caminho de pessoa nos scripts e uma instalação de verdade (instalar, página só com token, testar, desinstalar)
// numa pasta temporária com espaço no nome, numa porta livre e sem baixar nada.
//   node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ——— o que é deste módulo ———
const ID = 'video-tela', PORTA = 8867, PAGINA = 'estudio-de-tela', SUB = 'tela';
const ENV_EXTRA = { TELA_SEM_BAIXAR: "1" };              // o que desliga downloads e trabalho em segundo plano no teste
const OPCOES_TESTE = { VIGIAR_MIN: 0 };        // opcoes.json do teste
const NO_ESTADO = "destinos";           // o /api/estado tem de conter isto
const TESTE_ACEITO = /^teste=(ok|erro falta .+|erro o OpenScreen .+)$/;        // o que o testar.sh pode dizer numa máquina sem as ferramentas (a CI)
const REQUER = [];              // módulos que este usa (campo "requer")
// ————————————————————————

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifesto = JSON.parse(fs.readFileSync(path.join(RAIZ, 'modulos.json'), 'utf8'));
const m = manifesto.modulos[0];
const pasta = path.join(RAIZ, m.pasta || m.id);

test('modulos.json: um módulo só, o mesmo id, porta e pasta de antes', () => {
  assert.match(manifesto.produto, /^meu-bot-[a-z0-9-]{1,30}$/);
  assert.equal(manifesto.modulos.length, 1, 'o repositório de um módulo tem exatamente um módulo');
  assert.equal(m.id, ID);
  assert.equal(m.pagina?.porta, PORTA);
  assert.equal(m.pagina?.caminho, '/');
  assert.match(m.versao, /^\d+\.\d+\.\d+$/);
  assert.ok(!m.repo, 'a entrada do módulo tem pasta, não repo');
  assert.deepEqual(m.requer || [], REQUER);
  for (const s of [m.instalar || 'instalar.sh', m.desinstalar || 'desinstalar.sh', m.testar]) {
    assert.match(s, /^[a-z0-9-]+\.sh$/);
    assert.ok(fs.existsSync(path.join(pasta, s)), `falta ${m.pasta}/${s}`);
  }
  assert.ok((m.descricao || '').length >= 20);
  assert.ok((m.exemplos || []).length <= 6);
  for (const o of m.opcoes || []) { assert.match(o.chave, /^[a-zA-Z][A-Za-z0-9_]{0,40}$/); assert.ok(['texto', 'numero', 'booleano'].includes(o.tipo)); }
  for (const p of m.passos || []) assert.match(p.conclui, /^(credenciais|ligado|testado|manual|opcao:[a-zA-Z][A-Za-z0-9_]{0,40})$/);
});

test('versão: o modulos.json e a seção de cima do CHANGELOG.md andam juntos', () => {
  const topo = /^## (\d+\.\d+\.\d+)/m.exec(fs.readFileSync(path.join(RAIZ, 'CHANGELOG.md'), 'utf8'))?.[1];
  assert.equal(topo, m.versao);
});

test('nenhum caminho de pessoa nem atalho (symlink) no repositório', () => {
  const ruins = [];
  const anda = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const f = path.join(d, e.name);
    if (e.isSymbolicLink()) ruins.push(`${f}: atalho`);
    else if (e.isDirectory()) anda(f);
    else if (/\.(sh|mjs|js|py|json|md|yml|html|txt)$/.test(e.name) && /\/(Users|home)\/[a-z][a-z0-9._-]+/.test(fs.readFileSync(f, 'utf8'))) ruins.push(f);
  } };
  anda(RAIZ);
  assert.deepEqual(ruins, []);
});

const portaLivre = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const espera = async (url, opts) => { for (let i = 0; i < 60; i++) { try { const r = await fetch(url, opts); return r; } catch { await new Promise((ok) => setTimeout(ok, 250)); } } throw new Error(`não subiu: ${url}`); };

test('instalar → página só com token → testar → desinstalar, numa pasta com espaço e porta livre', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'modulo com espaco '));
  const porta = await portaLivre();
  assert.ok(porta < 8865 || porta > 8885, 'nunca a porta de um Estúdio de verdade');
  const dir = path.join(tmp, 'modulos', m.id), dados = path.join(tmp, 'dados'), token = 'tokenDeTeste123';
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'pagina.token'), token, { mode: 0o600 });
  fs.writeFileSync(path.join(dir, 'opcoes.json'), JSON.stringify(OPCOES_TESTE));
  const env = { ...process.env, HOME: tmp, PORTA_DE_TESTE: String(porta), ...ENV_EXTRA, MODULO_ID: m.id, MODULO_PRODUTO: manifesto.produto, MODULO_VERSAO: m.versao, MODULO_DIR: dir, MODULO_OPCOES: path.join(dir, 'opcoes.json'), MODULO_PAGINA_TOKEN: path.join(dir, 'pagina.token'), MODULO_DADOS: dados };
  delete env.MEU_BOT_VIDEO_DADOS; delete env.PORTA;
  const sh = (script) => spawnSync('sh', [path.join(pasta, script)], { cwd: pasta, env, encoding: 'utf8', timeout: 90_000 });
  const base = `http://127.0.0.1:${porta}`;
  try {
    const i = sh(m.instalar || 'instalar.sh');
    assert.equal(i.status, 0, i.stdout + i.stderr);
    assert.match(i.stdout, new RegExp(`${PAGINA}=no-ar porta=${porta}`));

    assert.equal((await espera(`${base}/api/saude`)).status, 403, 'sem token: recusado');
    assert.equal((await fetch(`${base}/api/saude`, { headers: { authorization: 'Bearer errado' } })).status, 403, 'token errado: recusado');
    const bearer = { headers: { authorization: `Bearer ${token}` } };
    assert.deepEqual(await (await fetch(`${base}/api/saude`, bearer)).json(), { ok: true });
    const primeira = await fetch(`${base}/?token=${token}`);
    assert.equal(primeira.status, 200);
    assert.match(primeira.headers.get('set-cookie') || '', /HttpOnly/);
    assert.ok(JSON.stringify(await (await fetch(`${base}/api/estado`, bearer)).json()).includes(NO_ESTADO), `o /api/estado tem ${NO_ESTADO}`);
    assert.ok(fs.existsSync(path.join(dados, SUB)), `os dados ficam em MODULO_DADOS/${SUB}`);

    const t = sh(m.testar);
    assert.match(t.stdout, /^ferramenta\t[A-Za-z0-9_.:-]+\t.+$/m, 'uma linha de ferramenta');
    const ultima = t.stdout.trim().split('\n').at(-1);
    // sem as ferramentas na máquina (a CI do GitHub), o teste diz o que falta; a página já respondeu acima
    assert.match(ultima, TESTE_ACEITO, t.stdout);

    const de_novo = sh(m.instalar || 'instalar.sh');
    assert.equal(de_novo.status, 0, 'instalar de novo funciona: ' + de_novo.stdout + de_novo.stderr);
    assert.equal((await espera(`${base}/api/saude`, bearer)).status, 200);

    const d = sh(m.desinstalar || 'desinstalar.sh');
    assert.equal(d.status, 0, d.stdout + d.stderr);
    await new Promise((ok) => setTimeout(ok, 500));
    await assert.rejects(fetch(`${base}/api/saude`, bearer), 'depois de desligar a página sai do ar');
    assert.ok(fs.existsSync(path.join(dados, SUB)), 'desligar não apaga os dados');
  } finally {
    sh(m.desinstalar || 'desinstalar.sh');
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
