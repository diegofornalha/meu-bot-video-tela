#!/bin/sh
# Para a página. Nunca apaga os projetos (MEU_BOT_VIDEO_DADOS/tela) nem o OpenScreen.
DADOS=${MODULO_DADOS:-${MEU_BOT_VIDEO_DADOS:-$HOME/.local/share/meu-bot-video}}
PORTA=${PORTA_DE_TESTE:-8867}
PIDF="$DADOS/tela/server.pid"
[ -f "$PIDF" ] && kill "$(cat "$PIDF")" 2>/dev/null || true
rm -f "$PIDF"
kill $(lsof -tiTCP:"$PORTA" -sTCP:LISTEN) 2>/dev/null || true
echo "estudio-de-tela=parado"
