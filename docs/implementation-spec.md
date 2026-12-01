# Thiết kế và phạm vi

Nguồn thiết kế do người dùng cung cấp: Cơ chế lão hóa tóc & da đầu – Mô hình 3D (Copy).html. Giữ bố cục, nội dung tiếng Việt, hình học và bảng màu. Đây là ứng dụng mô phỏng cục bộ, không có tài khoản, dữ liệu bệnh nhân hay backend.

## Giao diện khám phá
Grid desktop: phần xem 3D co giãn + sidebar 420px; header toàn chiều rộng; chiều cao 100vh. Dưới 900px xếp dọc, viewer 60vh. Font Be Vietnam Pro 400–800 tự lưu cùng bundle. Màu nền #FFF7E8 / #FBE3BC, chữ #3a2417, phụ #7d5c47, nhấn #C2560E, đường viền #EDD2AC, card #FFFBF4. Tabs click: Cấu trúc, Tác nhân, Cơ chế, Hậu quả, Sợi tóc. Giữ đầy đủ nội dung từ HTML, focus giải phẫu và camera, nhãn 3D, slider lão hóa, yếu tố cộng dồn, so sánh sợi tóc.

## Giải pháp
Phần dưới trang: hai sản phẩm dầu gội / tinh chất. Viewer 3D trái + các bước phải; tự phát theo thời gian, chọn bước, dừng/phát, trước/sau, inset tóc. Giữ disclaimer minh họa từ nguồn.

## Kiến trúc
React/TypeScript quản lý giao diện; Three.js r160 giữ tương thích hình học gốc, module renderer có API tường minh, cleanup geometry/material/texture/listener/observer/animation. GSAP tween camera có reduced-motion. shadcn tạo từ CLI, Tailwind v4 ánh xạ token mẫu. RHF/Zod quản lý cấu hình các yếu tố và mức lão hóa bằng form thật, không thêm form liên hệ không liên quan. Lazy-load engine để giảm initial JS.

## Kiểm tra
TypeScript + production build; browser desktop/tablet/mobile; 5 bước, slider, các yếu tố, focus/overview, sản phẩm, trước/sau, dừng/phát, không overflow và không lỗi JS. WebGL thất bại phải có thông báo rõ ràng; tạm ngừng animation khi tab ẩn hoặc viewer ngoài màn hình.
