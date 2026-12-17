import "dotenv/config";

/** Returns the environment override, treating blank or whitespace as unset. */
function override(name: string, fallback: string): string {
  const value = process.env[name]?.trim();

  return value ? value : fallback;
}

export const env = {
  baseUrl: override("BASE_URL", "https://conduit.bondaracademy.com/"),
  apiUrl: override("API_URL", "https://conduit-api.bondaracademy.com/api/"),
};
