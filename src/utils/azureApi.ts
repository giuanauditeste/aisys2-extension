// NOTE: This file is intended for the frontend to call project-specific endpoints
// if you choose to implement backend. For the createFields script we use a Node script.

export async function checkFieldExists(referenceName: string, orgUrl: string, pat: string) {
  const url = `${orgUrl}/_apis/wit/fields/${encodeURIComponent(referenceName)}?api-version=7.0`;
  const res = await fetch(url, { headers: { Authorization: `Basic ${btoa(':'+pat)}` } });
  return res.ok;
}
