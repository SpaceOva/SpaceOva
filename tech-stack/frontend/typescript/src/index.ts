/**
 * SpaceOva TypeScript starter.
 * Keep this isolated until a feature is migrated and tested.
 */

export type ThemePreference = "light" | "dark";

export interface SpaceOvaUser {
  id: string;
  displayName: string;
}

export function getGreeting(user: SpaceOvaUser): string {
  const name = user.displayName.trim() || "Explorer";
  return `Welcome to SpaceOva, ${name}.`;
}
