import "dotenv/config";

// Blank counts as unset: copying .env.example leaves both keys present and
// empty, and ?? would take "" as the value.
function override(name: string, fallback: string): string {
  const value = process.env[name]?.trim();

  return value ? value : fallback;
}

export const env = {
  baseUrl: override("BASE_URL", "https://conduit.bondaracademy.com/"),
  apiUrl: override("API_URL", "https://conduit-api.bondaracademy.com/api/"),
};
