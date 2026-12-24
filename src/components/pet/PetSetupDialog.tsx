import { useEffect, useState } from "react";
import { Check, Loader2, Shuffle, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Pet3DCanvas } from "@/components/three/Pet3DCanvas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  PET_ACCESSORIES,
  PET_AURAS,
  PET_COLORS,
  PET_NAME_MAX_LEN,
  PET_NAME_PRESETS,
  PET_SPECIES,
  dismissPetSetup,
  normalizePetConfig,
  randomPetConfig,
  saveLocalPet,
  type PetConfig,
} from "@/lib/pet";
import { savePrefs, type LearnerPrefs } from "@/lib/preferences";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  mode: "first-time" | "edit";
  uid: string;
  prefs: LearnerPrefs;
  initialPet: PetConfig;
  onClose: () => void;
  onSaved: (pet: PetConfig) => void;
}

export function PetSetupDialog({
  open,
  mode,
  uid,
  prefs,
  initialPet,
  onClose,
  onSaved,
}: Props) {
  const [draft, setDraft] = useState<PetConfig>(initialPet);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setDraft(normalizePetConfig(initialPet));
  }, [open, initialPet]);

  const handleSave = async () => {
    const clean = normalizePetConfig(draft);
    setSaving(true);
    saveLocalPet(uid, clean);
    onSaved(clean);
    try {
      await savePrefs(prefs, { pet: clean, petSetupDone: true });
      toast.success(
        mode === "first-time"
          ? `Chào mừng ${clean.name} đồng hành cùng bạn!`
          : `Đã cập nhật ngoại hình cho ${clean.name}!`,
      );
      onClose();
    } catch (e) {
      toast.error(
        e instanceof Error
          ? `${e.message} (Đã lưu tạm trên thiết bị này)`
          : "Không đồng bộ được lên máy chủ.",
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDismiss = async () => {
    if (mode === "first-time") {
      const clean = normalizePetConfig(initialPet);
      dismissPetSetup(uid);
      saveLocalPet(uid, clean);
      onSaved(clean);
      try {
        await savePrefs(prefs, { pet: prefs.pet ?? clean, petSetupDone: true });
      } catch {
        /* local dismissal already persisted */
      }
    }
    onClose();
  };

  const displayName = draft.name.trim() || "Sona";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && void handleDismiss()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:max-w-3xl sm:p-6">
        <div className="grid gap-5 md:grid-cols-[0.95fr_1.05fr] md:items-start">
          {/* Left: Live Interactive 3D Studio Stage */}
          <div className="flex flex-col items-center rounded-3xl border border-border bg-gradient-to-b from-[#fff3e2] via-[#fae6cc] to-[#f4d7b6] p-4 text-center dark:from-[#3d281e] dark:via-[#2c1f19] dark:to-[#221914]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1 text-[11px] font-extrabold text-primary shadow-xs">
              <Sparkles className="size-3.5" /> Trạm Pet 3D đồng hành
            </span>

            <div className="mt-2 w-full">
              <Pet3DCanvas
                pet={draft}
                mood="happy"
                trackGlobalPointer={false}
                interactive
                className="h-56 w-full sm:h-64"
              />
            </div>

            <div className="rounded-2xl bg-card/90 px-4 py-2 text-xs font-bold text-foreground shadow-xs">
              “Xin chào! Mình là <span className="text-primary">{displayName}</span> — cùng học mỗi
              ngày nha!”
            </div>
            <p className="mt-2 text-[11px] font-medium text-muted-foreground">
              Di chuột để bé nhìn theo · Chạm vào bé để nhảy vui
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-full bg-card/85 font-bold"
              onClick={() => setDraft(randomPetConfig())}
            >
              <Shuffle className="size-3.5" /> Phối ngẫu nhiên
            </Button>
          </div>

          {/* Right: Customization Controls */}
          <div className="space-y-4">
            <div>
              <DialogTitle className="font-display text-2xl font-black text-foreground">
                {mode === "first-time" ? "Chọn & trang trí Pet đầu tiên" : "Trang trí Pet của bạn"}
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs sm:text-sm">
                Tạo người bạn 3D nhìn theo trỏ chuột và cổ vũ bạn ngay trên trang Tổng quan.
              </DialogDescription>
            </div>

            {/* Name + Presets */}
            <div className="space-y-2">
              <label
                htmlFor="pet-name-input"
                className="block text-xs font-extrabold uppercase tracking-wider text-muted-foreground"
              >
                1. Đặt tên
              </label>
              <Input
                id="pet-name-input"
                value={draft.name}
                maxLength={PET_NAME_MAX_LEN}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="Ví dụ: Mochi, Milo, Sona…"
                className="h-10 rounded-xl font-bold"
              />
              <div className="flex flex-wrap gap-1.5">
                {PET_NAME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, name: preset }))}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors",
                      draft.name === preset
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Species */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                2. Chọn loài
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PET_SPECIES.map((sp) => {
                  const active = draft.species === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, species: sp.id }))}
                      className={cn(
                        "flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left transition-all",
                        active
                          ? "border-primary bg-primary-soft shadow-xs"
                          : "border-border bg-card hover:border-primary/40",
                      )}
                    >
                      <span className="text-xl">{sp.emoji}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-extrabold text-foreground">
                          {sp.label}
                        </span>
                        <span className="block truncate text-[10px] text-muted-foreground">
                          {sp.tagline}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                3. Màu lông
              </p>
              <div className="flex flex-wrap gap-2.5">
                {PET_COLORS.map((c) => {
                  const active = draft.color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      aria-label={`Màu ${c.label}`}
                      onClick={() => setDraft((d) => ({ ...d, color: c.id }))}
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-105",
                        active ? "scale-105 border-foreground ring-2 ring-primary/40" : "border-white",
                      )}
                      style={{ backgroundColor: c.swatch }}
                    >
                      {active && <Check className="size-4 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accessories */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                4. Phụ kiện
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PET_ACCESSORIES.map((acc) => {
                  const active = draft.accessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, accessory: acc.id }))}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-primary/40",
                      )}
                    >
                      <span>{acc.emoji}</span>
                      <span>{acc.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aura */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                5. Hào quang bay quanh
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PET_AURAS.map((au) => {
                  const active = draft.aura === au.id;
                  return (
                    <button
                      key={au.id}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, aura: au.id }))}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                        active
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-card text-foreground hover:border-primary/40",
                      )}
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: au.color }}
                      />
                      <span>{au.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
              <Button type="button" variant="ghost" onClick={() => void handleDismiss()}>
                {mode === "first-time" ? "Để sau" : "Hủy"}
              </Button>
              <Button type="button" size="lg" disabled={saving} onClick={() => void handleSave()}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                {mode === "first-time" ? `Lưu & đồng hành cùng ${displayName}` : "Lưu thay đổi"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
