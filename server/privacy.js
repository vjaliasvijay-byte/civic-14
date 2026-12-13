// Privacy helpers (Batch 7). The app stores no names or phone numbers; the only
// identifiers are the text itself and an anonymous device id (x-client-id).

// Replaces the stored complaint text with a placeholder, keeping the civic record
// (category, area, dates, level) intact for accountability metrics.
export function anonymiseText(category, area = 'the reported area') {
  return `[removed at the resident's request — ${String(category || 'complaint').toLowerCase()} reported near ${area}]`;
}

// Logs must never carry resident text or full ids. Keep the shape, drop the content.
export function scrubForLog(str) {
  return String(str || '')
    .replace(/CL-\d+/g, 'CL-####')
    .replace(/"original_text"\s*:\s*"(?:[^"\\]|\\.)*"/g, '"original_text":"[scrubbed]"')
    .replace(/"location_text"\s*:\s*"(?:[^"\\]|\\.)*"/g, '"location_text":"[scrubbed]"');
}
