import {t,UI_COPY,type Lang} from "../data/portfolioData";
import type {Chapter} from "./types";
export const local=(locale:Lang,vi:string,en:string,ko:string)=>({vi,en,ko})[locale];
export function storyData(locale:Lang){
 const l=(vi:string,en:string,ko:string)=>local(locale,vi,en,ko);
 const labels:Record<Chapter,string>={
  overview:l("Toàn cảnh","Overview","전체"),about:l("Giới thiệu","About","소개"),experience:t(UI_COPY.journey.sectionTitle,locale),
  skills:l("Kỹ năng","Skills","기술"),projects:l("Dự án","Projects","프로젝트"),certificates:t(UI_COPY.nav.certificates,locale),
  contact:l("Liên hệ","Contact","연락")
 };
 return{labels,back:l("Quay lại","Back","뒤로"),cv:l("Xem CV","Resume","이력서"),chapter:l("Khám phá","Explore","탐색"),
  light:l("Bật chế độ sáng","Use light mode","라이트 모드"),dark:l("Bật chế độ tối","Use dark mode","다크 모드"),
  localeLabel:l("Ngôn ngữ","Language","언어"),mute:l("Tắt âm thanh","Mute sound","소리 끄기"),unmute:l("Bật âm thanh","Enable sound","소리 켜기"),scroll:l("Kéo xoay · cuộn thu phóng","Drag to orbit · scroll to zoom","드래그 회전 · 스크롤 확대"),
  moving:l("Đang mở","Opening","열기"),intro:l("Chọn màn hình để khám phá","Choose a screen to explore","화면을 선택해 둘러보세요"),
  view:l("Xem chứng chỉ","View certificate","자격증 보기"),close:l("Đóng","Close","닫기"),
  verify:l("Xác minh","Verify","확인"),
  readable:l("Nội dung màn hình","Screen content","화면 내용")};
}
/** Confirmed public or user-provided personal projects; short introductions only. */
export const PROJECTS=[
 {name:"Hepi English",desc:{vi:"Học ngữ pháp, đọc hiểu và ôn từ vựng.",en:"Grammar, reading and vocabulary practice.",ko:"문법, 독해 및 어휘 학습."}},
 {name:"Hepi Note",desc:{vi:"Ghi chú cá nhân với giao diện sổ tay.",en:"Personal notebook and notes.",ko:"개인 노트 및 메모."}},
 {name:"Hepi Daily",desc:{vi:"Nhật ký, lịch và theo dõi tâm trạng.",en:"Journal, calendar and mood tracking.",ko:"일기, 달력 및 기분 기록."}},
 {name:"Hepi Audio",desc:{vi:"Cắt và chỉnh âm thanh trên thiết bị.",en:"On-device audio trimming and editing.",ko:"기기 내 오디오 자르기 및 편집."}},
 {name:"Hepi PDF",desc:{vi:"Công cụ PDF.",en:"PDF tools.",ko:"PDF 도구."}},
 {name:"Hepi Blog",desc:{vi:"Nền tảng viết và quản lý bài blog.",en:"Blog writing and management platform.",ko:"블로그 작성 및 관리 플랫폼."}},
 {name:"Hepi Store",desc:{vi:"Ứng dụng quản lý cửa hàng.",en:"Store management app.",ko:"매장 관리 앱."}},
 {name:"Hepi Bike",desc:{vi:"Ứng dụng hỗ trợ thuê xe đạp.",en:"Bicycle rental app.",ko:"자전거 대여 앱."}},
 {name:"Hepi Warehouse",desc:{vi:"Ứng dụng hỗ trợ thuê kho bãi.",en:"Warehouse rental app.",ko:"창고 대여 앱."}},
 {name:"Hepi Habit",desc:{vi:"Theo dõi thói quen và mục tiêu.",en:"Track habits and daily or weekly goals.",ko:"습관과 일간·주간 목표 관리."}},
 {name:"Hepi Merge",desc:{vi:"Trộn dữ liệu Excel, tạo tài liệu và thư hàng loạt.",en:"Excel mail merge and bulk documents.",ko:"엑셀 데이터로 문서 및 메일 일괄 생성."}},
 {name:"Hepi Files",desc:{vi:"Đối soát và đổi tên tệp hàng loạt.",en:"Reconcile and rename files in bulk.",ko:"파일 대조 및 일괄 이름 변경."}},
] as const;
