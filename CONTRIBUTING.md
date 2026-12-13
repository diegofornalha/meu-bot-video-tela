# Como contribuir

Obrigado por querer melhorar o Vídeo de tela. PR de qualquer pessoa é bem-vinda, inclusive de fork.

## Antes de abrir a PR

1. Rode `sh ferramentas/checar.sh`. Tem de terminar em `erros: 0`. Ele não mexe no seu Estúdio: a instalação de teste
   usa uma porta livre e uma pasta temporária.
2. Mudança que chega a quem usa sobe a `versao` no `modulos.json` e ganha a seção da mesma versão no topo do
   `CHANGELOG.md`, em linguagem de quem usa: `z` para correção, `y` para coisa nova, `x` para o que quebra dado ou uso
   antigo.
3. Teste à mão numa porta de teste (veja "Rodar pelo terminal" no README) e, se mudou a gravação ou a edição, grave um passo a passo curto.

## As regras do módulo

- A página só escuta em `127.0.0.1` e, com `MODULO_PAGINA_TOKEN`, recusa pedido sem o token. Não carrega nada de fora.
- Os dados ficam em `~/.local/share/meu-bot-video/tela`. Não mude esse caminho: os projetos de quem já usa estão lá.
  O `desinstalar.sh` nunca apaga dados.
- Os scripts rodam em `sh` no macOS e no Linux. Nada de caminho de uma pessoa (`/Users/<nome>`): use variável com padrão.
- Nenhum segredo, token ou dado pessoal no código, nos exemplos ou no histórico.
- O que se baixa de fora (o OpenScreen) tem versão fixa no `modulo-tela/instalar.sh`. Código adaptado de terceiros
  mantém a licença original ao lado (`tela/LICENCA-OPENSCREEN.md`).
- A gravação nunca clica em Sair, Remover, Apagar, Enviar ou Desligar (`tela/olhar.mjs`).
- Texto para quem usa em português do Brasil, curto e sem jargão. Erro de comando externo vira frase para a pessoa.

## Como a PR entra

PR de fork passa pelo workflow **Testes** (só leitura, sem segredos) e quem é do repositório mescla depois de olhar.
PR de quem é do repositório entra sozinha pelo workflow **Entrar**, como descrito no README.

Ao contribuir, você concorda que o seu código seja publicado sob a [licença MIT](LICENSE).
