// The backdrop SVG rules from the plugin API (Backdrop / Svg), as a checker.
// Returns a list of what breaks them; empty means the markup is fine.
export const checkSvg = s => {
  const bad = []
  if (s.includes(String.fromCharCode(92))) bad.push('backslash')
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(s)) bad.push('character reference')
  if (/<!DOCTYPE|<!ENTITY|CDATA|<\?/.test(s)) bad.push('doctype, entity, cdata or processing instruction')
  if (/data:|base64|<image|feImage|foreignObject|@font-face|@import|image-set\(|cross-fade\(/i.test(s)) bad.push('embedded or external content')
  if (/href\s*=\s*"(?!#)/.test(s)) bad.push('external href')
  if (/url\((?!#)/.test(s)) bad.push('non-local url()')
  if (/<script|<filter|<text[\s>]|<animate|<set\s/i.test(s)) bad.push('script, filter, text or SMIL')
  if (/<!--/.test(s)) bad.push('comment')
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)) bad.push('control character')
  if (s.length > 131072) bad.push(`too long (${s.length} > 131072)`)
  return bad
}
