const IPV4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

/**
 * Detects if a Wikimedia username is actually an IP address (anonymous editor).
 */
export function isAnonymousUser(user: string): boolean {
  return IPV4_REGEX.test(user) || IPV6_REGEX.test(user);
}
