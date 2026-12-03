const env = import.meta.env;

export const TRANSLATE_URL =
  env.VITE_TRANSLATE_URL?.trim() || "http://localhost:3001/translate";

export const TTS_URL =
  env.VITE_TTS_URL?.trim() || "http://127.0.0.1:5001/text_to_audio";

export const AUDIO_BASE_URL =
  env.VITE_AUDIO_BASE_URL?.trim() || "http://localhost:5001";

const IMAGE_PROXY_URL = env.VITE_IMAGE_PROXY_URL?.trim() || "";

/**
 * Monta a URL final do áudio. Aceita tanto uma URL absoluta quanto
 * o caminho relativo devolvido pelo serviço de TTS.
 */
export function resolveAudioUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${AUDIO_BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

/**
 * Devolve a URL da imagem passando pelo proxy configurado, ou `null`
 * quando nenhum proxy foi definido. O template pode usar `{url}`
 * (por exemplo: `http://localhost:8000/proxy?url={url}`).
 */
export function getProxiedImageUrl(url: string): string | null {
  if (!IMAGE_PROXY_URL) {
    return null;
  }

  const encoded = encodeURIComponent(url);

  if (IMAGE_PROXY_URL.includes("{url}")) {
    return IMAGE_PROXY_URL.replace("{url}", encoded);
  }

  return `${IMAGE_PROXY_URL.replace(/\/$/, "")}/${encoded}`;
}
