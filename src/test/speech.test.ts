import { describe, expect, it } from "vitest";

import { chooseVoices } from "@/lib/speech";

const v = (name: string, lang = "en-US", localService = true) =>
  ({ name, lang, localService, default: false, voiceURI: name }) as SpeechSynthesisVoice;

describe("chooseVoices", () => {
  it("prefers neural voices on Edge", () => {
    const r = chooseVoices([
      v("Microsoft David - English (United States)"),
      v("Microsoft Zira - English (United States)"),
      v("Microsoft Guy Online (Natural) - English (United States)", "en-US", false),
      v("Microsoft Aria Online (Natural) - English (United States)", "en-US", false),
    ]);
    expect(r.a?.name).toMatch(/Aria/);
    expect(r.b?.name).toMatch(/Guy/);
  });

  it("uses Google UK Male instead of robotic David on Chrome/Windows", () => {
    const r = chooseVoices([
      v("Microsoft David - English (United States)"),
      v("Google US English"),
      v("Google UK English Female", "en-GB"),
      v("Google UK English Male", "en-GB"),
    ]);
    expect(r.a?.name).toBe("Google US English");
    expect(r.b?.name).toBe("Google UK English Male");
  });

  it("skips novelty voices on Apple and falls back to speaker A", () => {
    const r = chooseVoices([
      v("Fred"),
      v("Grandpa (English (US))"),
      v("Rocko (English (US))"),
      v("Samantha"),
    ]);
    expect(r.a?.name).toBe("Samantha");
    expect(r.b?.name).toBe("Samantha");
  });

  it("picks Daniel/Alex on Apple when available", () => {
    const r = chooseVoices([v("Samantha"), v("Daniel", "en-GB"), v("Albert")]);
    expect(r.b?.name).toBe("Daniel");
  });

  it("handles no English voices", () => {
    expect(chooseVoices([v("Linh", "vi-VN")])).toEqual({});
  });
});
