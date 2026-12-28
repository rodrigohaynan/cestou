# Cestou!

Basquete infantil em português, irmão do Golaço!: monte o time, escolha a quadra e jogue contra o robô ou com um amigo. Um só código em `src/`, juntado em `public/index.html` por `build.mjs`.

## Jogar
- **Contra o robô, dois no mesmo aparelho, Copa e Desafio dos 3:** funcionam sem internet. `avulso/cestou.html` abre direto no navegador.
- **Amigo online:** publique no Netlify. A sala tem código de 5 letras, link e QR. Durante o jogo os aparelhos conversam direto (WebRTC); o servidor só apresenta um ao outro.
- **Amigo no Wi-Fi, sem internet:** `npm start` em um computador e abra o endereço mostrado nos dois aparelhos.

## Publicar
Netlify lê o `netlify.toml` (comando `npm run build`, pasta `public`, funções em `netlify/functions`). Salas ficam no Netlify Blobs (`cestou-salas-v1`) e expiram em 2 horas. O endereço do site usado pelo app Android está em `SITE`, em `src/net.js`: ajuste depois de criar o site.

Para redes que bloqueiam conexão direta, crie a variável `ICE_SERVERS` com um servidor TURN: `[{"urls":"turn:...","username":"...","credential":"..."}]`.

## Android
Cada envio ao `main` gera o APK no ramo `apk`. A versão 1.0.0 abriu e jogou no emulador (Android 14). A assinatura usa os segredos `CESTOU_KEYSTORE_B64` e `CESTOU_KEYSTORE_PASSWORD`.

## Segurança para crianças
Sem conversa livre: só frases prontas. Nomes passam por filtro de palavrões no aparelho e no servidor. Sem anúncios, compras, cadastro ou coleta de dados.

## Testes
`npm test` simula partidas inteiras em todas as quadras e testa as salas.

Fontes Titan One e Baloo 2 (SIL OFL 1.1). QR Code Generator de Kazuhiko Arase (MIT).
