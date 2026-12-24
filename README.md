# Interview Review Hub

Website ôn tập kiến thức nền tảng và câu hỏi phỏng vấn cho vị trí **Intern Software Engineer** (Java / Spring Boot, Python / Django, Frontend / React, Backend Fundamentals & Database / SQL).

## Nội dung ôn tập (8 Tracks)

Website hiện tổng hợp **8 Tracks** với **40 Chủ đề (Topics)**, **80 bài Kiến thức trọng tâm (Study Notes)** và **241 Câu hỏi phỏng vấn (Interview Questions)**:

| # | Track | Nội dung chính |
| - | ----- | -------------- |
| 1 | **Java Core** | JVM/Memory, OOP/Generics, Collections & `HashMap`, Exception & Java 8 Stream, Multithreading |
| 2 | **Spring Boot** | IoC/DI & Bean Lifecycle, REST API & Validation, Spring Data JPA & N+1, `@Transactional`, Spring Security & JWT |
| 3 | **Python Core** | Data Model & Mutability, Comprehension/Generator/Decorator, OOP & Dunder Methods, Virtualenv & Typing, GIL & Asyncio |
| 4 | **Django** | MVT & Request Lifecycle, Models/Migrations & ORM, Query Optimization (`select_related`/`prefetch_related`), DRF & Auth, Security & Testing |
| 5 | **HTML, CSS & JS** | Semantic HTML & Accessibility, Flexbox/Grid & Box Model, Closure/Hoisting/`this`, Event Loop & Promise/`async`, DOM & Browser Storage |
| 6 | **React** | JSX/Props/State & Reconciliation, `useState`/`useEffect`/Custom Hooks, Lifting State & Context, Re-render & Performance, Forms & Data Fetching |
| 7 | **Backend Fundamentals** | HTTP/REST & Idempotency, Session/Cookie/JWT & XSS/CSRF, OOP/SOLID & Design Patterns, Caching/Rate Limiting/Queue, Git & DevOps |
| 8 | **Database & SQL** | SQL Execution Order/JOIN/Window Functions, B-Tree Index & `EXPLAIN ANALYZE`, ACID/MVCC & Locking, Normalization (1NF–3NF), SQL vs NoSQL & Scaling |

## Tính năng chính

- **Bố cục 2 cột theo Chủ đề (Topic)**: Chọn Track ở thanh tab trên cùng và chọn Topic cụ thể ở sidebar bên trái. URL tự động lưu trạng thái (`#<track>/<view>/<topic>`) để bạn dễ dàng bookmark hoặc chia sẻ đúng chủ đề đang học.
- **Kiến thức trọng tâm (Study Notes)**: Tóm tắt cốt lõi, các ý quan trọng, bảng so sánh, code mẫu có syntax highlighting + nút Copy, và danh sách lỗi hay gặp — kèm nút chuyển nhanh **Chủ đề trước / Chủ đề tiếp theo**.
- **Câu hỏi phỏng vấn dạng Flashcard & Danh sách**:
  - Mặc định mở ở chế độ **Flashcard** (ẩn đáp án để bạn tự nhớ lại trước).
  - Click trực tiếp lên thẻ hoặc nhấn `Space` để lật xem **Trả lời nhanh (30s)**, **Giải thích chi tiết**, code minh họa, **Câu hỏi đào sâu (Follow-up)** và **link tài liệu gốc**.
  - Dùng phím `←` / `→` để chuyển câu, nút **Xáo bài** để luyện ngẫu nhiên, hoặc chuyển sang **Danh sách** khi muốn đọc lướt.
- **Tìm kiếm không dấu & Bộ lọc đa chiều**:
  - Tìm kiếm hỗ trợ **tiếng Việt không dấu** (ví dụ gõ `dong bo`, `chi muc`, `khoa ngoai`).
  - Chuyển phạm vi sang **Tất cả Tracks** để tra cứu xuyên suốt toàn bộ 8 Tracks.
  - Lọc theo **Độ khó** (`Cơ bản`, `Hay hỏi`, `Đào sâu`) và **Trạng thái học** (`Chưa thuộc`, `Chưa biết`, `Đang ôn`, `Đã nắm`).
- **Theo dõi tiến độ cá nhân hóa & Sao lưu JSON**:
  - Đánh dấu từng câu hỏi (`Chưa biết`, `Đang ôn`, `Đã nắm`) để cập nhật thanh tiến độ theo từng Topic, từng Track và tổng thể.
  - Toàn bộ tiến độ được lưu riêng trên trình duyệt của bạn (`localStorage`), không cần đăng nhập và không ảnh hưởng tới người dùng khác.
  - Bấm nút hiển thị tiến độ (`0/241 0%`) ở góc trên bên phải để **Export JSON** sao lưu, **Import JSON** khôi phục trên máy khác, hoặc **Reset tiến độ** (có bước xác nhận).
- **Hướng dẫn trực tiếp & Dark/Light Mode**: Bấm nút **Hướng dẫn** trên thanh header bất kỳ lúc nào để xem nhanh lộ trình ôn tập và phím tắt; chuyển đổi giao diện sáng/tối theo sở thích.

## Cách chạy trên máy cá nhân (Local)

Yêu cầu: **Node.js 20+** (khuyến nghị Node 22) và `npm`.

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy môi trường phát triển (mặc định mở tại http://localhost:5173)
npm run dev
```

Các lệnh kiểm tra khác:

```bash
# Kiểm tra kiểu TypeScript
npm run typecheck

# Chạy toàn bộ test tự động (giao diện + kiểm tra dữ liệu 8 Tracks)
npm test

# Build bản tĩnh (production) và xem trước bản build
npm run build
npm run preview
```
