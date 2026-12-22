import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

const REMINDER_KEY = "sonevo:ios:daily-reminder";
const REMINDER_ID = "sonevo-daily-study-20h";

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  /* Expo Go fallback */
}

export async function isDailyReminderEnabled(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(REMINDER_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function setDailyReminder(enabled: boolean): Promise<boolean> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => {});

  if (!enabled) {
    await SecureStore.setItemAsync(REMINDER_KEY, "0");
    return false;
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== "granted") {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  if (status !== "granted") {
    throw new Error("Hãy bật quyền Thông báo cho Sonevo trong Cài đặt iPhone.");
  }

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: "10 phút tiếng Anh cùng Sonevo",
      body: "Vào ôn nhanh vài mẫu câu SRS và giữ chuỗi ngày học của bạn nhé!",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });

  await SecureStore.setItemAsync(REMINDER_KEY, "1");
  return true;
}
