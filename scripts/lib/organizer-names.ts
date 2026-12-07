/**
 * Does an organizer name pack several bodies, or role text, into one entity? Such a name should
 * be a primary organizerId plus coOrganizerIds (refs/check-organizer). Used by `npm run gaps`.
 *
 * Punctuation alone is not enough: legal names carry commas and dashes ("Sở Văn hóa, Thể thao
 * và Du lịch Đà Nẵng", "CÔNG TY TNHH DV DL - TM TRUNG THẮNG", "artLIVE – a virtual art campus").
 * A name counts as merged when it has role text, a ";" or "|" list, or when a part after a
 * separator (",", " - ", " – ", " & ") starts like a second body ("Công ty", "Báo", "UBND", ...).
 */

const ROLE_TEXT = /(đơn vị|ban tổ chức|đồng hành|đồng tổ chức|phối hợp|nhà tài trợ)/i;
const LIST_SEPARATOR = /[;|]/;
const PART_SEPARATOR = /\s*,\s*|\s+[-–&]\s+/;
const BODY_START =
  /^(công ty|cty|tổng công ty|tập đoàn|sở|ubnd|ủy ban|uỷ ban|báo|đài|liên đoàn|hiệp hội|hội|câu lạc bộ|clb|trung tâm|bệnh viện|ngân hàng|quỹ|mạng lưới|trường|khách sạn|cộng đồng)(\s|$)/i;

export function looksMerged(name: string): boolean {
  if (ROLE_TEXT.test(name) || LIST_SEPARATOR.test(name)) return true;
  const parts = name.split(PART_SEPARATOR).map((p) => p.trim()).filter(Boolean);
  return parts.slice(1).some((p) => BODY_START.test(p));
}
