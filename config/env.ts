import "dotenv/config";

/**
 * Where the tests point.
 *
 * Defaults target the public Conduit demo so a fresh clone runs with no setup.
 * Override either value in `.env` to run against your own instance.
 */

/**
 * Reads an override, treating blank as absent.
 *
 * A variable present but empty is what you get from copying `.env.example`, and
 * `??` alone would accept that empty string as the value, leaving baseURL empty
 * and every navigation failing with an invalid URL.
 */
function override(name: string, fallback: string): string {
  const value = process.env[name]?.trim();

  return value ? value : fallback;
}

export const env = {
  baseUrl: override("BASE_URL", "https://conduit.bondaracademy.com/"),
  apiUrl: override("API_URL", "https://conduit-api.bondaracademy.com/api/"),
};
