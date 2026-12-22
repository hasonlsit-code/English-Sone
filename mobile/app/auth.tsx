import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  OTP_LENGTH,
  isValidOtpCode,
  normalizeOtpCode,
  resendSignupConfirmation,
  sendPasswordReset,
  signInWithEmail,
  signUpWithEmail,
  updatePassword,
  validateEmail,
  validateName,
  validatePassword,
  verifyEmailCode,
} from "@mobile/lib/account";
import { isSupabaseConfigured } from "@mobile/lib/supabase";
import { useTheme } from "@mobile/lib/theme";

type Mode = "login" | "signup" | "forgot" | "otp-signup" | "otp-recovery" | "new-password";

export default function AuthScreen() {
  const t = useTheme();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const run = async (fn: () => Promise<void>) => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = () => {
    const err = validateEmail(email) ?? (password ? null : "Hãy nhập mật khẩu");
    if (err) return setError(err);
    void run(() => signInWithEmail(email, password));
  };

  const handleSignup = () => {
    const err = validateName(name) ?? validateEmail(email) ?? validatePassword(password);
    if (err) return setError(err);
    void run(async () => {
      const r = await signUpWithEmail(name, email, password);
      if (r.status === "confirm_email") {
        setEmail(r.email);
        setCode("");
        setCooldown(60);
        setMode("otp-signup");
      }
    });
  };

  const handleForgot = () => {
    const err = validateEmail(email);
    if (err) return setError(err);
    void run(async () => {
      await sendPasswordReset(email);
      setCode("");
      setCooldown(60);
      setMode("otp-recovery");
    });
  };

  const handleVerifyOtp = (type: "signup" | "recovery") => {
    if (!isValidOtpCode(code)) return setError(`Hãy nhập đủ ${OTP_LENGTH} chữ số trong email.`);
    void run(async () => {
      await verifyEmailCode(email, code, type);
      if (type === "recovery") {
        setPassword("");
        setMode("new-password");
      }
    });
  };

  const handleNewPassword = () => {
    const err = validatePassword(password);
    if (err) return setError(err);
    void run(async () => {
      await updatePassword(password);
      setInfo("Đã đổi mật khẩu thành công.");
    });
  };

  const handleResend = (type: "signup" | "recovery") => {
    if (cooldown > 0) return;
    void run(async () => {
      if (type === "signup") await resendSignupConfirmation(email);
      else await sendPasswordReset(email);
      setCooldown(60);
      setInfo(`Đã gửi mã mới gồm ${OTP_LENGTH} chữ số vào email của bạn.`);
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Brand Header */}
          <View style={styles.brandRow}>
            <Image
              source={require("../assets/icon.png")}
              style={styles.logoImg}
              accessibilityLabel="Sonevo logo"
            />
            <View>
              <Text style={[styles.brandName, { color: t.text }]}>Sonevo</Text>
              <Text style={[styles.brandTag, { color: t.muted }]}>
                Học tiếng Anh giao tiếp thực tế
              </Text>
            </View>
          </View>

          {mode === "login" && (
            <Image
              source={require("../assets/sona-london.jpg")}
              resizeMode="cover"
              style={{
                width: "100%",
                height: undefined,
                aspectRatio: 2.09,
                borderRadius: 24,
                marginBottom: 16,
              }}
              accessibilityLabel="Sona chào bạn từ London"
            />
          )}

          {!isSupabaseConfigured && (
            <View
              style={[styles.alertBox, { backgroundColor: t.accentSoft, borderColor: t.accent }]}
            >
              <Text style={{ color: t.text, fontSize: 13, lineHeight: 19 }}>
                Chưa cấu hình <Text style={{ fontWeight: "700" }}>mobile/.env</Text>. Sao chép{" "}
                <Text style={{ fontWeight: "700" }}>mobile/.env.example</Text> sang{" "}
                <Text style={{ fontWeight: "700" }}>mobile/.env</Text> và điền Supabase URL +
                Publishable Key.
              </Text>
            </View>
          )}

          {/* Auth Card */}
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
            {(mode === "login" || mode === "signup") && (
              <View style={[styles.segmentWrap, { backgroundColor: t.secondary }]}>
                {(
                  [
                    { id: "login", label: "Đăng nhập" },
                    { id: "signup", label: "Tạo tài khoản" },
                  ] as const
                ).map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => {
                        setError(null);
                        setMode(tab.id);
                      }}
                      style={[styles.segmentBtn, active && { backgroundColor: t.card }]}
                    >
                      <Text style={[styles.segmentText, { color: active ? t.text : t.muted }]}>
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {mode === "login" && (
              <>
                <Text style={[styles.title, { color: t.text }]}>Chào mừng trở lại</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  Đăng nhập để đồng bộ tiến độ học tập giữa Web &amp; iPhone.
                </Text>

                <Text style={[styles.label, { color: t.text }]}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  placeholder="ban@email.com"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                <Text style={[styles.label, { color: t.text }]}>Mật khẩu</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  placeholder="••••••••"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                <Pressable
                  onPress={() => {
                    setError(null);
                    setMode("forgot");
                  }}
                  style={styles.forgotLink}
                >
                  <Text style={{ color: t.primary, fontSize: 13, fontWeight: "600" }}>
                    Quên mật khẩu?
                  </Text>
                </Pressable>

                {error && <ErrorBanner text={error} bg={t.destructiveSoft} fg={t.destructive} />}

                <Pressable
                  onPress={handleLogin}
                  disabled={busy}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: t.primary, opacity: busy ? 0.6 : 1 },
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Đăng nhập</Text>
                  )}
                </Pressable>
              </>
            )}

            {mode === "signup" && (
              <>
                <Text style={[styles.title, { color: t.text }]}>Bắt đầu miễn phí</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  60 bài chuẩn 6 chặng, 3.000 từ vựng và trợ lý AI Sona.
                </Text>

                <Text style={[styles.label, { color: t.text }]}>Tên hiển thị</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                <Text style={[styles.label, { color: t.text }]}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="ban@email.com"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                <Text style={[styles.label, { color: t.text }]}>
                  Mật khẩu (≥ 8 ký tự, chữ &amp; số)
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                {error && <ErrorBanner text={error} bg={t.destructiveSoft} fg={t.destructive} />}

                <Pressable
                  onPress={handleSignup}
                  disabled={busy}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: t.primary, opacity: busy ? 0.6 : 1 },
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Tạo tài khoản miễn phí</Text>
                  )}
                </Pressable>
              </>
            )}

            {mode === "forgot" && (
              <>
                <Pressable onPress={() => setMode("login")} style={styles.backRow}>
                  <Ionicons name="arrow-back" size={16} color={t.muted} />
                  <Text style={{ color: t.muted, fontSize: 13, fontWeight: "600" }}>
                    Quay lại đăng nhập
                  </Text>
                </Pressable>
                <Text style={[styles.title, { color: t.text }]}>Quên mật khẩu</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  Nhập email đã đăng ký, Sonevo sẽ gửi mã khôi phục mật khẩu gồm {OTP_LENGTH} chữ số.
                </Text>

                <Text style={[styles.label, { color: t.text }]}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="ban@email.com"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                {error && <ErrorBanner text={error} bg={t.destructiveSoft} fg={t.destructive} />}

                <Pressable
                  onPress={handleForgot}
                  disabled={busy}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: t.primary, opacity: busy ? 0.6 : 1 },
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Gửi mã {OTP_LENGTH} số</Text>
                  )}
                </Pressable>
              </>
            )}

            {(mode === "otp-signup" || mode === "otp-recovery") && (
              <>
                <Text style={[styles.title, { color: t.text }]}>Nhập mã xác nhận {OTP_LENGTH} số</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  Kiểm tra hộp thư <Text style={{ color: t.text, fontWeight: "700" }}>{email}</Text>{" "}
                  (kể cả mục Quảng cáo / Thư rác).
                </Text>

                <TextInput
                  value={code}
                  onChangeText={(v) => setCode(normalizeOtpCode(v))}
                  keyboardType="number-pad"
                  maxLength={OTP_LENGTH * 2}
                  placeholder={"0".repeat(OTP_LENGTH)}
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    styles.otpInput,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />

                {error && <ErrorBanner text={error} bg={t.destructiveSoft} fg={t.destructive} />}
                {info && <ErrorBanner text={info} bg={t.successSoft} fg={t.success} />}

                <Pressable
                  onPress={() => handleVerifyOtp(mode === "otp-signup" ? "signup" : "recovery")}
                  disabled={busy || !isValidOtpCode(code)}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: t.primary, opacity: busy || !isValidOtpCode(code) ? 0.55 : 1 },
                  ]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Xác nhận mã</Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => handleResend(mode === "otp-signup" ? "signup" : "recovery")}
                  disabled={cooldown > 0 || busy}
                  style={styles.resendBtn}
                >
                  <Text
                    style={{
                      color: cooldown > 0 ? t.muted : t.primary,
                      fontSize: 13,
                      fontWeight: "600",
                    }}
                  >
                    {cooldown > 0 ? `Gửi lại mã sau ${cooldown}s` : "Gửi lại mã xác nhận"}
                  </Text>
                </Pressable>
              </>
            )}

            {mode === "new-password" && (
              <>
                <Text style={[styles.title, { color: t.text }]}>Đặt mật khẩu mới</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  Tối thiểu 8 ký tự, gồm cả chữ và số.
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholder="Mật khẩu mới"
                  placeholderTextColor={t.muted}
                  style={[
                    styles.input,
                    { backgroundColor: t.bg, borderColor: t.border, color: t.text },
                  ]}
                />
                {error && <ErrorBanner text={error} bg={t.destructiveSoft} fg={t.destructive} />}
                <Pressable
                  onPress={handleNewPassword}
                  disabled={busy}
                  style={[styles.primaryBtn, { backgroundColor: t.primary }]}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Lưu mật khẩu mới</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ErrorBanner({ text, bg, fg }: { text: string; bg: string; fg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 12, padding: 12, marginTop: 12 }}>
      <Text style={{ color: fg, fontSize: 13, fontWeight: "600" }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 18,
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  logoImg: {
    width: 46,
    height: 46,
    borderRadius: 13,
  },
  brandName: { fontSize: 24, fontWeight: "800", letterSpacing: -0.6 },
  brandTag: { fontSize: 12, fontWeight: "500", marginTop: 1 },
  alertBox: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 16 },
  card: { borderWidth: 1, borderRadius: 24, padding: 20 },
  segmentWrap: { flexDirection: "row", borderRadius: 12, padding: 4, marginBottom: 18 },
  segmentBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: "center" },
  segmentText: { fontSize: 14, fontWeight: "700" },
  title: { fontSize: 22, fontWeight: "800", letterSpacing: -0.4 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 4, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "700", marginTop: 12, marginBottom: 6 },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  otpInput: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 4,
    marginTop: 8,
  },
  forgotLink: { alignSelf: "flex-end", marginTop: 10 },
  primaryBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  resendBtn: { alignItems: "center", marginTop: 14, paddingVertical: 6 },
});
