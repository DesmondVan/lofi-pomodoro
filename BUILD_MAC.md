# Hướng dẫn tạo bộ cài macOS (.dmg) cho Lofi Pomodoro

Do máy hiện tại đang chạy **Windows**, Tauri không thể biên dịch trực tiếp file `.dmg` của macOS (yêu cầu Xcode / macOS SDK của Apple). Dự án đã được cấu hình sẵn đầy đủ (`icon.icns`, hiệu ứng kính mờ `hudWindow`, và GitHub Actions workflow) để bạn tạo bộ cài Mac theo 1 trong 2 cách sau:

---

## Cách 1: Tự động build bằng GitHub Actions (Không cần máy Mac)
1. Tạo một repository trên GitHub (public hoặc private đều được) và đẩy thư mục `D:\POMODORO APP` lên đó.
2. Vào tab **Actions** trên GitHub → chọn workflow **Build Installers (Windows & macOS)** → bấm **Run workflow**.
3. Chờ ~3–5 phút, tải bộ cài `.dmg` (có cả bản **Apple Silicon M1/M2/M3/M4** và **Intel**) ngay trong mục **Artifacts** của lần chạy đó.

---

## Cách 2: Build trực tiếp trên máy Mac
1. Cài [Node.js](https://nodejs.org/) và [Rust](https://rustup.rs/) (`curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`).
2. Copy thư mục `POMODORO APP` sang máy Mac, mở Terminal tại thư mục đó và chạy:
   ```bash
   npm install
   npm run tauri build
   ```
3. File bộ cài `.dmg` và `.app` sẽ xuất hiện tại:
   `src-tauri/target/release/bundle/dmg/Lofi Pomodoro_1.0.0_*.dmg`
