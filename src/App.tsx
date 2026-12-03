import { useEffect, useRef, useState } from 'react'
import './App.css'
import { convertToAudio, generateCaption, resolveAudioUrl, translate } from './models/api';

type Status = "idle" | "generating" | "translating" | "converting" | "done" | "error";

const LOADING_LABELS: Partial<Record<Status, string>> = {
  generating: "Gerando...",
  translating: "Traduzindo...",
  converting: "Gerando áudio...",
};

function App() {
  const [imgSrc, setImgSrc] = useState("");
  const [caption, setCaption] = useState("<Caption>");
  const [captionPTBR, setCaptionPTBR] = useState("<Legenda>");
  const [audioSrc, setAudioSrc] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const captionAudio = useRef<HTMLAudioElement>(null);

  const isLoading = status === "generating" || status === "translating" || status === "converting";

  async function addCaption() {
    const url = imgSrc.trim();

    if (!url || isLoading) {
      return;
    }

    setError("");
    setCaption("<Caption>");
    setCaptionPTBR("<Legenda>");
    setAudioSrc("");

    let stage: "image" | "translate" | "audio" = "image";

    try {
      setStatus("generating");
      setCaption("Gerando legenda...");
      const captionResult = await generateCaption(url);
      const generated = captionResult[0];

      if (!generated) {
        throw new Error("O modelo não retornou uma legenda.");
      }

      setCaption(generated.generated_text);

      stage = "translate";
      setStatus("translating");
      setCaptionPTBR("Traduzindo legenda...");
      const translationResult = await translate([generated]);
      const translation = translationResult[0];

      if (!translation) {
        throw new Error("O serviço de tradução não retornou texto.");
      }

      setCaptionPTBR(translation.translation_text);

      stage = "audio";
      setStatus("converting");
      const audioResult = await convertToAudio([translation]);
      const audio = audioResult[0];

      if (!audio) {
        throw new Error("O serviço de áudio não retornou um arquivo.");
      }

      setAudioSrc(resolveAudioUrl(audio.url));
      setStatus("done");
    } catch (err) {
      setStatus("error");

      // Preserva o que já deu certo antes da falha.
      if (stage === "image") {
        setCaption("<Caption>");
      }
      if (stage !== "audio") {
        setCaptionPTBR("<Legenda>");
      }

      setError(err instanceof Error ? err.message : "Ocorreu um erro inesperado.");
    }
  }

  useEffect(() => {
    if (captionAudio.current && audioSrc) {
      captionAudio.current.pause();
      captionAudio.current.load();
      void captionAudio.current.play().catch(() => {
        // Alguns navegadores bloqueiam autoplay; o usuário pode dar play manualmente.
      });
    }
  }, [audioSrc]);

  return (
    <>
      <h1>Caption AI Generator</h1>
      <form
        className="url-form"
        onSubmit={(event) => {
          event.preventDefault();
          void addCaption();
        }}
      >
        <input
          type="url"
          value={imgSrc}
          placeholder="https://exemplo.com/imagem.jpg"
          aria-label="URL da imagem"
          onChange={(event) => setImgSrc(event.target.value)}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !imgSrc.trim()}>
          {isLoading ? LOADING_LABELS[status] ?? "Processando..." : "Generate"}
        </button>
      </form>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <div className="captioned-image" aria-busy={isLoading}>
        {imgSrc ? (
          <img src={imgSrc} alt="Imagem enviada" />
        ) : (
          <div className="image-placeholder">
            <span aria-hidden="true">🖼️</span>
            <p>Cole a URL de uma imagem para gerar a legenda</p>
          </div>
        )}
        <span className="caption">{caption}</span>
        <span className="caption caption-ptbr">{captionPTBR}</span>
        {audioSrc && (
          <audio controls ref={captionAudio}>
            <source src={audioSrc} />
          </audio>
        )}
      </div>
    </>
  )
}

export default App
