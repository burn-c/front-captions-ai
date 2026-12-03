import ImageCaptioner, { type Caption } from "./ImageCaptioner";
import {
    getProxiedImageUrl,
    resolveAudioUrl,
    TRANSLATE_URL,
    TTS_URL,
} from "../config";

export type TranslationResult = { translation_text: string };
export type AudioResult = { url: string };

export class ApiError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ApiError";
    }
}

async function postJson<T>(
    url: string,
    text: string,
    failureMessage: string
): Promise<T> {
    let response: Response;

    try {
        response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });
    } catch {
        throw new ApiError(
            `${failureMessage} Verifique se o serviço está rodando e se o CORS está liberado.`
        );
    }

    if (!response.ok) {
        throw new ApiError(`${failureMessage} (HTTP ${response.status})`);
    }

    try {
        return (await response.json()) as T;
    } catch {
        throw new ApiError(`${failureMessage} A resposta não é um JSON válido.`);
    }
}

async function generateCaption(imgSrc: string): Promise<Caption[]> {
    try {
        return await ImageCaptioner.generateCaption(imgSrc);
    } catch {
        const proxiedUrl = getProxiedImageUrl(imgSrc);

        if (proxiedUrl) {
            try {
                return await ImageCaptioner.generateCaption(proxiedUrl);
            } catch {
                // Cai no erro amigável abaixo.
            }
        }

        throw new ApiError(
            "Não foi possível carregar a imagem. Verifique se a URL é válida e se o site permite CORS." +
            (proxiedUrl ? " O proxy de imagem também falhou." : "")
        );
    }
}

async function translate(captionENG: Caption[]): Promise<TranslationResult[]> {
    const text = captionENG[0]?.generated_text;

    if (!text) {
        throw new ApiError("Nenhuma legenda foi gerada para traduzir.");
    }

    return postJson<TranslationResult[]>(
        TRANSLATE_URL,
        text,
        "Não foi possível traduzir a legenda."
    );
}

async function convertToAudio(
    captionPTBR: TranslationResult[]
): Promise<AudioResult[]> {
    const text = captionPTBR[0]?.translation_text;

    if (!text) {
        throw new ApiError("Nenhum texto traduzido foi gerado para o áudio.");
    }

    return postJson<AudioResult[]>(
        TTS_URL,
        text,
        "Não foi possível gerar o áudio."
    );
}

export { generateCaption, translate, convertToAudio, resolveAudioUrl };
