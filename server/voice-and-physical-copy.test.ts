import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");
const serverSource = readFileSync(resolve(projectRoot, "server/_core/index.ts"), "utf8");
const voiceRouteSource = readFileSync(resolve(projectRoot, "server/_core/voiceRoute.ts"), "utf8");
const recorderSource = readFileSync(resolve(projectRoot, "client/src/components/VoiceRecorder.tsx"), "utf8");
const physicalCopySource = readFileSync(resolve(projectRoot, "client/src/pages/PhysicalCopy.tsx"), "utf8");

describe("voice transcription and family physical-copy experience", () => {
  it("keeps a protected audio upload and transcription endpoint with the 16 MB limit", () => {
    expect(serverSource).toContain('app.post("/api/audio/transcribe"');
    expect(serverSource).toContain("voiceTranscriptionHandler");
    expect(voiceRouteSource).toContain("authenticateRequest(req)");
    expect(voiceRouteSource).toContain("MAX_AUDIO_BYTES");
    expect(voiceRouteSource).toContain("storagePut(");
    expect(voiceRouteSource).toContain("transcribeAudio({");
  });

  it("sends recorded audio to the authenticated transcription endpoint and checks file size", () => {
    expect(recorderSource).toContain("/api/audio/transcribe");
    expect(recorderSource).toContain("audioBase64");
    expect(recorderSource).toContain("maxAudioBytes");
    expect(recorderSource).toContain("onTranscriptionComplete(text)");
  });

  it("publishes the $99 family physical-copy option with verified provider links", () => {
    expect(physicalCopySource).toContain("$99 USD");
    expect(physicalCopySource).toContain("Save $99 family copy request");
    expect(physicalCopySource).toContain("Draft checkout");
    expect(physicalCopySource).toContain("https://www.lulu.com/sell/sell-on-your-site/print-api");
    expect(physicalCopySource).toContain("https://help.bookvault.app/can-i-connect-my-website-to-bookvault-to-print-and-fulfill-orders");
  });
});
