import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { createVoiceTranscriptionHandler, MAX_AUDIO_BYTES } from "./voiceRoute";

function createResponseRecorder() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  } as unknown as Response;
  vi.mocked(response.status).mockReturnValue(response);
  vi.mocked(response.json).mockReturnValue(response);
  return response;
}

function createDependencies(overrides: Partial<Parameters<typeof createVoiceTranscriptionHandler>[0]> = {}) {
  return {
    authenticateRequest: vi.fn().mockResolvedValue({ id: 42 }),
    storagePut: vi.fn().mockResolvedValue({ key: "voice-recordings/42/test.webm", url: "/manus-storage/test.webm" }),
    storageGetSignedUrl: vi.fn().mockResolvedValue("https://storage.example.com/test.webm"),
    transcribeAudio: vi.fn().mockResolvedValue({ task: "transcribe", language: "en", duration: 1.2, text: "Hello journal", segments: [] }),
    ...overrides,
  };
}

describe("voiceTranscriptionHandler", () => {
  it("returns 401 without a valid signed-in user", async () => {
    const dependencies = createDependencies({ authenticateRequest: vi.fn().mockRejectedValue(new Error("No session")) });
    const response = createResponseRecorder();
    await createVoiceTranscriptionHandler(dependencies as any)({ body: { audioBase64: "AQ==" } } as Request, response, vi.fn());
    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({ error: "Please sign in before transcribing a recording" });
  });

  it("rejects audio larger than 16 MB before storage", async () => {
    const dependencies = createDependencies();
    const response = createResponseRecorder();
    const tooLargeAudio = Buffer.alloc(MAX_AUDIO_BYTES + 1).toString("base64");
    await createVoiceTranscriptionHandler(dependencies as any)({ body: { audioBase64: tooLargeAudio } } as Request, response, vi.fn());
    expect(response.status).toHaveBeenCalledWith(413);
    expect(dependencies.storagePut).not.toHaveBeenCalled();
  });

  it("uploads authenticated audio, requests transcription, and returns text", async () => {
    const dependencies = createDependencies();
    const response = createResponseRecorder();
    await createVoiceTranscriptionHandler(dependencies as any)({
      body: { audioBase64: Buffer.from("test-audio").toString("base64"), mimeType: "audio/webm", language: "en" },
    } as Request, response, vi.fn());
    expect(dependencies.storagePut).toHaveBeenCalledOnce();
    expect(dependencies.transcribeAudio).toHaveBeenCalledWith(expect.objectContaining({ language: "en" }));
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ text: "Hello journal", language: "en", duration: 1.2 });
  });

  it("returns 502 when the storage pipeline fails", async () => {
    const dependencies = createDependencies({ storagePut: vi.fn().mockRejectedValue(new Error("Storage unavailable")) });
    const response = createResponseRecorder();
    await createVoiceTranscriptionHandler(dependencies as any)({ body: { audioBase64: "AQ==" } } as Request, response, vi.fn());
    expect(response.status).toHaveBeenCalledWith(502);
    expect(response.json).toHaveBeenCalledWith({ error: "Voice transcription is temporarily unavailable. Please try again." });
  });
});
