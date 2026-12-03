# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e este projeto segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Alterado

- Endpoints padrão de tradução e TTS passam para `3001` e `5001`, alinhados
  com as novas portas dos servidores e sem conflito com a porta `5000`
  (AirPlay no macOS).

## [0.1.0] - 2026-12-02

Primeira versão funcional do front-end do Caption AI.

### Adicionado

- Pipeline de image-to-text executado no navegador com Transformers.js
  (`Xenova/vit-gpt2-image-captioning`, quantizado em `q8`), com carregamento
  lazy e cache do modelo.
- Geração de legenda em inglês a partir da URL de uma imagem.
- Integração com o serviço de tradução EN → PT-BR.
- Integração com o serviço de text-to-speech e player de áudio com reprodução
  automática.
- Estados de carregamento por etapa ("Gerando legenda...", "Traduzindo
  legenda...", "Gerando áudio...").
- Mensagens de erro amigáveis para falhas de CORS, serviços offline, respostas
  HTTP inválidas e JSON malformado.
- Preservação de resultados parciais quando uma etapa posterior falha.
- Configuração dos endpoints via variáveis de ambiente (`VITE_TRANSLATE_URL`,
  `VITE_TTS_URL`, `VITE_AUDIO_BASE_URL`).
- Fallback opcional de carregamento de imagem por proxy CORS
  (`VITE_IMAGE_PROXY_URL`).
- Tema dark responsivo com estados de foco, hover e layout para mobile.
- Estado vazio para quando nenhuma imagem foi informada.
- Documentação do projeto (`README.md`) e arquivo `.env.example`.

### Corrigido

- Erros de tipagem no pipeline do Transformers.js, nos estados do React e nas
  chamadas da API.
- Interface travada em mensagens de carregamento quando uma requisição falhava.
- Avisos no console causados por atributos `src` vazios na imagem e no áudio.
- Rejeição não tratada quando o navegador bloqueia o autoplay do áudio.
- Erros silenciosos em respostas HTTP não-OK e respostas vazias dos serviços.

### Segurança

- Arquivos `.env` passaram a ser ignorados pelo Git, mantendo apenas o
  `.env.example` versionado.
