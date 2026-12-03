import { pipeline, type ImageToTextPipeline } from "@huggingface/transformers"

export type Caption = { generated_text: string };

export default class ImageCaptioner {
    static captioner: ImageToTextPipeline | null = null;

    static async getCaptioner(): Promise<ImageToTextPipeline> {
        if(this.captioner === null) {
            this.captioner = await pipeline(
                "image-to-text",
                "Xenova/vit-gpt2-image-captioning",
                {dtype: "q8"}
            );
        }
        return this.captioner;
    }

    static async generateCaption(imgSrc: string): Promise<Caption[]> {
        const captioner = await this.getCaptioner();
        return captioner(imgSrc, {
            do_sample: true
        });
    }
}
