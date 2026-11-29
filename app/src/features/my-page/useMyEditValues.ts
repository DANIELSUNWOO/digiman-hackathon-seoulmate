import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { getPreference } from "../preferences/api";
import type { Preference } from "../preferences/model";
import { getCurrentTrip } from "../trip/api";
import type { Trip } from "../trip/model";
type Field<T> =
  | { status: "unavailable" }
  | { status: "loading" }
  | { status: "ready"; data: T | null }
  | { status: "error"; error: unknown };
type Loaders = {
  preference: typeof getPreference;
  trip: typeof getCurrentTrip;
};
const defaults: Loaders = { preference: getPreference, trip: getCurrentTrip };
type Snapshot = {
  identity: number;
  preference: Field<Preference>;
  trip: Field<Trip>;
};
const unavailable = { status: "unavailable" } as const;
const loading = { status: "loading" } as const;
export function useMyEditValues({
  account,
  token,
  role,
  enabled = true,
  loaders = defaults,
}: {
  account: string | null | undefined;
  token: string | null | undefined;
  role: "TRAVELER" | "MATE" | null | undefined;
  enabled?: boolean;
  loaders?: Loaders;
}) {
  const valid =
    enabled && role === "TRAVELER" && !!account?.trim() && !!token?.trim();
  const key = JSON.stringify([account, token, role, enabled]);
  const identity = useRef({ key, revision: 0 });
  if (identity.current.key !== key)
    identity.current = { key, revision: identity.current.revision + 1 };
  const revision = identity.current.revision;
  const focus = useRef({ active: false, generation: 0 });
  const [, renderFocus] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  useFocusEffect(
    useCallback(() => {
      focus.current.active = true;
      focus.current.generation++;
      renderFocus((n) => n + 1);
      return () => {
        focus.current.active = false;
        focus.current.generation++;
      };
    }, []),
  );
  const generation = focus.current.generation;
  const current = () =>
    valid &&
    focus.current.active &&
    focus.current.generation === generation &&
    identity.current.revision === revision &&
    identity.current.key === key;
  useFocusEffect(
    useCallback(() => {
      if (!valid || !token) return;
      let active = true;
      const controller = new AbortController();
      const scopeCurrent = () =>
        active &&
        !controller.signal.aborted &&
        identity.current.revision === revision &&
        identity.current.key === key;
      setSnapshot({ identity: revision, preference: loading, trip: loading });
      const update = <K extends "preference" | "trip">(
        field: K,
        value: Snapshot[K],
      ) => {
        if (!scopeCurrent()) return;
        setSnapshot((s) =>
          s?.identity === revision && scopeCurrent()
            ? { ...s, [field]: value }
            : s,
        );
      };
      void Promise.resolve()
        .then(() => {
          if (!scopeCurrent()) throw new Error("Inactive scope");
          return loaders.preference({ token, signal: controller.signal });
        })
        .then(
          (data) => update("preference", { status: "ready", data }),
          (error: unknown) => update("preference", { status: "error", error }),
        );
      void Promise.resolve()
        .then(() => {
          if (!scopeCurrent()) throw new Error("Inactive scope");
          return loaders.trip({ token, signal: controller.signal });
        })
        .then(
          (data) => update("trip", { status: "ready", data }),
          (error: unknown) => update("trip", { status: "error", error }),
        );
      return () => {
        active = false;
        controller.abort();
      };
    }, [valid, token, revision, key, loaders, attempt]),
  );
  const refresh = useCallback(() => {
    if (current()) setAttempt((n) => n + 1);
  }, [valid, key, revision, generation]);
  const visible = valid && snapshot?.identity === revision ? snapshot : null;
  return {
    preference: valid ? (visible?.preference ?? loading) : unavailable,
    trip: valid ? (visible?.trip ?? loading) : unavailable,
    refresh,
    retry: refresh,
  };
}
