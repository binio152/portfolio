# From curiosity to clarity

Nhánh `preview/three-story` dựa trên `ecbcafd`. Cài bằng `npm ci`, chạy `npm run dev` và mở `http://localhost:5173/test`. Để kiểm tra bản build, chạy `npm run build`, sau đó `npm run preview` và mở `http://localhost:4173/test`.

Vite dùng hai entry HTML. `index.html` vẫn đi vào `src/main.tsx`, còn `test.html` chạy `demo.tsx`. Vite phục vụ đường dẫn chính xác `/test` không có dấu gạch cuối. Nếu chuyển sang hosting tĩnh, cấu hình rewrite riêng `/test` sang `/test.html` trước quy tắc SPA chung. Bản thử đọc màu đã lưu của portfolio khi mở, nút đổi nền chỉ tác động đến bản thử.

## Gắn vào một section

Dùng `StoryCanvas.tsx` với `theme`, `chapter` (0, 1, 2) và một hàm `subscribe` ổn định như trong `demo.tsx`. Wrapper chỉ tải module 3D sau khi kiểm tra WebGL 2. Đặt chiều rộng và cao cho canvas bằng CSS. Chỉ lấy các quy tắc `.model` khi tích hợp, vì `demo.css` có CSS trang riêng. Giữ chữ và điều hướng trong HTML. Phần diễn giải tiếng Việt mới chỉ nằm trong demo.

Ví dụ dùng module trực tiếp trong effect của React với GSAP ScrollTrigger đã đăng ký và phần tử canvas đã gắn vào DOM.

```ts
const { createStoryScene } = await import("./StoryScene");
const scene = createStoryScene(canvas, setReady);
if (!scene) return; // tiếp tục hiện ảnh tĩnh
scene.setTheme("dark");
const trigger = ScrollTrigger.create({
  trigger: section,
  start: "top top",
  end: "bottom bottom",
  onUpdate: ({ progress }) => scene.setProgress(progress),
});
scene.setProgress(trigger.progress);
// Khi gỡ section
trigger.kill();
scene.dispose();
```

- `setProgress(0)` mở Seoul, `0.5` mở chương dữ liệu và `1` mở TP.HCM. Giá trị ở giữa điều khiển cả máy quay, nhân vật và vật thể, kể cả khi cuộn ngược.
- `setTheme("light" | "dark")` đổi ánh sáng. `resize()` đo lại canvas theo CSS. ResizeObserver và sự kiện resize đã kết nối sẵn.
- `dispose()` dừng khung hình, dọn observer, timeline, bộ đệm, vật liệu, bóng và renderer. Khi dùng import bất đồng bộ, xem cách xử lý StrictMode và unmount trong wrapper.
- `explorer.ts` tạo nhân vật, gốc ở giữa hai chân. Thay hàm `makeExplorer` để đổi ngoại hình. `atelier.ts` chứa bàn, laptop, các nhóm đạo cụ và thời điểm xuất hiện. `Parts.ts` gộp hình học tĩnh theo cụm và tô màu đỉnh.

## Tài nguyên và kiểm tra

Không cần GLB, ảnh ngoài hoặc font chữ trong WebGL. Ba tệp `public/atelier/chapter-*.webp` là ảnh trong suốt 1024×800 chụp từ scene. Ảnh đầu hiện khi tải, khi WebGL không khả dụng hoặc mất context thì đổi ảnh theo chương. Nếu sửa hình khối, cập nhật ba ảnh tại ba mốc progress.

Mỗi lần thay đổi chỉ lên lịch tối đa một RAF cho scene. Không có vòng lặp Three.js khi đứng yên, khuất viewport hoặc tab ẩn. Chế độ giảm chuyển động chọn trực tiếp một trong ba mốc. DPR giới hạn 1.5 với canvas hẹp dưới 540 px và 1.75 với canvas lớn, thêm giới hạn 1.8 triệu pixel. Một nguồn sáng tạo shadow map 512 hoặc 1024 px tùy chiều rộng ban đầu.

Kiểm tra lại bằng cách kéo thanh cuộn xuôi và ngược, chọn từng nút chương, đổi màu, đổi kích thước và thử giảm chuyển động. Tắt WebGL rồi tải lại để xem ảnh tĩnh. Ở `/`, kiểm tra Network không có StoryScene hoặc ảnh atelier. Đo FPS trên điện thoại thực trước khi dùng rộng rãi.
