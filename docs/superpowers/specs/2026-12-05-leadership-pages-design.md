# Trang Lãnh đạo (Leadership) — thiết kế

Ngày: 2026-12-05 · Người duyệt: sếp Richard (CEO) · Mockup: [plans/visuals/leadership-pages-mockup.html](../../../plans/visuals/leadership-pages-mockup.html)

## 1. Mục đích

Website hiện không có người nào của Nexora. Bộ hồ sơ năng lực (`Nexora Profile.pdf`) gửi khách đã có trang "Our management team", nên khách đọc profile xong lên web thì không thấy ai. Sếp muốn có một trang chung giới thiệu những người chủ chốt, bấm vào từng người thì mở trang riêng của họ. Hai mục tiêu, do sếp nêu:

1. Khách B2B tin công ty hơn và gửi liên hệ.
2. Xây thương hiệu cá nhân: ai search tên lãnh đạo trên Google cũng ra trang này.

## 2. Phạm vi

**Làm:**
- Trang chung `/leadership` (bản Việt `/vi/leadership`).
- Hai trang cá nhân: `/leadership/dang-nhat-duy` (sếp, CEO) và `/leadership/trinh-ngoc-luong-nguyen` (anh Trịnh Ngọc Lương Nguyên, COO). Hai người cùng là đồng sáng lập. Sếp chốt chỉ hai người.
- Dải "Những người dẫn dắt" nhỏ trong mục 07 của trang chủ.
- Mục "Lãnh đạo" trên menu chính.
- Dữ liệu cho Google (schema.org), sitemap, metadata.

**Không làm:**
- Không thêm người hay khối nào vào mục 08 Liên hệ. Sếp đã bỏ ý "Bạn sẽ làm việc trực tiếp với".
- Không lưu nội dung trên WordPress (xem mục 4).
- Không có trang cho CTO hay nhân sự khác ở đợt này.
- Không có blog, bài báo hay dự án theo từng người. Có thể thêm sau.

**Coi là hỏng dù chạy được nếu:**
- Hồ sơ trông sơ sài (ảnh selfie, tiểu sử một dòng). Khi đó trang làm công ty trông nhỏ hơn thực tế.
- Lộ số điện thoại cá nhân hay email cá nhân ngoài email công ty.
- Bố cục mục 07 bị lệch hoặc đè ở bất kỳ khổ màn hình nào. Sếp đã bắt lỗi này ở mockup.
- Bản tiếng Việt và tiếng Anh lệch nhau (một bên có nội dung, bên kia trống).

## 3. Ràng buộc

- Next.js 16 App Router, `next-intl` với `localePrefix: 'as-needed'`: tiếng Anh không có tiền tố, tiếng Việt có `/vi`. Dùng `localeHref`, `buildAlternates` trong `src/lib/seo.ts`.
- Giao diện Gold/Graphite hiện có: `src/app/globals.css`, `src/app/subpages.css`. Dùng lại `SubHero`, `SubMeta`, `SubCta` trong `src/components/subpages/`.
- PRODUCT.md: tránh kiểu template SaaS, motion phải có chủ đích, bắt buộc tôn trọng `prefers-reduced-motion`, contrast AA, song ngữ bình đẳng.
- Quy tắc dự án: file kebab-case, file code dưới 200 dòng.
- `npm run lint` hiện đang hỏng (ESLint config lỗi từ trước). Không dùng lint làm tiêu chí xong việc.

## 4. Các cách đã cân nhắc

**Nơi lưu nội dung.**
1. *Trong code* (sếp chọn): dữ liệu cố định nằm trong một file TS, câu chữ nằm trong `src/messages/{vi,en}.json`. Ít chỗ hỏng, song ngữ luôn đi đôi, làm nhanh. Đổi lại, mỗi lần sửa phải deploy.
2. *WordPress* như Careers và Case studies: sếp tự sửa được, nhưng tốn công gấp mấy lần (loại nội dung mới, trường mới, API route, song ngữ, dự phòng khi WP lỗi). Với hai người, một năm sửa vài lần thì không đáng. Sau này nhiều người hơn thì chuyển sang.

**Chỗ đặt trên trang chủ.**
- A. Dải nhỏ trong mục 07 "The people behind the code" (sếp chọn).
- B. Thẻ CEO cạnh form ở mục 08 Liên hệ. Sếp không chọn.

## 5. Thiết kế đã chốt

Bố cục bám theo mockup sếp đã duyệt. Phần nào ghi *(em đề xuất)* là quyết định của em, sếp chưa xác nhận riêng.

### 5.1 Dữ liệu

`src/lib/leadership.ts` chứa dữ liệu không cần dịch, theo thứ tự hiển thị:

```ts
interface Leader {
  slug: 'dang-nhat-duy' | 'trinh-ngoc-luong-nguyen';
  name: string;          // tên tiếng Việt có dấu, dùng ở cả hai ngôn ngữ
  altName: string;       // 'Richard Dang' / 'Luong Nguyen'
  initials: string;      // cho khung giữ chỗ khi chưa có ảnh
  photo?: string;        // '/images/leadership/<slug>.jpg', 4:5
  since: number;         // năm vào Nexora
  email: string;         // chỉ email công ty
  links: { linkedin?: string; facebook?: string; website?: string };
}
```

Câu chữ cần dịch (chức danh, câu tóm tắt, tiểu sử, câu mở đầu) nằm trong `leadership.people.<slug>` của hai file messages. Câu chữ chung của trang (tiêu đề, nhãn "Giới thiệu", "Kết nối"…, và giá trị "Làm việc tại" là "TP. Hồ Chí Minh" / "Ho Chi Minh City" dùng chung cho cả hai người) nằm trong `leadership.*`. Link nào trống thì ẩn dòng đó, không hiện dòng rỗng.

Mỗi slug chỉ khai báo một lần trong `leadership.ts`, mọi nơi khác (route, sitemap, link, JSON-LD) đều lấy từ đó. Slug lấy theo họ tên đầy đủ bỏ dấu, cùng quy tắc cho cả hai người.

Email: sếp yêu cầu hiện email trên trang cá nhân. Dùng email công ty đứng tên từng người, hiện trên trang và trong JSON-LD.

### 5.2 Trang chủ, mục 07 (`src/components/home/company-section.tsx`)

- Dải "Những người dẫn dắt" nằm **trong cột chữ bên phải** (`.about-copy`), ngay sau danh sách giá trị 01/02/03. Dùng cùng kiểu dòng kẻ ngang với danh sách giá trị.
- Dòng tiêu đề: "Những người dẫn dắt" bên trái, "Xem tất cả →" bên phải (link tới `/leadership`).
- Mỗi người một dòng: ảnh tròn khoảng 40px, tên (khoảng 17px) và chức danh nhỏ màu vàng đồng bên dưới, "Xem hồ sơ ↗" dồn phải. Cả dòng là một link.
- Dữ liệu lấy từ cùng nguồn với trang lãnh đạo: `leadership.ts` cộng `leadership.people.<slug>` trong messages, không tạo key riêng trong `home.*`. Nhãn "Những người dẫn dắt" / "Xem tất cả" đặt trong `leadership.*`.
- **Mục 07 hiện tại:** `.about-layout` là lưới `1fr 1fr`, `gap: 10%`, `align-items: center`. `.about-art` khoá `aspect-ratio: 0.9` và được canh giữa theo chiều dọc.
- **Yêu cầu mới, trên máy tính (từ 1024px):**
  - Khung xanh "Local roots" và cột chữ phải **thẳng mép trên và mép dưới**.
  - Chiều rộng khung xanh luôn bằng đúng cột của nó.
  - Chiều cao khung xanh không thấp hơn `chiều rộng ÷ 0.9` (chiều cao hiện tại), và kéo dài thêm khi cột chữ cao hơn.
  - Khung xanh **không được nở ngang đè sang cột chữ**. Ở mockup, việc giữ `aspect-ratio` trong khi kéo giãn chiều cao đã gây đúng lỗi này.
  - Nếu khung xanh cao hơn cột chữ, cột chữ phải xử lý để hai mép dưới vẫn bằng nhau.
  - Cách làm để builder quyết.
- Trên điện thoại (bố cục một cột), dải lãnh đạo nằm dưới danh sách giá trị, hai dòng mỏng. Khung xanh giữ tỉ lệ như hiện tại.
- Motion: không thêm hiệu ứng mới. Trong mục 07 chỉ tiêu đề h2 có hiệu ứng hiện ra (`scroll-scenes.ts` dòng 120), danh sách giá trị và khung xanh thì không. Dải lãnh đạo làm theo danh sách giá trị.

### 5.3 Trang `/leadership`

- `SubHero`: breadcrumb "Trang chủ / Leadership", nhãn trạng thái "Ban lãnh đạo / 02 người", tiêu đề "Người đứng sau *mỗi cam kết.*" (chữ in nghiêng màu vàng đồng). Câu dẫn: "Hai người điều hành Nexora Technology từ TP. Hồ Chí Minh. Một người lo định hướng và khách hàng, một người lo vận hành và bàn giao." Tiêu đề và câu dẫn là **bản nháp của em**, sếp sẽ sửa. Bản tiếng Anh dịch theo.
- Thân trang nền ivory: dòng đánh dấu "01 — 02 / Leadership team", rồi hai cột, mỗi cột một người:
  - ảnh 4:5;
  - "01 / CEO · Co-founder" (mono, vàng đồng);
  - tên lớn;
  - tên phụ (mono, xám);
  - một câu về việc người đó phụ trách;
  - "Xem hồ sơ ↗".
- Ảnh người thứ hai thấp hơn ảnh đầu khoảng 9vw (tối đa 140px). Trên điện thoại thì xếp thẳng, không so le.
- Rê chuột: ảnh phóng nhẹ (scale 1.015), mũi tên dịch chéo. Tắt cả hai khi `prefers-reduced-motion`.
- Cuối trang: `SubCta` mặc định trỏ về `/#contact`.

### 5.4 Trang cá nhân `/leadership/[slug]`

- **Phần đầu (graphite)**, chia hai cột 1.35 : 0.65:
  - Trái:
    - breadcrumb "Trang chủ / Leadership / <tên>", nhãn trạng thái là chức danh;
    - H1 là tên tiếng Việt, tách hai dòng, dòng sau màu vàng đồng;
    - dòng mono "<tên phụ> · <chức danh tiếng Anh>";
    - câu tóm tắt một hai câu.
  - Phải: ảnh 4:5.
  - Dưới cùng: `SubMeta` gồm Chức vụ · Công ty · Tại Nexora từ · Làm việc tại. Mục nào chưa có giá trị thì `SubMeta` tự ẩn. Chấp nhận được khi xem thử, nhưng phải đủ bốn mục trước ngày lên site.
  - Trên điện thoại, ảnh lên trước và rộng khoảng một nửa màn hình để tên vẫn hiện trên màn hình đầu.
- **01 / Giới thiệu:** câu mở đầu chữ lớn (font display), rồi các đoạn tiểu sử.
- **02 / Kết nối:** mỗi kênh một dòng gồm nhãn mono, giá trị chữ lớn và ↗, theo thứ tự LinkedIn, Facebook, Email (`mailto:`), Website cá nhân. Link ngoài mở tab mới với `rel="noopener"`. Kênh nào trống thì ẩn.
- **03 / Lãnh đạo khác:** thẻ dẫn sang người còn lại.
- `SubCta` cuối trang.
- Slug lạ thì 404 (`dynamicParams = false`, `generateStaticParams` lấy từ `leadership.ts`).

### 5.5 Menu và footer

- Menu chính: thêm "Lãnh đạo" / "Leadership", đứng sau "Về Nexora" và trước "Journal" (đầu mảng `pages` trong `site-header.tsx`), có `aria-current` khi ở trang lãnh đạo. Menu điện thoại cũng có.
- Footer: thêm link "Lãnh đạo" cạnh Case study / Journal / Tuyển dụng *(em đề xuất)*.

### 5.6 Google và chia sẻ link

- **Title:**
  - VI: "Đặng Nhật Duy (Richard Dang) — CEO, Nexora Technology".
  - EN: "Richard Dang (Đặng Nhật Duy) — CEO, Nexora Technology" *(em đề xuất: tên ngôn ngữ đó đứng trước)*.
  - Dùng `title: { absolute: … }`, vì layout gốc tự thêm hậu tố "| Nexora Technology".
  - Description lấy từ câu tóm tắt.
- `alternates` dùng `buildAlternates(locale, '/leadership/<slug>')`. Open Graph dùng `type: 'profile'` với ảnh chân dung của người đó. Chưa có ảnh thì dùng `OG_IMAGES` mặc định.
- **JSON-LD trên trang cá nhân:** `ProfilePage` có `mainEntity` là `Person` gồm:
  - `@id`: **một id duy nhất cho cả hai ngôn ngữ**, lấy theo URL tiếng Anh không tiền tố: `https://nexoratechno.com/leadership/<slug>#person`. `url` thì là URL của trang đang xem;
  - `name`, `alternateName`, `jobTitle`, `image`, `url`, `email`;
  - `sameAs`: các link LinkedIn, Facebook, web cá nhân đang có;
  - `worksFor`: trỏ `@id` của Organization.
- **Organization trong `src/app/[locale]/layout.tsx`:** thêm `@id: 'https://nexoratechno.com/#organization'`. Thêm `founder` là mảng hai phần tử, trỏ tới `@id` Person của sếp và của anh Nguyên (id chung ở trên, giống nhau ở cả hai ngôn ngữ).
- **Sitemap (`src/app/sitemap.ts`):** thêm `/leadership` vào `STATIC_PAGES`. Thêm hai trang cá nhân cho cả hai ngôn ngữ bằng danh sách lấy từ `leadership.ts`, tách khỏi phần dữ liệu WordPress.

### 5.7 Ảnh

- File `public/images/leadership/<slug>.jpg`, tỉ lệ 4:5, khoảng 1200×1500, dưới 250 KB. Thẻ `<img>` có `width`/`height` và `alt` là tên người. Ảnh ở phần đầu trang cá nhân dùng `fetchpriority="high"`, các ảnh khác `loading="lazy"`.
- Chưa có ảnh thì hiện khung giữ chỗ như mockup: nền graphite, nét gạch chéo, chữ cái đầu màu vàng đồng.

## 6. Nội dung sếp cần cung cấp (chặn ngày lên site, không chặn việc code)

| Mục | Sếp | Anh Nguyên |
|---|---|---|
| Ảnh chân dung riêng 4:5, cùng phong cách | cần | cần |
| Họ tên đầy đủ có dấu | Đặng Nhật Duy | Trịnh Ngọc Lương Nguyên |
| Câu tóm tắt + tiểu sử, VI và EN | cần | cần |
| LinkedIn / Facebook / web cá nhân | cần | cần |
| Năm vào Nexora | 2025 | cần |
| Đồng ý cho đưa thông tin lên web | — | cần |

Email lấy từ profile: `dnduy@nexoratechno.com`, `tnlnguyen@nexoratechno.com`. Không đưa số điện thoại lên web.

*(Em đề xuất)* `.github/workflows/deploy.yml` chỉ deploy khi có push lên `main`. Vì vậy code xong để trên nhánh riêng, **chỉ merge vào `main` khi cả hai người có đủ ảnh, họ tên, năm vào Nexora và tiểu sử song ngữ**. Không làm cờ bật/tắt tính năng. Khung giữ chỗ ảnh chỉ dùng để xem thử ở máy local, không lên site thật.

## 7. Danh tính hai người (sếp đã xác nhận)

| | Sếp | Anh Nguyên |
|---|---|---|
| `name` (H1, cả hai ngôn ngữ) | Đặng Nhật Duy | Trịnh Ngọc Lương Nguyên |
| `altName` | Richard Dang | Luong Nguyen |
| Slug | `dang-nhat-duy` | `trinh-ngoc-luong-nguyen` |
| Nhãn chức danh | CEO · Co-founder | COO · Co-founder |
| Tên đầy đủ tiếng Anh của chức danh | Chief Executive Officer | Chief Operations Officer |

Cả hai là đồng sáng lập (sếp xác nhận 05/12/2026). *(Em đề xuất)* Dùng "Co-founder" cho cả hai thay vì "Founder" cho riêng sếp, vì công ty có hai người sáng lập. Bản tiếng Việt ghi "Đồng sáng lập".

## 8. Để builder tự quyết

- Chia component (ví dụ `leadership-listing.tsx`, `leader-profile-view.tsx`, `leader-strip.tsx`) và CSS (thêm vào `subpages.css` hay file riêng), miễn mỗi file dưới 200 dòng.
- Cách CSS để khung xanh mục 07 bám chiều cao cột chữ (yêu cầu ở 5.2).
- Viết hàm JSON-LD thành hàm thuần trong `src/lib/` để test được.

## 9. Kiểm tra trước khi coi là xong

- `node --test` cho hàm thuần mới: dựng JSON-LD Person (bỏ `sameAs` rỗng; `@id` giống nhau ở `vi` và `en`, còn `url` khác nhau) và lọc link trống.
- `npm run build` chạy qua, có sinh trang tĩnh cho 2 ngôn ngữ × (1 trang chung + 2 trang cá nhân).
- Mở trên trình duyệt ở 375, 768, 1024, 1280, 1440, 1920px:
  - không đè, không cuộn ngang;
  - mục 07 thẳng mép dưới ở khổ ≥1024px;
  - bật reduced motion thì không còn chuyển động.
- Dán URL trang cá nhân vào Rich Results Test, không báo lỗi `ProfilePage`/`Person`.
- Kiểm tra `/vi/leadership/xyz` trả 404, `hreflang` của hai bản trỏ đúng nhau.
