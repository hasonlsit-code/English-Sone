import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { allLessons, getLesson } from "@/data/curriculum";
import { alignSpeech } from "@/lib/curriculum";
import {
  echoDelay,
  lessonConversation,
  useDialogueAudio,
  useDictation,
} from "@/lib/dialogue-practice";
import {
  aggregateDialogueReport,
  buildLocalSpeakingEvaluation,
  sanitizeSpeakingEvalResponse,
} from "@/lib/speaking-eval";
import { speak, stopSpeaking } from "@/lib/speech";
import { startWebAudioCapture } from "@/lib/web-voice";
import { listenOnce } from "@/lib/listen";

const lesson = getLesson("core-u1-l1")!.lesson;
const dialogue = lesson.dialogue;
afterEach(() => {
  stopSpeaking();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("dialogue listening", () => {
  it("starts at the first line, ignores old callbacks and stops repeat on cleanup", () => {
    vi.useFakeTimers();
    const say = vi.fn((_text: string, _speed: number, _options: { onEnd: () => void }) => {});
    const { result, unmount } = renderHook(() => useDialogueAudio(dialogue, say, vi.fn()));
    act(() => result.current.play());
    expect(say.mock.calls[0]?.[0]).toBe(dialogue.lines[0]![1]);
    act(() => result.current.changeRate(0.65));
    expect(say.mock.calls[1]?.[1]).toBe(0.65);
    act(() => {
      say.mock.calls[0]![2].onEnd();
      vi.advanceTimersByTime(1000);
    });
    expect(say).toHaveBeenCalledTimes(2);
    act(() => {
      say.mock.calls[1]![2].onEnd();
      vi.advanceTimersByTime(351);
    });
    expect(result.current.index).toBe(1);
    act(() => result.current.play(1, "repeat"));
    const end = say.mock.calls.at(-1)![2].onEnd;
    act(() => {
      end();
      vi.advanceTimersByTime(1151);
    });
    expect(result.current.index).toBe(1);
    unmount();
    end();
    vi.advanceTimersByTime(2000);
    expect(say).toHaveBeenCalledTimes(5);
  });
  it("models before the learner speaks, with more time for longer lines", () => {
    vi.useFakeTimers();
    let end = () => {};
    const { result } = renderHook(() =>
      useDialogueAudio(
        dialogue,
        (_text, _rate, opts) => {
          end = opts.onEnd;
        },
        vi.fn(),
      ),
    );
    act(() => result.current.play(1, "echo"));
    expect(result.current.phase).toBe("playing");
    act(() => end());
    expect(result.current.phase).toBe("echo");
    expect(echoDelay("one two three four five six", 0.65)).toBeGreaterThan(echoDelay("hello", 1));
    act(() => {
      result.current.stop();
      vi.advanceTimersByTime(30000);
    });
    expect(result.current.phase).toBe("idle");
  });
  it("never treats an interruption or a failed utterance as completed", () => {
    const utterances: SpeechSynthesisUtterance[] = [];
    vi.stubGlobal("speechSynthesis", {
      speak: (u: SpeechSynthesisUtterance) => utterances.push(u),
      cancel: vi.fn(),
      getVoices: () => [],
    });
    vi.stubGlobal("SpeechSynthesisUtterance", class {});
    const onEnd = vi.fn(),
      onError = vi.fn(),
      onCancel = vi.fn();
    speak("First", 1, { onEnd, onCancel });
    speak("Second", 1, { onEnd, onError });
    utterances[0]!.onend?.({} as SpeechSynthesisEvent);
    utterances[1]!.onerror?.({ error: "synthesis-failed" } as SpeechSynthesisErrorEvent);
    utterances[1]!.onend?.({} as SpeechSynthesisEvent);
    expect(onEnd).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onError).toHaveBeenCalledOnce();
  });
  it("uses authored missions and a dialogue opening for all other lessons", () => {
    for (const l of allLessons()) {
      const sc = lessonConversation(l);
      expect(sc.openingEn).toBeTruthy();
      expect(sc.scenario).toBeTruthy();
      if (l.aiMission) expect(sc.openingEn).toBe(l.aiMission.openingEn);
      else expect(l.dialogue.lines.some((line) => line[1] === sc.openingEn)).toBe(true);
    }
  });
});

describe("dictation and feedback", () => {
  it("rejects incomplete scores without inventing a passing result", () => {
    const result = sanitizeSpeakingEvalResponse(
      { transcript: "Hi", overallScore: 98, scores: { accuracy: 90 } },
      { mode: "audio", targetEn: "Hi" },
    );
    expect(result.silent).toBe(true);
    expect(result.overallScore).toBe(0);
    expect(result.summaryVi).toContain("tiêu chí");
  });
  it("accepts common speech variants and detects insertions", () => {
    expect(alignSpeech("I am OK at two", "I’m okay at 2!").score).toBe(1);
    expect(alignSpeech("I can not come", "I can't come").score).toBe(1);
    const extra = alignSpeech("I would really like coffee", "I'd like coffee");
    expect(extra.score).toBeLessThan(1);
    expect(extra.extra).toEqual(["really"]);
  });
  it("does not award double credit or forget skipped lines", () => {
    const { result } = renderHook(() => useDictation(dialogue));
    act(() => result.current.edit("good morning tom"));
    act(() => {
      result.current.check();
      result.current.check();
    });
    expect(result.current.solved.size).toBe(1);
    act(() => result.current.select(dialogue.lines.length - 1));
    expect(result.current.draft).toBe("");
    expect(result.current.next).toBe(1);
  });
  it("never counts typed or transcript-only matches toward pronunciation", () => {
    const typed = sanitizeSpeakingEvalResponse(
      {
        transcript: "Hi",
        scores: { accuracy: 80, naturalness: 90, pronunciation: 100 },
        issues: [{ category: "intonation", title: "unfounded" }],
      },
      { targetEn: "Hi", mode: "text" },
    );
    expect(typed.issues).toHaveLength(0);
    const local = buildLocalSpeakingEvaluation("Hi", "Hi").evaluation;
    const audio = sanitizeSpeakingEvalResponse(
      {
        transcript: "Hi",
        scores: { pronunciation: 62, accuracy: 81, naturalness: 91, fluency: 70 },
      },
      { targetEn: "Hi", mode: "audio" },
    );
    const report = aggregateDialogueReport(
      [typed, local, audio].map((evaluation, lineIndex) => ({
        lineIndex,
        evaluation,
        targetEn: "Hi",
        targetVi: "Chào",
        firstScore: 70,
        bestScore: 80,
        attempts: 1,
      })),
      3,
    );
    expect(report.audioTurns).toBe(1);
    expect(report.scores.pronunciation).toBe(62);
    expect(report.scores.fluency).toBe(70);
  });
});

describe("microphone lifecycle", () => {
  function device() {
    const stop = vi.fn();
    vi.stubGlobal("navigator", {
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop }] }) },
    });
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal(
      "MediaRecorder",
      class {
        state = "recording";
        start() {}
        stop() {}
      },
    );
    return stop;
  }
  it("releases a late stream when permission arrives after cancellation", async () => {
    const stop = device();
    const c = new AbortController();
    const opening = startWebAudioCapture({ signal: c.signal });
    c.abort();
    await expect(opening).rejects.toThrow(/hủy/);
    expect(stop).toHaveBeenCalledOnce();
  });
  it("releases the stream on constructor and startup failure", async () => {
    const stop = device();
    vi.stubGlobal(
      "MediaRecorder",
      class {
        constructor() {
          throw new Error("unsupported");
        }
      },
    );
    await expect(startWebAudioCapture()).rejects.toThrow();
    vi.stubGlobal(
      "MediaRecorder",
      class {
        start() {
          throw new Error("busy");
        }
      },
    );
    await expect(startWebAudioCapture()).rejects.toThrow();
    expect(stop).toHaveBeenCalledTimes(2);
  });
  it("still limits a recording to 18s without AudioContext", async () => {
    vi.useFakeTimers();
    const stop = device();
    const onAutoStop = vi.fn();
    const cap = await startWebAudioCapture({ onAutoStop });
    vi.advanceTimersByTime(19000);
    expect(onAutoStop).toHaveBeenCalledOnce();
    cap.cancel();
    expect(stop).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
  it("aborts an unresponsive speech recognizer even without an end event", async () => {
    vi.useFakeTimers();
    const abort = vi.fn();
    vi.stubGlobal(
      "SpeechRecognition",
      class {
        start() {}
        abort = abort;
      },
    );
    const request = listenOnce();
    vi.advanceTimersByTime(18001);
    await expect(request.promise).rejects.toThrow("no-speech");
    expect(abort).toHaveBeenCalledOnce();
  });
});
