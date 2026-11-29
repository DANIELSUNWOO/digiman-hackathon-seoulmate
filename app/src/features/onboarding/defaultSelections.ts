import type { Role } from "../../state";
import type { GenderPreference } from "../preferences/model";
import type { ProfileGenderChoice } from "./validation";

export function defaultProfileGender(
  value: ProfileGenderChoice | undefined,
): ProfileGenderChoice {
  return value ?? "FEMALE";
}

export function defaultPreferenceGender(
  value: GenderPreference | null | undefined,
): GenderPreference {
  return value ?? "FEMALE";
}

export function resolveCountryRole({
  manualChoice,
  accountCountry,
  storedRole,
}: {
  manualChoice: Role | null | undefined;
  accountCountry: "JP" | "KR" | null | undefined;
  storedRole: Role | null | undefined;
}): Role {
  return (
    manualChoice ??
    (accountCountry === "JP"
      ? "traveler"
      : accountCountry === "KR"
        ? "mate"
        : (storedRole ?? "traveler"))
  );
}
