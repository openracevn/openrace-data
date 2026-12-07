/**
 * looksMerged (scripts/lib/organizer-names.ts): the `npm run gaps` worklist of organizer names that
 * pack several bodies or role text into one entity. Legal names with commas or dashes are one body.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { looksMerged } from "../scripts/lib/organizer-names.ts";

describe("looksMerged", () => {
  it("passes one body whose legal name has commas, dashes or &", () => {
    for (const name of [
      "Sở Văn hóa, Thể thao và Du lịch Đà Nẵng",
      "Sở Văn hóa - Thể thao tỉnh Bà Rịa Vũng Tàu",
      "CÔNG TY TNHH DV DL - TM TRUNG THẮNG",
      "CÔNG TY TNHH MTV ĐÀO TẠO - TƯ VẤN - THỂ THAO DOMINGO",
      "CÔNG TY TNHH VIETNAM SAFETY & RESCUE SERVICE (VSRS)",
      "DA HAE INTERNATIONAL CO., LTD",
      "artLIVE – a virtual art campus",
      "Phoenix Voyages Sport & Events",
      "Cộng đồng 5h30 - Vui khỏe mỗi ngày",
      "Tập đoàn Công nghiệp - Viễn thông Quân đội (Viettel Group)",
    ]) assert.equal(looksMerged(name), false, name);
  });

  it("flags role text and ; or | lists", () => {
    for (const name of [
      "Đơn vị tổ chức: Ngân hàng TMCP Việt Nam Thịnh Vượng (VPBank)",
      "Gamuda Land Việt Nam phối hợp cùng Nhịp Tim Việt Nam",
      "Ban Tổ Chức: Hội Du Lịch Măng Đen | Đơn vị vận hành: PR Events",
    ]) assert.equal(looksMerged(name), true, name);
  });

  it("flags a second body after a separator", () => {
    for (const name of [
      "Coteccons - Báo Tuổi Trẻ - Sở Văn Hoá, Thể Thao và Du lịch tỉnh Long An",
      "Đài Truyền Hình Việt Nam (VTV) & Công ty Cổ phần Thành An Media",
      "Uỷ Ban Nhân Dân Huyện Lý Sơn & Công Ty Cổ Phần Đường Chạy Xanh",
      "Cộng đồng 5h30 - Vui khỏe mỗi ngày, Ủy ban nhân dân huyện Chư Păh, Câu lạc bộ Gia Lai Marathon",
      "UBND PHƯỜNG YÊN TỬ - HỘI NHÀ BÁO TỈNH QUẢNG NINH - GREAT RACE VIETNAM",
    ]) assert.equal(looksMerged(name), true, name);
  });
});
