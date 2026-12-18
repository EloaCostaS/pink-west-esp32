# Pink West — versão display
A versão simplificada apresenta somente o LCD virtual e quatro comandos. A imagem dentro da moldura é sempre um quadro nativo de 128 × 128 pixels (ampliado sem interpolação). Não há painel de métricas, chat visível ou dispositivo falsamente conectado.

## Teste no computador
Extraia o ZIP e abra `index.html` em um navegador. Alimentar, brincar, dormir/acordar e carinho alteram a expressão. Atalhos: A, B, D, C. O progresso básico é local. O modo demonstração não conecta fisicamente a nenhum ESP32 nem a uma IA. Para testar como PWA, sirva a pasta com um servidor local ou HTTPS (por exemplo, `python -m http.server 8000` e http://localhost:8000).

## O mesmo quadro no site e no ESP32
Cada arquivo PNG em `assets/frames/` foi obtido dos exatos valores RGB565 do arquivo correspondente em `esp32/frames/`. Cada frame possui 128×128 pixels, 32768 bytes no formato RGB565 (16 bits por pixel, little-endian, linhas de cima para baixo, pixels da esquerda para a direita). Assim o firmware não tem de redesenhar o personagem ou aproximar o visual. Há dois quadros por estado, intervalo de 520 ms. `esp32/frames.json` lista os arquivos.

O site já troca os quadros pelo nome do estado. O firmware futuro precisa carregar os mesmos quadros em seu sistema de arquivos ou flash e enviá-los ao LCD. A configuração do ST7735S, offsets, rotação, ordem RGB/BGR e inversão de bytes precisa ser conferida no módulo real. Não há pinagem presumida ou firmware compilado nesta versão; a página do produto não pôde ser aberta, portanto foi usada a especificação anterior de 128×128.

## Sincronização futura
A interface visual do LCD é a mesma, mas sincronização em tempo real requer firmware e backend/conexão. Sugestão de protocolo Wi-Fi/WebSocket:
- O ESP32 e o navegador trocam eventos de ação (feed, play, sleep, affection).
- Um serviço decide o estado autoritativo e divulga a mesma mensagem, por exemplo `{"state":"fed","frame":0,"frameMs":520,"seq":42}`.
- Os dois clientes aplicam o mesmo estado e alternam os mesmos dois quadros. O relógio e a sequência podem ser sincronizados para alinhar o instante da animação.
- Eventos de voz/IA poderão comandar os estados listening e talking; já existem arquivos visuais para ambos.
Os estados existentes são happy, fed, excited, sleeping, hungry, sad, affection, listening e talking.

## Arquivos
- index.html + css/style.css: interface mínima (a moldura está apenas no navegador).
- js/app.js: controle local de estados, ações, carregamento de quadros.
- assets/frames: imagens para o app.
- esp32/frames: as mesmas imagens em RGB565 para o LCD.
- tools/art.js e tools/generate-frames.cjs: fontes do desenho e processo de exportação (requer Node.js e pacote @napi-rs/canvas para regenerar).
