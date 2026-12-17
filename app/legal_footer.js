/**
 * OneClip Studio — PG Compliance Business Info & Legal Footer Constants
 * 확정된 사업자등록번호/통신판매업신고번호/소재지/연락처는 아래 상수만 1초 만에 교체하면
 * 전 페이지(index, login, guide, privacy, terms)에 자동 일괄 반영됩니다.
 */
(function () {
  "use strict";

  const ONECLIP_BUSINESS_INFO = {
    companyName: "아이오지(IOG)",
    ceoName: "박남주",
    email: "reallismkr@gmail.com",
    bizRegNo: "713-27-00909",
    mailOrderNo: "통신판매업 신고 면제 (간이과세자)",
    address: "대전광역시 서구 배재로 55, 203동 204호(도마동, 한화포레나 대전월평공원 2단지)",
    phone: "010-4059-5060",
  };

  window.ONECLIP_BUSINESS_INFO = ONECLIP_BUSINESS_INFO;

  function renderBusinessFooter() {
    const info = ONECLIP_BUSINESS_INFO;
    const line1 = `상호: ${info.companyName} · 대표자: ${info.ceoName} · 사업자등록번호: ${info.bizRegNo} · 통신판매업신고번호: ${info.mailOrderNo}`;
    const line2 = `사업장 소재지: ${info.address} · 고객센터: ${info.phone} · 이메일: ${info.email}`;

    document.querySelectorAll("[data-oc-biz-line1]").forEach((el) => {
      el.textContent = line1;
    });
    document.querySelectorAll("[data-oc-biz-line2]").forEach((el) => {
      el.textContent = line2;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderBusinessFooter);
  } else {
    renderBusinessFooter();
  }
})();
