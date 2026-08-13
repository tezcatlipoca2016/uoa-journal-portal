import type { Request, RequestHandler, Response } from "express";
import { storageGetSignedUrl, storagePut } from "../storage";
import { sdk } from "./sdk";
import { transcribeAudio } from "./voiceTranscription";

export const MAX_AUDIO_BYTES = 16 * 1024 * 1024;

type VoiceUser = { id: number };

type VoiceRouteDependencies = {
  authenticateRequest: (req: Request) => Promise<VoiceUser>;
  storagePut: typeof storagePut;
  storageGetSignedUrl: typeof storageGetSignedUrl;
  transcribeAudio: typeof transcribeAudio;
};

const defaultDependencies: VoiceRouteDependencies = {
  authenticateRequest: sdk.authenticateRequest.bind(sdk),
  storagePut,
  storageGetSignedUrl,
  transcribeAudio,
};

function normaliseAudioMimeType(value: unknown): string {
  const mimeType = typeof value === "string" ? value.split(";")[0].trim() : "";
  return ["audio/webm", "audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/m4a", "audio/mp4"].includes(mimeType)
    ? mimeType
    : "audio/webm";
}

function audioExtension(mimeType: string): string {
  const extensions: Record<string, string> = {
    "audio/webm": "webm",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
    "audio/m4a": "m4a",
    "audio/mp4": "m4a",
  };
  return extensions[mimeType] ?? "webm";
}

function sendJson(res: Response, status: number, body: Record<string, unknown>) {
  res.status(status).json(body);
}

export function createVoiceTranscriptionHandler(
  dependencies: VoiceRouteDependencies = defaultDependencies,
): RequestHandler {
  return async (req, res) => {
    let user: VoiceUser;
    try {
      user = await dependencies.authenticateRequest(req);
    } catch {
      sendJson(res, 401, { error: "Please sign in before transcribing a recording" });
      return;
    }

    const { audioBase64, mimeType, language } = req.body ?? {};
    if (typeof audioBase64 !== "string" || audioBase64.length === 0) {
      sendJson(res, 400, { error: "Audio data is required" });
      return;
    }

    const encodedAudio = audioBase64.replace(/^data:[^;]+;base64,/, "");
    const audioBuffer = Buffer.from(encodedAudio, "base64");
    if (audioBuffer.length === 0 || audioBuffer.length > MAX_AUDIO_BYTES) {
      sendJson(res, 413, { error: "Audio must be between 1 byte and 16 MB" });
      return;
    }

    const verifiedMimeType = normaliseAudioMimeType(mimeType);
    try {
      const { key } = await dependencies.storagePut(
        `voice-recordings/${user.id}/${Date.now()}.${audioExtension(verifiedMimeType)}`,
        audioBuffer,
        verifiedMimeType,
      );
      const audioUrl = await dependencies.storageGetSignedUrl(key);
      const result = await dependencies.transcribeAudio({
        audioUrl,
        language: typeof language === "string" ? language : undefined,
        prompt: "Transcribe this student journal voice entry clearly and faithfully.",
      });

      if ("error" in result) {
        const status = result.code === "FILE_TOO_LARGE" ? 413 : result.code === "INVALID_FORMAT" ? 422 : 502;
        sendJson(res, status, { error: result.error });
        return;
      }

      sendJson(res, 200, {
        text: result.text,
        language: result.language,
        duration: result.duration,
      });
    } catch (error) {
      console.error("[Voice] Storage or transcription pipeline failed", error);
      sendJson(res, 502, { error: "Voice transcription is temporarily unavailable. Please try again." });
    }
  };
}

export const voiceTranscriptionHandler = createVoiceTranscriptionHandler();
