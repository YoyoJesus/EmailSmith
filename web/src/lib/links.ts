import { getSocialUrlPrefix } from "./social-icons";
import type { SocialPlatform } from "./types";

const SAFE_SCHEMES = new Set(["http", "https", "mailto", "tel"]);

/**
 * Return an absolute link for user input, adding https:// to bare hosts.
 * Schemes outside http, https, mailto, and tel return "" so they are never emitted.
 */
export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (value.startsWith("//")) return `https:${value}`;
  const scheme = /^([a-z][a-z0-9+.-]*):(.*)$/i.exec(value);
  if (scheme) {
    if (SAFE_SCHEMES.has(scheme[1].toLowerCase())) return value;
    // "example.com:8080/path" is a host with a port, not a scheme.
    if (!/^\d/.test(scheme[2])) return "";
  }
  return `https://${value}`;
}

/**
 * Keep only digits and a leading + so tel: links dial reliably. Extensions are dropped, and so is the "(0)" that is
 * only dialed within the country.
 */
export function normalizePhone(raw: string): string {
  const number = raw.trim().replace(/(\d\D*?)(?:ext|x|#).*/i, "$1");
  const international = number.startsWith("+");
  const digits = (international ? number.replace("(0)", "") : number).replace(
    /\D/g,
    "",
  );
  if (!digits) return "";
  return international ? `+${digits}` : digits;
}

/** Strip the scheme for display, matching how links are shown in the signature. */
export function displayUrl(raw: string): string {
  return raw.trim().replace(/^https?:\/\//i, "");
}

/**
 * Accept a username, a short LinkedIn or Reddit profile path, or a full URL.
 * "janedoe" becomes the platform profile URL; Mastodon handles like "@jane@example.social" resolve to the instance.
 */
export function resolveSocialUrl(
  platform: SocialPlatform,
  raw: string,
): string {
  const value = raw.trim();
  if (!value) return "";
  const mastodon = /^@?([\w.-]+)@([\w-]+(?:\.[\w-]+)+)$/.exec(value);
  if (platform === "mastodon" && mastodon) {
    return `https://${mastodon[2]}/@${mastodon[1]}`;
  }
  const prefix = getSocialUrlPrefix(platform);
  // The platform prefix already includes the profile path.
  let handle = value;
  if (platform === "linkedin") handle = value.replace(/^\/?in\//, "");
  if (platform === "reddit") handle = value.replace(/^\/?u\//, "");

  // Usernames may contain dots, so only the platform's own domains (such as jane.medium.com) count as addresses.
  const isHandle =
    prefix &&
    /^@?[\w.-]+$/.test(handle) &&
    !`.${handle.toLowerCase()}`.endsWith(`.${new URL(prefix).hostname}`);
  if (isHandle) {
    return `${prefix}${encodeURIComponent(handle.replace(/^@/, ""))}`;
  }
  return normalizeUrl(value);
}
