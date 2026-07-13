import type { Axios } from "axios";
import { z } from "zod";
import { createApiResponseSchema } from "../validators/api.schema";

const PresignResponseSchema = z.object({
  uploadUrl: z.string().url(),
  key: z.string(),
  fileUrl: z.string().url(),
});

export class Uploads {
  constructor(private readonly axios: Axios) {}

  async uploadFile(file: File, folder: string = "documents"): Promise<string> {
    const presignRes = await this.axios.post("/uploads/presign", {
      fileName: file.name,
      contentType: file.type || "application/pdf",
      folder,
    });

    const { uploadUrl, fileUrl } = createApiResponseSchema(PresignResponseSchema).parse(presignRes.data).data;

    await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type || "application/pdf" },
      body: file,
    });

    return fileUrl;
  }
}
