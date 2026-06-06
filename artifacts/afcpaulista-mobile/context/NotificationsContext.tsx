import AsyncStorage from "@react-native-async-storage/async-storage";
import { useListTrainingSessions } from "@workspace/api-client-react";
import type { TrainingSession } from "@workspace/api-client-react";
import * as Notifications from "expo-notifications";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

const PERMISSION_ASKED_KEY = "@afc/notifications-permission-asked";
const SCHEDULE_HASH_KEY = "@afc/notifications-schedule-hash";
const NOTIFICATION_CHANNEL = "training-reminders";

type PermissionState = "granted" | "denied" | "undetermined";

interface NotificationsContextValue {
  permission: PermissionState;
  scheduledCount: number;
  requestPermission: () => Promise<boolean>;
}

const NotificationsContext = createContext<NotificationsContextValue | undefined>(
  undefined,
);

// Convert a session start time into the weekly trigger fields for a reminder
// fired one hour before the session begins. Handles hour underflow that rolls
// the reminder back to the previous day.
function buildReminderTrigger(session: TrainingSession): {
  weekday: number;
  hour: number;
  minute: number;
} | null {
  const [rawHour, rawMinute] = session.startTime.split(":").map(Number);
  if (
    !Number.isInteger(rawHour) ||
    !Number.isInteger(rawMinute) ||
    rawHour < 0 ||
    rawHour > 23 ||
    rawMinute < 0 ||
    rawMinute > 59 ||
    !Number.isInteger(session.weekday) ||
    session.weekday < 0 ||
    session.weekday > 6
  ) {
    return null;
  }

  let totalMinutes = rawHour * 60 + rawMinute - 60;
  let jsWeekday = session.weekday;

  if (totalMinutes < 0) {
    totalMinutes += 24 * 60;
    jsWeekday = (jsWeekday + 6) % 7;
  }

  return {
    // expo-notifications weekday: 1 = Sunday ... 7 = Saturday
    weekday: jsWeekday + 1,
    hour: Math.floor(totalMinutes / 60),
    minute: totalMinutes % 60,
  };
}

function hashSchedule(sessions: TrainingSession[]): string {
  return sessions
    .map((s) => `${s.id}:${s.weekday}:${s.startTime}:${s.title}`)
    .sort()
    .join("|");
}

export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [permission, setPermission] = useState<PermissionState>("undetermined");
  const [scheduledCount, setScheduledCount] = useState(0);
  const didRequestRef = useRef(false);

  const { data: sessions } = useListTrainingSessions();

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === "web") return false;
    const { status } = await Notifications.requestPermissionsAsync();
    const granted = status === "granted";
    setPermission(granted ? "granted" : "denied");
    return granted;
  }, []);

  // First-launch permission flow.
  useEffect(() => {
    if (Platform.OS === "web") return;
    if (didRequestRef.current) return;
    didRequestRef.current = true;

    (async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL, {
            name: "Lembretes de treino",
            importance: Notifications.AndroidImportance.DEFAULT,
          });
        }

        const current = await Notifications.getPermissionsAsync();
        if (current.status === "granted") {
          setPermission("granted");
          return;
        }

        const alreadyAsked = await AsyncStorage.getItem(PERMISSION_ASKED_KEY);
        if (!alreadyAsked && current.canAskAgain) {
          await AsyncStorage.setItem(PERMISSION_ASKED_KEY, "1");
          await requestPermission();
        } else {
          setPermission(current.status === "denied" ? "denied" : "undetermined");
        }
      } catch {
        // Notifications are non-critical; never block app startup.
      }
    })();
  }, [requestPermission]);

  // Schedule weekly reminders whenever permission is granted and the schedule
  // changes. Reschedules only when the schedule hash differs to avoid churn.
  // Cancels any stale reminders when permission is revoked or the schedule
  // becomes empty.
  useEffect(() => {
    if (Platform.OS === "web") return;

    (async () => {
      try {
        // Permission lost or schedule cleared: tear down any prior reminders.
        if (permission === "denied" || (sessions && sessions.length === 0)) {
          await Notifications.cancelAllScheduledNotificationsAsync();
          await AsyncStorage.removeItem(SCHEDULE_HASH_KEY);
          setScheduledCount(0);
          return;
        }

        // Still resolving permission or loading the schedule: do nothing yet.
        if (permission !== "granted" || !sessions) return;

        const nextHash = hashSchedule(sessions);
        const storedHash = await AsyncStorage.getItem(SCHEDULE_HASH_KEY);
        if (storedHash === nextHash) {
          const existing = await Notifications.getAllScheduledNotificationsAsync();
          setScheduledCount(existing.length);
          return;
        }

        await Notifications.cancelAllScheduledNotificationsAsync();

        let scheduled = 0;
        for (const session of sessions) {
          const trigger = buildReminderTrigger(session);
          if (!trigger) continue;
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Treino em 1 hora",
              body: `${session.title} às ${session.startTime} · ${session.location}`,
              data: { sessionId: session.id },
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: trigger.weekday,
              hour: trigger.hour,
              minute: trigger.minute,
              ...(Platform.OS === "android"
                ? { channelId: NOTIFICATION_CHANNEL }
                : {}),
            },
          });
          scheduled += 1;
        }

        await AsyncStorage.setItem(SCHEDULE_HASH_KEY, nextHash);
        setScheduledCount(scheduled);
      } catch {
        // Scheduling failures are non-critical.
      }
    })();
  }, [permission, sessions]);

  return (
    <NotificationsContext.Provider
      value={{ permission, scheduledCount, requestPermission }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within a NotificationsProvider",
    );
  }
  return ctx;
}
