# Agent Skill `api-test-generator` & Video Demo (`ID 21`)

Thư mục này chứa bản hiện thực hóa tái sử dụng của **AI-driven API Test Generator** dưới dạng **Agent Skill** chuẩn `SKILL.md` (dựa trên kiến trúc 5 giai đoạn Human-in-the-Loop tại [`../evidences/AI-driven API Test Generator.png`](../evidences/AI-driven%20API%20Test%20Generator.png) và [`../ai-api-test-generator-pseudocode.py`](../ai-api-test-generator-pseudocode.py)), đồng thời được gắn symlink tại `.agents/skills/api-test-generator` để Antigravity tự động nhận diện trong workspace.

## Cấu trúc Agent Skill

```text
skills/
├── README.md                                        # Tài liệu hướng dẫn sử dụng Agent Skill & link Video Demo
└── api-test-generator/
    ├── SKILL.md                                     # Metadata (YAML) + Overview + When to Use + Workflow 8 bước
    ├── references/                                  # 5 tài liệu hướng dẫn kỹ thuật thiết kế test case
    │   ├── domain.md                                # Domain Partitioning (Input & Output)
    │   ├── bva.md                                   # Boundary Value Analysis (Input & Output)
    │   ├── state-transitions.md                     # State Transitions & Direct-DB intermediate states
    │   ├── security.md                              # Security Requirements & AuthN/AuthZ/Injection/Protocol
    │   └── schema.md                                # JSON Schema Draft-07 & Ajv contract validation
    └── templates/                                   # 6 file mẫu tham số hóa (rút trích từ bộ FR-17)
        ├── db-manager.template.js                   # Direct-DB seed / verify / cleanup / status (no HTTP chaining)
        ├── testdata.template.json                   # Cấu trúc data-driven test suite chuẩn
        ├── postman-collection.template.json         # Postman Collection v2.1.0 (Pre-request + Ajv Tests)
        ├── postman-environment.template.json        # Postman Environment variables template
        ├── run-newman.template.js                   # Script chạy Newman xuất .json + .html (htmlextra) & tổng hợp DB
        └── bug-report.template.md                   # Mẫu báo cáo lỗi song ngữ kèm bảng tổng hợp & root cause
```

## Quy trình 8 bước của Skill

1. **Thu thập API Specification** chi tiết từ đặc tả, backend source code và frontend UI.
2. **Thu thập Use Case Specification** chi tiết từ đặc tả, source code và UI.
3. **Thiết kế Test Cases** đa chiều theo 5 guide trong `references/`: Domain Partitioning (Input/Output), BVA (Input/Output), State Transitions, Security Requirements và JSON Schema.
4. **Thiết kế Data-Driven & Direct-DB Isolation**: bơm dữ liệu trực tiếp vào DB, cô lập độc lập từng test case, dọn sạch trạng thái server/DB sau khi chạy, **tuyệt đối không gọi HTTP request tới backend để dựng kịch bản precondition**.
5. **Human-in-the-Loop Review Gate (Bắt buộc)**: dừng lại yêu cầu con người rà soát test cases, chỉ ra case phi logic và suy luận thêm các edge cases mở rộng; chỉ đi tiếp khi con người phê duyệt.
6. **Sinh Postman Collection & Environment** theo mẫu chuẩn v2.1.0 (kèm Collection/Request Pre-request scripts & Ajv Test scripts).
7. **Thực thi tự động qua Newman & xuất báo cáo `.html`**: chạy pipeline 6 bước (warm-up Newman → seed DB & export env → `newman run` xuất cả `.json` và `.html` qua `htmlextra` → verify DB → cleanup DB → tổng hợp báo cáo per-TC JSON).
8. **Sinh Bug Report**: gom nhóm các test case FAIL theo nguyên nhân gốc, đối chiếu đặc tả và xuất hồ sơ lỗi hoàn chỉnh.

## Video thuyết minh & Demo (YouTube)

- **YouTube Link:** [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc)
- **Nội dung đã trình diễn trong video:**
  1. Tổng quan kiến trúc Human-in-the-Loop của Agent Skill [`api-test-generator`](./api-test-generator/SKILL.md) (5 tài liệu kỹ thuật trong `references/` và 6 file mẫu tham số hóa trong `templates/`).
  2. Chạy thực tế Agent Skill trên API `POST /api/admin/coupons` của EShop SUT (đọc đồng thời đặc tả `eshop-sut/api_specification.md`, backend `server.js`/`database.js` và frontend `frontend-admin/src/App.jsx`).
  3. Minh họa bước **Human-in-the-Loop Review Gate** (audit + bổ sung edge cases), sinh Postman Collection/Environment, chạy Newman xuất báo cáo `.html` (`htmlextra`) kèm `X-Student-Id: 23120352`, kiểm tra DB cleanup sạch 100% và tổng hợp Bug Report.
