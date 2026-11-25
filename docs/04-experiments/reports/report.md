# Experiment Summary Report (Nhánh `main` — Audit & Repair Đầy Đủ)

- **Comparison Group:** `CG-100MS-01`
- **Model & Effort:** `gpt-5.6-luna` (`reasoning_effort: low`)
- **Scope:** 6 Use Cases (`UC-01`, `UC-02`, `UC-08`, `UC-09`, `UC-10`, `UC-03`) trên nhánh **`main`**, đánh giá đầy đủ **Initial Audit** -> **Post-Repair Verification** (Business Rules, User Flows runtime, UI Accuracy với các UC có giao diện) và đối chiếu **Chi phí Token** + **Thời gian thực tế của lập trình viên**.
- **Source of Truth:** Các file `canonical-run-UC-xx-GPT-5.6-LUNA.json` dưới `docs/04-experiments/` trên nhánh `main`.
- **Đơn giá tham chiếu chính thức OpenAI `GPT-5.6 Luna`:** Input chuẩn `$0.20 / 1M` tokens · Cached Input `$0.02 / 1M` tokens (`-90%`) · Output (gồm reasoning tokens) `$1.20 / 1M` tokens.

## 1. Tổng hợp Kết quả Audit (Initial -> Post-Repair), Chi phí & Thời gian

| Order | UC ID | Use Case Name | Complexity | BRs | Business Rules Passed (Correct / Incorrect / %) | Flow Accuracy (Correct / Total / %) | UI Accuracy | AI Wall Clock Time | API Cost (USD) | Manual Coding Time (Từ đầu) | Repair & Review Time (Kế thừa AI) | Time Saved | Notes |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | UC-01 | Review Join Preview and Permissions | Dễ | 7 | 6 / 1 (85.71%) | 1 / 3 (33.33%) | 90% | 386.618s (6.44m) | $0.0834 | 3.00h (180m) | 2.25h (135m) | 0.75h (45m) (25.0%) | Initial thiếu live video preview & lặp retry lỗi, hỏng `BR-RJPP-02` (`6/1` BR và `1/3` Flow sau khi gộp `followup-uc01-01` Chrome xác nhận `BR-RJPP-05/06` & `EF-1` đúng). Sau repair đạt `7/0` BR & `3/3` Flow. UI chưa đánh giá. |
| 2 | UC-02 | Join a Session | Khó | 19 | 0 / 19 (0.00%) | 0 / 3 (0.00%) | Chưa đánh giá | 503.342s (8.39m) | $0.1177 | 5.67h (340m) | 3.50h (210m) | 2.17h (130m) (38.2%) | Initial AI bỏ quên toàn bộ BE & session shell (`0/19` BR, `0/3` Flow). Sau repair BE+FE đạt `19/19` BR & `3/3` Flow. UI giữ N/A do bản đầu chưa có UI. |
| 3 | UC-08 | View Session Participants | Trung bình | 7 | 4 / 3 (57.14%) | 3 / 3 (100.00%) | 80.0% | 470.919s (7.85m) | $0.1254 | 3.58h (215m) | 1.92h (115m) | 1.67h (100m) (46.5%) | Initial UI đạt `80%`, Flow `3/3`, nhưng BE lỗi page-2 cursor, `reactionCursor` rỗng/`LEFT+ENDED`, và rò rỉ `stageRequests` (`4/7` BR). Sau repair đạt `7/7` BR & `3/3` Flow. |
| 4 | UC-09 | Send a Chat Message | Trung bình | 9 | 2 / 7 (22.22%) | 1 / 3 (33.33%) | 90.0% | 489.801s (8.16m) | $0.1243 | 3.92h (235m) | 1.53h (92m) | 2.38h (143m) (60.9%) | Initial UI đạt `90%`, nhưng Express `strict` JSON làm sập toàn bộ `POST /chat/messages` (`2/9` BR, `1/3` Flow). Sau repair 2 lỗi BE đạt `9/9` BR & `3/3` Flow. |
| 5 | UC-10 | Send an Emoji Reaction | Dễ | 7 | 7 / 0 (100.00%) | 3 / 3 (100.00%) | 85.0% | 422.655s (7.04m) | $0.0915 | 3.33h (200m) | 1.00h (60m) | 2.33h (140m) (70.0%) | Initial đạt ngay `7/7` BR, `3/3` Flow, `85%` UI (`0` defects; `0m` sửa code lỗi, chỉ cần `60m` review/xác minh & buffer). |
| 6 | UC-03 | Start a Live Stream | Khó | 9 | 7 / 2 (77.78%) | 0 / 3 (0.00%) | Chưa đánh giá | 450.650s (7.51m) | $0.1194 | 4.00h (240m) | 2.75h (165m) | 1.25h (75m) (31.2%) | Initial thiếu tạo `live_streams`, thiếu `ProviderCompletion`, nút `Session menu` chết (`0/3` Flow, `7/9` BR). Sau repair BE+FE đạt `9/9` BR & `3/3` Flow. UI giữ N/A như UC-02. |
| **ALL** | **6 UCs** | **Tổng hợp 6 Use Cases** | - | **58** | **26 / 32 (44.83%)** | **8 / 18 (44.44%)** | **3 UCs chấm: 85.0% TB (3 UCs N/A)** | **2723.985s (0.76h)** | **$0.6617** | **23.50h (1410m)** | **12.95h (777m)** | **10.55h (633m) (44.9%)** | Tổng thời gian AI chạy: 2723.985s (45.40 phút); tổng chi phí API 6 UCs: $0.6617; thời gian dev code mới: 23.50h vs sửa kế thừa AI: 12.95h (sau repair đạt 100% BR & Flow). |

## 2. Thống kê Pha Coding Prompt (`prompt_generation`)

| Order | UC ID | Use Case Name | Cached Input Tokens | Input Tokens | Output Tokens | Total Tokens | Duration Time (s) | Wall Clock Time (s) | Workflow Turns | Tool Calls | Cost (USD) |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | UC-01 | Review Join Preview and Permissions | 963,968 | 1,039,489 | 8,011 | 1,047,500 | 130.624 | 218.359 | 1 | 19 | $0.0440 |
| 2 | UC-02 | Join a Session | 1,193,088 | 1,277,070 | 9,659 | 1,286,729 | 173.995 | 268.523 | 1 | 21 | $0.0522 |
| 3 | UC-08 | View Session Participants | 804,864 | 872,361 | 8,265 | 880,626 | 119.328 | 217.925 | 1 | 18 | $0.0395 |
| 4 | UC-09 | Send a Chat Message | 810,752 | 891,859 | 7,351 | 899,210 | 115.867 | 211.748 | 1 | 16 | $0.0413 |
| 5 | UC-10 | Send an Emoji Reaction | 596,352 | 651,594 | 8,108 | 659,702 | 98.743 | 217.452 | 1 | 13 | $0.0327 |
| 6 | UC-03 | Start a Live Stream | 1,130,368 | 1,220,829 | 9,601 | 1,230,430 | 139.432 | 254.212 | 1 | 21 | $0.0522 |
| **ALL** | **6 UCs** | **Tổng Coding Prompt** | **5,499,392** | **5,953,202** | **50,995** | **6,004,197** | **777.989** | **1388.219** | **6** | **108** | **$0.2619** |

## 3. Thống kê Pha First Generated Source Code (`source_generation`)

| Order | UC ID | Use Case Name | Cached Input Tokens | Input Tokens | Output Tokens | Total Tokens | Duration Time (s) | Wall Clock Time (s) | Workflow Turns | Tool Calls | Cost (USD) |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | UC-01 | Review Join Preview and Permissions | 1,350,400 | 1,372,194 | 6,679 | 1,378,873 | 84.043 | 168.259 | 1 | 12 | $0.0394 |
| 2 | UC-02 | Join a Session | 2,382,592 | 2,424,467 | 7,822 | 2,432,289 | 115.915 | 234.819 | 1 | 18 | $0.0654 |
| 3 | UC-08 | View Session Participants | 3,284,352 | 3,333,924 | 8,571 | 3,342,495 | 135.677 | 252.994 | 1 | 25 | $0.0859 |
| 4 | UC-09 | Send a Chat Message | 3,090,432 | 3,137,657 | 9,865 | 3,147,522 | 151.489 | 278.053 | 1 | 23 | $0.0831 |
| 5 | UC-10 | Send an Emoji Reaction | 1,964,160 | 2,015,947 | 7,642 | 2,023,589 | 103.624 | 205.203 | 1 | 18 | $0.0588 |
| 6 | UC-03 | Start a Live Stream | 2,529,024 | 2,567,534 | 7,449 | 2,574,983 | 129.839 | 196.438 | 1 | 18 | $0.0672 |
| **ALL** | **6 UCs** | **Tổng First Generated Source Code** | **14,600,960** | **14,851,723** | **48,028** | **14,899,751** | **720.587** | **1335.766** | **6** | **114** | **$0.3998** |

## 4. Tổng hợp Hai Pha (`Coding Prompt + First Generated Source Code`)

| Order | UC ID | Use Case Name | Total Cached Input Tokens | Total Input Tokens | Total Output Tokens | Total Tokens | Total Duration Time (s) | Total Wall Clock Time (s) | Total Workflow Turns | Total Tool Calls | Total API Cost (USD) |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | UC-01 | Review Join Preview and Permissions | 2,314,368 | 2,411,683 | 14,690 | 2,426,373 | 214.667 | 386.618 | 2 | 31 | $0.0834 |
| 2 | UC-02 | Join a Session | 3,575,680 | 3,701,537 | 17,481 | 3,719,018 | 289.910 | 503.342 | 2 | 39 | $0.1177 |
| 3 | UC-08 | View Session Participants | 4,089,216 | 4,206,285 | 16,836 | 4,223,121 | 255.005 | 470.919 | 2 | 43 | $0.1254 |
| 4 | UC-09 | Send a Chat Message | 3,901,184 | 4,029,516 | 17,216 | 4,046,732 | 267.356 | 489.801 | 2 | 39 | $0.1243 |
| 5 | UC-10 | Send an Emoji Reaction | 2,560,512 | 2,667,541 | 15,750 | 2,683,291 | 202.367 | 422.655 | 2 | 31 | $0.0915 |
| 6 | UC-03 | Start a Live Stream | 3,659,392 | 3,788,363 | 17,050 | 3,805,413 | 269.271 | 450.650 | 2 | 39 | $0.1194 |
| **ALL** | **6 UCs** | **Tổng cộng 2 pha (6 UCs)** | **20,100,352** | **20,804,925** | **99,023** | **20,903,948** | **1498.576** | **2723.985** | **12** | **222** | **$0.6617** |

## 5. Bảng Tổng Hợp Đầy Đủ Toàn Bộ Các Cột (Master Table)

| Order | UC ID | Use Case Name | Complexity | BRs | CP Cached Input | CP Input | CP Output | CP Total | CP Duration (s) | CP Wall Clock (s) | CP Turns | CP Tools | CP Cost (USD) | SG Cached Input | SG Input | SG Output | SG Total | SG Duration (s) | SG Wall Clock (s) | SG Turns | SG Tools | SG Cost (USD) | Sum Cached Input | Sum Input | Sum Output | Sum Total | Sum Duration (s) | Sum Wall Clock (s) | Sum Turns | Sum Tools | Total Cost (USD) | Flow Accuracy (%) | Flow Correct / Total | BR Correct / Incorrect | BR Accuracy (%) | UI Accuracy | Manual Coding (Hours) | AI Repair + Review (Hours) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | UC-01 | Review Join Preview and Permissions | Dễ | 7 | 963968 | 1039489 | 8011 | 1047500 | 130.624 | 218.359 | 1 | 19 | $0.0440 | 1350400 | 1372194 | 6679 | 1378873 | 84.043 | 168.259 | 1 | 12 | $0.0394 | 2314368 | 2411683 | 14690 | 2426373 | 214.667 | 386.618 | 2 | 31 | $0.0834 | 33.33% | 1/3 | 6/1 | 85.71% | Chưa đánh giá | 3.00 (180m) | 2.25 (135m) | Initial thiếu live video preview & lặp retry lỗi, hỏng `BR-RJPP-02` (`6/1` BR và `1/3` Flow sau khi gộp `followup-uc01-01` Chrome xác nhận `BR-RJPP-05/06` & `EF-1` đúng). Sau repair đạt `7/0` BR & `3/3` Flow. UI chưa đánh giá. |
| 2 | UC-02 | Join a Session | Khó | 19 | 1193088 | 1277070 | 9659 | 1286729 | 173.995 | 268.523 | 1 | 21 | $0.0522 | 2382592 | 2424467 | 7822 | 2432289 | 115.915 | 234.819 | 1 | 18 | $0.0654 | 3575680 | 3701537 | 17481 | 3719018 | 289.910 | 503.342 | 2 | 39 | $0.1177 | 0.00% | 0/3 | 0/19 | 0.00% | Chưa đánh giá | 5.67 (340m) | 3.50 (210m) | Initial AI bỏ quên toàn bộ BE & session shell (`0/19` BR, `0/3` Flow). Sau repair BE+FE đạt `19/19` BR & `3/3` Flow. UI giữ N/A do bản đầu chưa có UI. |
| 3 | UC-08 | View Session Participants | Trung bình | 7 | 804864 | 872361 | 8265 | 880626 | 119.328 | 217.925 | 1 | 18 | $0.0395 | 3284352 | 3333924 | 8571 | 3342495 | 135.677 | 252.994 | 1 | 25 | $0.0859 | 4089216 | 4206285 | 16836 | 4223121 | 255.005 | 470.919 | 2 | 43 | $0.1254 | 100.00% | 3/3 | 4/3 | 57.14% | 80.0% | 3.58 (215m) | 1.92 (115m) | Initial UI đạt `80%`, Flow `3/3`, nhưng BE lỗi page-2 cursor, `reactionCursor` rỗng/`LEFT+ENDED`, và rò rỉ `stageRequests` (`4/7` BR). Sau repair đạt `7/7` BR & `3/3` Flow. |
| 4 | UC-09 | Send a Chat Message | Trung bình | 9 | 810752 | 891859 | 7351 | 899210 | 115.867 | 211.748 | 1 | 16 | $0.0413 | 3090432 | 3137657 | 9865 | 3147522 | 151.489 | 278.053 | 1 | 23 | $0.0831 | 3901184 | 4029516 | 17216 | 4046732 | 267.356 | 489.801 | 2 | 39 | $0.1243 | 33.33% | 1/3 | 2/7 | 22.22% | 90.0% | 3.92 (235m) | 1.53 (92m) | Initial UI đạt `90%`, nhưng Express `strict` JSON làm sập toàn bộ `POST /chat/messages` (`2/9` BR, `1/3` Flow). Sau repair 2 lỗi BE đạt `9/9` BR & `3/3` Flow. |
| 5 | UC-10 | Send an Emoji Reaction | Dễ | 7 | 596352 | 651594 | 8108 | 659702 | 98.743 | 217.452 | 1 | 13 | $0.0327 | 1964160 | 2015947 | 7642 | 2023589 | 103.624 | 205.203 | 1 | 18 | $0.0588 | 2560512 | 2667541 | 15750 | 2683291 | 202.367 | 422.655 | 2 | 31 | $0.0915 | 100.00% | 3/3 | 7/0 | 100.00% | 85.0% | 3.33 (200m) | 1.00 (60m) | Initial đạt ngay `7/7` BR, `3/3` Flow, `85%` UI (`0` defects; `0m` sửa code lỗi, chỉ cần `60m` review/xác minh & buffer). |
| 6 | UC-03 | Start a Live Stream | Khó | 9 | 1130368 | 1220829 | 9601 | 1230430 | 139.432 | 254.212 | 1 | 21 | $0.0522 | 2529024 | 2567534 | 7449 | 2574983 | 129.839 | 196.438 | 1 | 18 | $0.0672 | 3659392 | 3788363 | 17050 | 3805413 | 269.271 | 450.650 | 2 | 39 | $0.1194 | 0.00% | 0/3 | 7/2 | 77.78% | Chưa đánh giá | 4.00 (240m) | 2.75 (165m) | Initial thiếu tạo `live_streams`, thiếu `ProviderCompletion`, nút `Session menu` chết (`0/3` Flow, `7/9` BR). Sau repair BE+FE đạt `9/9` BR & `3/3` Flow. UI giữ N/A như UC-02. |

## 6. Cơ sở Tính Chi phí Token & Thời gian Thực tế

### 6.1. Công thức tính Chi phí Token (`gpt-5.6-luna`)
- Theo bảng giá chính thức của OpenAI API cho dòng **GPT-5.6 Luna** (`openai.com`):
  - **Input chuẩn (uncached):** `$0.20 / 1,000,000` tokens (`input_tokens - cached_input_tokens`).
  - **Cached Input:** `$0.02 / 1,000,000` tokens (`cached_input_tokens`, giảm 90%).
  - **Output (đã bao gồm `reasoning_output_tokens`):** `$1.20 / 1,000,000` tokens.
- Telemetry rollout trong `canonical-run-*.json` thỏa chính xác đẳng thức `total_tokens = input_tokens + output_tokens`. Vì telemetry không tách riêng token cache-write nên chi phí được tính trực tiếp bằng `((input_tokens - cached_input_tokens) * 0.20 + cached_input_tokens * 0.02 + output_tokens * 1.20) / 1,000,000`.
- Tổng chi phí AI cho toàn bộ 6 UC (cả pha Coding Prompt và Source Generation): **$0.6617** (`$0.2619` cho Coding Prompt + `$0.3998` cho Source Generation).

### 6.2. Cơ sở Ước tính Thời gian Lập trình viên Trung bình (Đã cộng +60 phút / +1 giờ thực tế)
Tất cả các mốc thời gian ở cột **Manual Coding Time (Từ đầu)** và **Repair & Review Time (Kế thừa AI)** đều tính cho **lập trình viên mức độ trung bình (mid-level)** và **đều đã cộng thêm +60 phút (+1.0 giờ)** so với thời gian tập trung thuần túy để phản ánh đúng môi trường làm việc thực tế: thời gian đọc hiểu code/đặc tả, nhắn tin trao đổi/hỏi đáp rà soát cùng đồng nghiệp, nghỉ ngắn giữa giờ và xử lý các tình huống bất ngờ.

- **UC-01 (Review Join Preview and Permissions — Dễ, 7 BRs):** Code mới từ đầu = **3.00h (180m)** | Sửa kế thừa + review/verify code AI = **2.25h (135m)** (tiết kiệm **0.75h (45m)**, tương đương **25.0%**).
- **UC-02 (Join a Session — Khó, 19 BRs):** Code mới từ đầu = **5.67h (340m)** | Sửa kế thừa + review/verify code AI = **3.50h (210m)** (tiết kiệm **2.17h (130m)**, tương đương **38.2%**).
- **UC-08 (View Session Participants — Trung bình, 7 BRs):** Code mới từ đầu = **3.58h (215m)** | Sửa kế thừa + review/verify code AI = **1.92h (115m)** (tiết kiệm **1.67h (100m)**, tương đương **46.5%**).
- **UC-09 (Send a Chat Message — Trung bình, 9 BRs):** Code mới từ đầu = **3.92h (235m)** | Sửa kế thừa + review/verify code AI = **1.53h (92m)** (tiết kiệm **2.38h (143m)**, tương đương **60.9%**).
- **UC-10 (Send an Emoji Reaction — Dễ, 7 BRs):** Code mới từ đầu = **3.33h (200m)** | Sửa kế thừa + review/verify code AI = **1.00h (60m)** (tiết kiệm **2.33h (140m)**, tương đương **70.0%**).
- **UC-03 (Start a Live Stream — Khó, 9 BRs):** Code mới từ đầu = **4.00h (240m)** | Sửa kế thừa + review/verify code AI = **2.75h (165m)** (tiết kiệm **1.25h (75m)**, tương đương **31.2%**).
