// Decide which Drive file is our planner. Files are listed oldest first.
// A trusted file is mine, or owned by an email saved in the app. A shared file from anyone else is only
// offered as a candidate, so the person decides; it is never used without asking.
export function chooseFile(files, ours) {
  const known = new Set((ours || []).map(e => String(e).trim().toLowerCase()).filter(Boolean));
  const trusted = files.find(f => f.ownedByMe || known.has(f.owners?.[0]?.emailAddress?.toLowerCase()));
  if (trusted) return { id: trusted.id, candidate: null };
  const other = files.find(f => f.owners?.[0]?.emailAddress);
  return { id: '', candidate: other ? { id: other.id, owner: other.owners[0].emailAddress } : null };
}
