# Agent Skill & Video Demo (`ID 21` — Ready Slot)

Thư mục này được chuẩn bị sẵn cho hạng mục **ID 21: Hiện thực hóa AI-driven API Test Generator thành Agent Skill tái sử dụng và Video thuyết minh (YouTube)** dựa trên kiến trúc 5 giai đoạn đã thiết kế tại [`../evidences/AI-driven API Test Generator.png`](../evidences/AI-driven%20API%20Test%20Generator.png) và [`../ai-api-test-generator-pseudocode.py`](../ai-api-test-generator-pseudocode.py).

## Cấu trúc dự kiến

```text
skills/
├── README.md                          # Tài liệu hướng dẫn sử dụng Agent Skill & link Video Demo
└── api-test-generator/                # (Sẽ bổ sung) Thư mục Agent Skill chuẩn SKILL.md
    ├── SKILL.md                       # Đặc tả workflow 5 giai đoạn cho AI Agent
    ├── templates/                     # Mẫu prompt & Postman Collection/Environment template
    └── scripts/                       # Script hỗ trợ kiểm tra schema / sinh seed data
```

## Video thuyết minh & Demo (YouTube)

- **YouTube Link:** *(Đang chuẩn bị — sẽ cập nhật sau khi quay và tải video lên YouTube)*
- **Nội dung dự kiến trình diễn:**
  1. Tổng quan kiến trúc 5 giai đoạn Human-in-the-Loop của `AI-driven API Test Generator`.
  2. Chạy thực tế Agent Skill từ đặc tả `eshop-sut/api_specification.md` để sinh bộ test cases cho 1 API của EShop SUT.
  3. Minh họa quy trình Human Audit, sinh Postman Collection/Environment, chạy Newman kèm `X-Student-Id: 23120352` và tổng hợp báo cáo lỗi.
