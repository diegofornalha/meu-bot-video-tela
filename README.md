# meu-bot-video-tela

O **Vídeo de tela** do [meu-bot](https://github.com/diegofornalha/meu-bot): o passo a passo de cada novidade do meu-bot,
gravado nas telas do próprio app. A cada lançamento de staging o agente escreve o roteiro, grava o app pelo controle
remoto, a revisão aponta dado pessoal e o [OpenScreen](https://github.com/getopenscreen/openscreen) entrega o vídeo com
cursor, zoom nos cliques e um texto por passo.

Módulo `video-tela`, página **Estúdio de tela** em `127.0.0.1:8867`. Antes morava em `tela/` do
[meu-bot-video](https://github.com/diegofornalha/meu-bot-video); o histórico veio junto.

## Instalar colando o link

1. No meu-bot, abra **Módulos › Meus módulos › Importar pelo link**.
2. Cole `https://github.com/diegofornalha/meu-bot-video-tela`.
3. Confira a prévia (nome, descrição, requisitos, porta 8867, versão e commit) e clique em **Instalar**.
4. Abra o **Estúdio de tela**: os passo a passo dos lançamentos aparecem sozinhos; para outro, descreva o que mostrar.

**Atualizar** baixa de novo e mostra o commit novo antes de trocar. **Remover** para a página e apaga a cópia. Os
projetos ficam em `~/.local/share/meu-bot-video/tela`, a mesma pasta de quando o módulo vinha no meu-bot-video, então
nada se perde ao trocar de um para o outro.

Requisitos: macOS, o app gravado (meu-bot-staging) aberto com o Controle remoto ligado, Claude Code, Node, ffmpeg e o
`gh` logado (para o vigia de lançamentos). Na primeira vez o instalador baixa o OpenScreen 2.4.0 (release oficial, uns
200 MB) para `~/Applications`.

## Rodar pelo terminal

```sh
git clone https://github.com/diegofornalha/meu-bot-video-tela
cd meu-bot-video-tela
sh modulo-tela/instalar.sh          # sobe o Estúdio em http://127.0.0.1:8867
sh modulo-tela/testar.sh            # termina em teste=ok
sh modulo-tela/desinstalar.sh       # para a página; nunca apaga dados
```

Sem `MODULO_PAGINA_TOKEN` a página abre sem token (só em `127.0.0.1`). Para testar sem tocar no Estúdio de verdade nem
nos seus projetos, use outra porta, outra pasta de dados, opções sem o vigia e pule o download:

```sh
D=$(mktemp -d); echo tokenDeTeste > "$D/pagina.token"; echo '{"VIGIAR_MIN":0}' > "$D/opcoes.json"
export MODULO_DIR="$D" MODULO_PAGINA_TOKEN="$D/pagina.token" MODULO_OPCOES="$D/opcoes.json" MODULO_DADOS="$D/dados" PORTA_DE_TESTE=8892 TELA_SEM_BAIXAR=1
sh modulo-tela/instalar.sh
open "http://127.0.0.1:8892/?token=tokenDeTeste"
sh modulo-tela/testar.sh
sh modulo-tela/desinstalar.sh
```

| Variável | Padrão | Para quê |
|---|---|---|
| `MODULO_DADOS` ou `MEU_BOT_VIDEO_DADOS` | `~/.local/share/meu-bot-video` | onde ficam os projetos (em `tela/`) |
| `MODULO_PAGINA_TOKEN` | nenhum | arquivo com o token que a página exige |
| `MODULO_OPCOES` | `~/.local/share/meu-bot/modulos/video-tela/opcoes.json` | as opções salvas no app (`VIGIAR_MIN: 0` desliga o vigia) |
| `PORTA_DE_TESTE` | `8867` | outra porta, para testar ao lado do Estúdio de verdade |
| `TELA_SEM_BAIXAR` | vazio | `1` não baixa o OpenScreen ao ligar |
| `OPENSCREEN_EXE` | `~/Applications/Openscreen.app/...` | outro executável do OpenScreen |

A pasta de entregas vem do `config.json` (`entregas`; o vídeo vai para `<entregas>/passo-a-passo`).

## O que tem aqui

```
modulos.json            a ficha do módulo (um só), a que o meu-bot lê na prévia
config.json             a pasta de entregas
modulo-tela/            instalar.sh, desinstalar.sh e testar.sh (o contrato do meu-bot)
tela/                   o Estúdio: server.mjs, captura, controle do app, edição pelo OpenScreen, desfoque e ui/
  REGRAS.md             o que o agente segue ao escrever e gravar o roteiro
  OPENSCREEN.md         como o Estúdio fala com o OpenScreen
  LICENCA-OPENSCREEN.md a licença MIT do OpenScreen (partes adaptadas dele)
ferramentas/checar.sh   a prova: sintaxe, JSONs, versão e testes; termina em "erros: 0"
tests/                  o contrato com o meu-bot e uma instalação de verdade numa porta livre
CHANGELOG.md            o que mudou em cada versão
```

## Versões

`x.y.z` em três lugares sempre iguais: `versao` no `modulos.json`, a seção de cima do `CHANGELOG.md` e a marca
`video-tela-v<versão>` no git (criada sozinha ao mesclar). O que está na `main` é o que o app baixa. As marcas antigas
`tela-v<versão>` vieram do meu-bot-video.

## PR entra sozinha

Como no meu-bot: PR de quem é do repositório entra na `main` sem ninguém apertar botão.

- **Testes** (`testes.yml`) roda o `ferramentas/checar.sh` em toda PR, inclusive de fork, só com leitura e sem segredo.
- **Revisão Claude** (`revisao-pr.yml`) comenta a PR quando ela abre (precisa do segredo `CLAUDE_CODE_OAUTH_TOKEN`).
- **Entrar** (`entrar.yml` + `ferramentas/entrar.mjs`) junta a PR com a `main`, roda a checagem e, passando, mescla e
  cria a marca da versão.
- **Segura a PR:** rascunho, rótulo `nao-mesclar`, "NÃO MESCLAR" no título, conversa da revisão sem resolver, conflito
  ou checagem falhando. PR de fork e PR que mexe em `.github/workflows` entram à mão.

## Licença

Código do módulo: [MIT](LICENSE). Partes do `tela/captura.mjs`, do `tela/REGRAS.md` e do `tela/OPENSCREEN.md` foram
adaptadas do OpenScreen 2.4.0 (MIT, © Siddharth Vaddem e contribuidores): veja
[tela/LICENCA-OPENSCREEN.md](tela/LICENCA-OPENSCREEN.md). O OpenScreen em si não vem no repositório: o instalador baixa
a release oficial.

Como contribuir: [CONTRIBUTING.md](CONTRIBUTING.md).
