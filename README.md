<h1 align="center">🎬 Caption AI</h1>

<h3 align="center">
Da imagem à legenda — e da legenda à voz, em segundos.
</h3>
<h5 align="center">
  Feito com React | TypeScript | Vite | Transformers.js
</h5>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0b0e14">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Transformers.js" src="https://img.shields.io/badge/Transformers.js-4-FFD21E?logo=huggingface&logoColor=0b0e14">
  <img alt="Version" src="https://img.shields.io/badge/version-0.1.0-10B981">
  <a href="https://www.linkedin.com/in/carlosoliveiradev/">
    <img alt="Made by Carlos Oliveira" src="https://img.shields.io/badge/made%20by-carlos%20oliveira-10B981">
  </a>
</p>

<p align="center">
  <a href="#-sobre">Sobre</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-ecossistema-caption-ai">Ecossistema</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-funcionalidades">Funcionalidades</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-como-funciona">Como funciona</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-como-executar">Como executar</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-tecnologias">Tecnologias</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-changelog">Changelog</a>
</p>

---

## 💡 Sobre

**Caption AI** é uma aplicação web que transforma qualquer imagem em uma legenda — em inglês e em português — e ainda narra o resultado em áudio.

Você cola a URL de uma imagem, e a aplicação executa o pipeline completo:

1. Gera uma legenda descritiva usando um modelo de **image-to-text** rodando **direto no navegador**;
2. Traduz a legenda para **PT-BR** com um serviço de tradução;
3. Converte o texto traduzido em **áudio** com um serviço de text-to-speech;
4. Reproduz o áudio automaticamente no player.

A ideia é ser um playground completo de IA multimodal no front-end: **sem proxy, a imagem nunca sai do seu navegador** — apenas o texto da legenda é enviado aos serviços auxiliares de tradução e TTS. Se o proxy opcional de imagem (`VITE_IMAGE_PROXY_URL`) estiver configurado, a URL da imagem também passa por ele.

## 🌐 Ecossistema Caption AI

O projeto completo é dividido em três repositórios independentes:

| Repositório | Responsabilidade | Porta | Stack |
|---|---|---|---|
| [`front-captions-ai`](https://github.com/burn-c/front-captions-ai) **· este repositório** | Interface web e legenda da imagem (image-to-text no navegador) | `5173` | React · TypeScript · Vite · Transformers.js |
| [`server-captions-ai`](https://github.com/burn-c/server-captions-ai) | Tradução EN → PT-BR | `3001` | Node.js · Express · Transformers.js |
| [`server-audio-captions-ai`](https://github.com/burn-c/server-audio-captions-ai) | Text-to-speech (narração) | `5001` | Python · Flask · Bark |

```text
front-captions-ai (:5173)  ──texto EN──▶  server-captions-ai (:3001)
        ▲                                          │
        │                                   texto PT-BR
        │                                          ▼
        └──────── WAV ◀──  server-audio-captions-ai (:5001)
```

> Cada repositório roda sozinho, mas o fluxo completo (imagem → legenda → tradução →
> áudio) precisa dos três serviços no ar. Veja
> [Rodando o ecossistema completo](#rodando-o-ecossistema-completo-3-serviços).

## 🧭 Portas do ecossistema

Os três projetos usam portas fixas para não conflitarem entre si:

| Projeto | Porta padrão |
|---|---|
| `front-captions-ai` (este) | `5173` |
| `server-captions-ai` (tradução) | `3001` |
| `server-audio-captions-ai` (TTS) | `5001` |

> A porta `5000` é evitada de propósito: no macOS ela é ocupada pelo **AirPlay Receiver**.

## 🔥 Funcionalidades

- 🖼️ **Legenda automática** - Descreve o conteúdo da imagem em inglês
- 🌐 **Tradução PT-BR** - Legenda traduzida para português
- 🔊 **Narração em áudio** - Text-to-speech com player integrado
- ⚡ **IA no navegador** - Modelo executado via Transformers.js (WASM), sem backend de visão
- ⏳ **Feedback de progresso** - Estados de "Gerando legenda..." e "Traduzindo legenda..."
- 🛟 **Tratamento de erros** - Mensagens claras para falhas de CORS, serviços offline e respostas inválidas
- 🎨 **UI dark** - Tema escuro com acentos roxo/ciano e layout responsivo
- ♿ **Acessibilidade** - Respeita `prefers-reduced-motion` e usa `alt` nas imagens

## 🧠 Como funciona

```text
URL da imagem
      │
      ▼
┌─────────────────────────────┐
│ Transformers.js (no browser)│  pipeline("image-to-text")
│ Xenova/vit-gpt2-... (q8)    │
└──────────────┬──────────────┘
               │ "a cat sitting on a couch"
               ▼
┌─────────────────────────────┐
│ POST localhost:3001/translate│
└──────────────┬──────────────┘
               │ "um gato sentado em um sofá"
               ▼
┌─────────────────────────────┐
│ POST 127.0.0.1:5001/          │
│      text_to_audio            │
└──────────────┬──────────────┘
               │ { url: "/audio/xyz.wav" }
               ▼
     http://localhost:5001 + url
               │
               ▼
         🎧 <audio> player
```

O modelo é carregado de forma **lazy** e fica em cache na classe `ImageCaptioner`: a primeira geração baixa os pesos (uma única vez), as próximas são instantâneas.

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) **20.19+** (ou 22.12+)
- [pnpm](https://pnpm.io/) (recomendado — o projeto usa `pnpm-lock.yaml`)
- Para o fluxo completo: os dois serviços auxiliares rodando (veja [Rodando o ecossistema completo](#rodando-o-ecossistema-completo-3-serviços))

### Rodando o ecossistema completo (3 serviços)

O jeito mais simples é clonar os três repositórios lado a lado:

```bash
mkdir captions-ai && cd captions-ai
git clone https://github.com/burn-c/front-captions-ai.git
git clone https://github.com/burn-c/server-captions-ai.git
git clone https://github.com/burn-c/server-audio-captions-ai.git
```

Depois, em **três terminais separados**:

#### 1) Tradução — `server-captions-ai` (`:3001`)

```bash
cd server-captions-ai
pnpm install
cp .env.example .env
pnpm dev
```

#### 2) Áudio — `server-audio-captions-ai` (`:5001`)

```bash
cd server-audio-captions-ai
uv sync
cp .env.example .env
uv run server-audio-captions-ai
```

#### 3) Front-end — `front-captions-ai` (`:5173`, este repositório)

```bash
cd front-captions-ai
pnpm install
cp .env.example .env
pnpm dev
```

Abra [http://localhost:5173](http://localhost:5173), cole a URL de uma imagem e clique em **Generate**.

#### Verificação rápida

```bash
# Backends no ar?
curl -s http://localhost:3001/health
curl -s http://localhost:5001/health

# Tradução respondendo?
curl -s -X POST http://localhost:3001/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"a cat sitting on a couch"}'
```

> Os backends baixam os pesos dos modelos na primeira chamada (tradução ~450 MB,
> áudio ~2 GB) e depois ficam em cache. Os dois também podem subir via Docker com
> `docker compose up --build` dentro de cada pasta.

### Rodando apenas este serviço

1. Clone o repositório:

```bash
git clone https://github.com/burn-c/front-captions-ai.git
cd front-captions-ai
```

2. Instale as dependências:

```bash
pnpm install
```

3. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

4. Suba os backends de tradução e TTS (veja a seção abaixo).

5. Execute o servidor de desenvolvimento:

```bash
pnpm dev
```

6. Abra [http://localhost:5173](http://localhost:5173) no navegador, cole a URL de uma imagem e clique em **Generate**.

> Na primeira execução, o download do modelo pode levar alguns segundos. Ele fica em cache para as próximas.

## ⚙️ Variáveis de ambiente

Ajuste o `.env` criado no passo 3 conforme necessário:

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_TRANSLATE_URL` | `http://localhost:3001/translate` | Endpoint de tradução EN → PT-BR |
| `VITE_TTS_URL` | `http://127.0.0.1:5001/text_to_audio` | Endpoint de text-to-speech |
| `VITE_AUDIO_BASE_URL` | `http://localhost:5001` | Base para montar a URL final do áudio |
| `VITE_IMAGE_PROXY_URL` | _(vazio)_ | Opcional: proxy de imagem com CORS. Use `{url}` como placeholder (ex.: `http://localhost:8000/image-proxy?url={url}`) |

Sem `VITE_IMAGE_PROXY_URL`, imagens de sites que não enviam `Access-Control-Allow-Origin` não podem ser processadas (o Transformers.js baixa a imagem via `fetch`). Com o proxy configurado, a aplicação tenta a URL original e, se falhar, repete a requisição pelo proxy.

## 🔌 Backends necessários

O front-end não implementa tradução nem TTS: ele consome dois serviços HTTP locais.

| Serviço | Endpoint padrão | Corpo da requisição | Resposta esperada |
|---|---|---|---|
| Tradução | `POST $VITE_TRANSLATE_URL` | `{ "text": "a cat..." }` | `[{ "translation_text": "um gato..." }]` |
| Text-to-speech | `POST $VITE_TTS_URL` | `{ "text": "um gato..." }` | `[{ "url": "/audio/xyz.wav" }]` |

O áudio retornado é servido em `$VITE_AUDIO_BASE_URL` + `url`.

### Exemplos

```bash
# Tradução
curl -X POST http://localhost:3001/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"a cat sitting on a couch"}'

# Text-to-speech
curl -X POST http://127.0.0.1:5001/text_to_audio \
  -H "Content-Type: application/json" \
  -d '{"text":"um gato sentado em um sofá"}'
```

> ⚠️ Os serviços precisam liberar **CORS** para a origem do front-end (ex.: `http://localhost:5173`).

## 🛠 Tecnologias

- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Transformers.js](https://huggingface.co/docs/transformers.js) (`Xenova/vit-gpt2-image-captioning`, quantizado `q8`)
- [ESLint](https://eslint.org/)
- CSS puro com variáveis de tema (sem framework de estilos)

## 📁 Estrutura do projeto

```text
.
├── .env.example
├── CHANGELOG.md
├── public/
│   └── favicon.svg
└── src/
    ├── App.tsx                 # Tela principal e orquestração do fluxo
    ├── App.css                 # Tema dark e estilos da aplicação
    ├── config.ts               # Endpoints e resolução de URLs via env
    ├── index.css               # Reset/estilos globais do template
    ├── main.tsx                # Bootstrap do React
    ├── vite-env.d.ts           # Tipagem das variáveis VITE_*
    └── models/
        ├── ImageCaptioner.ts   # Pipeline image-to-text (singleton lazy)
        └── api.ts              # Chamadas aos backends de tradução e TTS
```

> O `.env` é local e ignorado pelo Git; o `.env.example` é o modelo versionado.

## 📜 Scripts

| Comando | Descrição |
|---|---|
| `pnpm dev` | Inicia o servidor de desenvolvimento |
| `pnpm build` | Type-check (`tsc -b`) + build de produção |
| `pnpm preview` | Serve o build de produção localmente |
| `pnpm lint` | Executa o ESLint |

## 📝 Changelog

O histórico de mudanças está documentado em [CHANGELOG.md](./CHANGELOG.md). A versão atual é **0.1.0**.

## ⚠️ Observações e limitações

- **CORS**: a imagem precisa ser acessível pelo navegador (o modelo a baixa no client). URLs que bloqueiam CORS não funcionam sem um proxy configurado em `VITE_IMAGE_PROXY_URL`.
- **Autoplay**: alguns navegadores podem bloquear a reprodução automática do áudio mesmo após o clique.
- **Modelo local**: o download inicial dos pesos é feito via Hugging Face e pode demorar em conexões lentas.
- **Desempenho**: a inferência roda em WASM/CPU. WebGPU pode ser habilitado para acelerar em dispositivos compatíveis.

---

**Nota:** este projeto é um playground de IA multimodal no front-end. O fluxo completo depende dos serviços locais de tradução e text-to-speech descritos acima.

Made with 🔥 by Carlos Oliveira (BurN) - [My linkedin!](https://www.linkedin.com/in/carlosoliveiradev/)
