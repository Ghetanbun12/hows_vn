# ECommerce

Khung dự án React và ASP.NET Core API; hiện chỉ có cấu hình, chưa có chức năng bán hàng.

## Cấu trúc

- `frontend/ecommerce-web`: React, TypeScript, Vite, Tailwind CSS, Biome; mã nguồn đặt trong `src`.
- `backend/src/ECommerce.Api`: ASP.NET Core Web API; solution nằm tại `backend/ECommerce.slnx`.
- `frontend/ecommerce-web/src/app`: vị trí dự kiến cho router và providers.
- `frontend/ecommerce-web/src/features`: vị trí dự kiến cho các tính năng theo nghiệp vụ.
- `frontend/ecommerce-web/src/shared`: vị trí dự kiến cho thành phần và tiện ích dùng chung.
- `frontend/ecommerce-web/src/pages`: vị trí dự kiến cho các trang.

## Cấu hình môi trường và SQL Server

Tạo file `.env` ở thư mục gốc rồi khởi động SQL Server (hoặc dùng SQL Server cài sẵn trên máy):

```powershell
Copy-Item .env.example .env
docker compose up -d sqlserver
```

API đọc connection string theo cấu hình .NET chuẩn `ConnectionStrings:DefaultConnection`; biến môi trường tương ứng là `ConnectionStrings__DefaultConnection`. Mặc định trong `backend/src/ECommerce.Api/appsettings.Development.json` đã cấu hình sẵn kết nối tới `(localdb)\MSSQLLocalDB` với database `hows_vn`.

Nếu cần ghi đè trong PowerShell trước khi chạy API (ví dụ khi dùng Docker SQL Server):

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=localhost,1433;Database=hows_vn;User Id=sa;Password=LocalDev@12345;TrustServerCertificate=True;"
```

Hoặc dùng LocalDB / Windows Authentication:

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=(localdb)\MSSQLLocalDB;Database=hows_vn;Trusted_Connection=True;TrustServerCertificate=True;"
```

Hoặc lưu riêng cho môi trường phát triển bằng .NET User Secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=hows_vn;User Id=sa;Password=LocalDev@12345;TrustServerCertificate=True;" --project backend/src/ECommerce.Api
```

Không dùng mật khẩu mẫu trong môi trường production.

## Chạy dự án

Frontend:

```powershell
cd frontend/ecommerce-web
Copy-Item .env.example .env
pnpm install
pnpm dev
```

Backend:

```powershell
dotnet restore backend/ECommerce.slnx
dotnet run --project backend/src/ECommerce.Api
```

Vite chạy mặc định tại `http://localhost:5173`, API tại `http://localhost:5234` (có thể thay đổi qua `FE_HOST`, `FE_PORT`, `FE_PREVIEW_PORT`, `FE_URL`, `BE_HOST`, `BE_PORT`, `BE_URL` trong file `.env` ở thư mục gốc). Proxy chuyển tiếp `/api` và `/health` tới API. Endpoint kiểm tra trạng thái là `/health`.


/* ========== 1. KHÁCH HÀNG ========== */
CREATE TABLE MembershipTiers (
    TierId          INT IDENTITY PRIMARY KEY,
    Name            NVARCHAR(50)  NOT NULL UNIQUE,
    MinSpent        DECIMAL(18,0) NOT NULL DEFAULT 0 CHECK (MinSpent >= 0),
    DiscountPercent DECIMAL(5,2)  NOT NULL DEFAULT 0 CHECK (DiscountPercent BETWEEN 0 AND 100)
);

CREATE TABLE Roles (
    RoleId      INT          NOT NULL PRIMARY KEY,
    Name        VARCHAR(20)  NOT NULL UNIQUE,
    Description NVARCHAR(200) NULL
);
INSERT INTO Roles (RoleId, Name, Description) VALUES
    (1, 'guest',      N'Khách vãng lai'),
    (2, 'user',       N'Khách có tài khoản'),
    (3, 'admin',      N'Quản lý sản phẩm, kho, đơn hàng'),
    (4, 'superadmin', N'Toàn quyền, quản lý tài khoản admin');

CREATE TABLE Users (
    UserId       INT IDENTITY PRIMARY KEY,
    Email        NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255)  NOT NULL,   -- chỉ lưu mật khẩu đã băm
    FullName     NVARCHAR(150) NOT NULL,
    Phone        VARCHAR(20)   NULL,
    RoleId       INT           NOT NULL DEFAULT 2 REFERENCES Roles(RoleId),
    TierId       INT           NULL REFERENCES MembershipTiers(TierId),
    CreatedAt    DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Addresses (
    AddressId    INT IDENTITY PRIMARY KEY,
    UserId       INT           NOT NULL REFERENCES Users(UserId),
    ReceiverName NVARCHAR(150) NOT NULL,
    Phone        VARCHAR(20)   NOT NULL,
    Line1        NVARCHAR(255) NOT NULL,
    Ward         NVARCHAR(100) NULL,
    District     NVARCHAR(100) NULL,
    Province     NVARCHAR(100) NOT NULL,
    CountryCode  CHAR(2)       NOT NULL DEFAULT 'VN',
    IsDefault    BIT           NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX UX_Addresses_Default ON Addresses(UserId) WHERE IsDefault = 1;

/* ========== 2. SẢN PHẨM ========== */
CREATE TABLE Categories (
    CategoryId INT IDENTITY PRIMARY KEY,
    Slug       VARCHAR(150) NOT NULL UNIQUE,
    SortOrder  INT          NOT NULL DEFAULT 0
);
CREATE TABLE CategoryTranslations (
    CategoryId INT           NOT NULL REFERENCES Categories(CategoryId),
    Lang       CHAR(2)       NOT NULL CHECK (Lang IN ('vi','en')),
    Name       NVARCHAR(150) NOT NULL,
    PRIMARY KEY (CategoryId, Lang)
);

CREATE TABLE SubCategories (
    SubCategoryId INT IDENTITY PRIMARY KEY,
    CategoryId    INT           NOT NULL REFERENCES Categories(CategoryId),
    Slug          VARCHAR(150)  NOT NULL UNIQUE,
    NameVi        NVARCHAR(150) NOT NULL,
    NameEn        NVARCHAR(150) NOT NULL,
    SortOrder     INT           NOT NULL DEFAULT 0
);

-- Mỗi màu là 1 sản phẩm (như LIDER); StyleCode gom các màu cùng mẫu
CREATE TABLE Products (
    ProductId   INT IDENTITY PRIMARY KEY,
    SubCategoryId INT         NOT NULL REFERENCES SubCategories(SubCategoryId),
    StyleCode   VARCHAR(50)   NOT NULL,
    Slug        VARCHAR(200)  NOT NULL UNIQUE,
    ColorName   NVARCHAR(50)  NULL,
    Price       DECIMAL(18,0) NOT NULL CHECK (Price >= 0),   -- VND
    SalePrice   DECIMAL(18,0) NULL CHECK (SalePrice >= 0),
    Status      VARCHAR(15)   NOT NULL DEFAULT 'draft'
                CHECK (Status IN ('draft','coming_soon','active','archived')),
    PublishedAt DATETIME2(0)  NULL,
    CHECK (SalePrice <= Price)
);
CREATE INDEX IX_Products_Category ON Products(SubCategoryId, Status);
CREATE INDEX IX_Products_Style ON Products(StyleCode);

CREATE TABLE ProductTranslations (
    ProductId   INT           NOT NULL REFERENCES Products(ProductId),
    Lang        CHAR(2)       NOT NULL CHECK (Lang IN ('vi','en')),
    Name        NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    PRIMARY KEY (ProductId, Lang)
);

CREATE TABLE Sizes (
    SizeId    INT IDENTITY PRIMARY KEY,
    Code      VARCHAR(10) NOT NULL UNIQUE,   -- S, M, L, FREE...
    SortOrder INT         NOT NULL DEFAULT 0
);

CREATE TABLE ProductVariants (
    VariantId INT IDENTITY PRIMARY KEY,
    ProductId INT         NOT NULL REFERENCES Products(ProductId),
    SizeId    INT         NOT NULL REFERENCES Sizes(SizeId),
    Sku       VARCHAR(50) NOT NULL UNIQUE,
    UNIQUE (ProductId, SizeId)
);

CREATE TABLE ProductImages (
    ImageId   INT IDENTITY PRIMARY KEY,
    ProductId INT           NOT NULL REFERENCES Products(ProductId),
    Url       NVARCHAR(500) NOT NULL,
    SortOrder INT           NOT NULL DEFAULT 0   -- 0: ảnh chính, 1: ảnh khi rê chuột
);

/* ========== 3. CỬA HÀNG & TỒN KHO ========== */
CREATE TABLE Stores (
    StoreId     INT IDENTITY PRIMARY KEY,
    Name        NVARCHAR(150) NOT NULL,
    Address     NVARCHAR(300) NOT NULL,
    CountryCode CHAR(2)       NOT NULL DEFAULT 'VN',
    Type        VARCHAR(10)   NOT NULL CHECK (Type IN ('store','stockist','warehouse'))
);

CREATE TABLE Inventory (
    StoreId   INT NOT NULL REFERENCES Stores(StoreId),
    VariantId INT NOT NULL REFERENCES ProductVariants(VariantId),
    OnHand    INT NOT NULL DEFAULT 0 CHECK (OnHand >= 0),
    Reserved  INT NOT NULL DEFAULT 0 CHECK (Reserved >= 0),  -- đang giữ cho đơn chưa xuất
    PRIMARY KEY (StoreId, VariantId),
    CHECK (Reserved <= OnHand)
);

/* ========== 4. GIỎ HÀNG & KHUYẾN MÃI ========== */
CREATE TABLE Carts (
    CartId       INT IDENTITY PRIMARY KEY,
    UserId       INT              NULL REFERENCES Users(UserId),
    SessionToken UNIQUEIDENTIFIER NULL,          -- khách chưa đăng nhập
    UpdatedAt    DATETIME2(0)     NOT NULL DEFAULT SYSUTCDATETIME(),
    CHECK (UserId IS NOT NULL OR SessionToken IS NOT NULL)
);
CREATE TABLE CartItems (
    CartId    INT NOT NULL REFERENCES Carts(CartId),
    VariantId INT NOT NULL REFERENCES ProductVariants(VariantId),
    Quantity  INT NOT NULL CHECK (Quantity > 0),
    PRIMARY KEY (CartId, VariantId)
);

CREATE TABLE Vouchers (
    VoucherId     INT IDENTITY PRIMARY KEY,
    Code          VARCHAR(30)   NOT NULL UNIQUE,
    DiscountType  VARCHAR(10)   NOT NULL CHECK (DiscountType IN ('percent','amount')),
    DiscountValue DECIMAL(18,2) NOT NULL CHECK (DiscountValue > 0),
    MinOrder      DECIMAL(18,0) NOT NULL DEFAULT 0,
    UsageLimit    INT           NULL,
    StartsAt      DATETIME2(0)  NOT NULL,
    EndsAt        DATETIME2(0)  NOT NULL,
    CHECK (EndsAt > StartsAt),
    CHECK (DiscountType <> 'percent' OR DiscountValue <= 100)
);

/* ========== 5. ĐƠN HÀNG ========== */
CREATE TABLE Orders (
    OrderId        INT IDENTITY PRIMARY KEY,
    OrderCode      VARCHAR(20)   NOT NULL UNIQUE,
    UserId         INT           NULL REFERENCES Users(UserId),   -- NULL: mua không cần tài khoản
    VoucherId      INT           NULL REFERENCES Vouchers(VoucherId),
    Status         VARCHAR(15)   NOT NULL DEFAULT 'pending'
                   CHECK (Status IN ('pending','confirmed','shipping','completed','cancelled','returned')),
    -- Lưu bản sao thông tin nhận hàng tại thời điểm đặt
    ReceiverName   NVARCHAR(150) NOT NULL,
    Phone          VARCHAR(20)   NOT NULL,
    Email          NVARCHAR(255) NULL,
    ShipAddress    NVARCHAR(500) NOT NULL,
    CountryCode    CHAR(2)       NOT NULL DEFAULT 'VN',
    Subtotal       DECIMAL(18,0) NOT NULL CHECK (Subtotal >= 0),
    DiscountAmount DECIMAL(18,0) NOT NULL DEFAULT 0 CHECK (DiscountAmount >= 0),
    ShippingFee    DECIMAL(18,0) NOT NULL DEFAULT 0 CHECK (ShippingFee >= 0),
    Total          AS (Subtotal - DiscountAmount + ShippingFee) PERSISTED,
    CreatedAt      DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
CREATE INDEX IX_Orders_User ON Orders(UserId, CreatedAt DESC);

CREATE TABLE OrderItems (
    OrderItemId INT IDENTITY PRIMARY KEY,
    OrderId     INT           NOT NULL REFERENCES Orders(OrderId),
    VariantId   INT           NOT NULL REFERENCES ProductVariants(VariantId),
    StoreId     INT           NOT NULL REFERENCES Stores(StoreId),  -- kho đang giữ hàng
    ProductName NVARCHAR(200) NOT NULL,   -- giữ tên, giá lúc mua
    SizeCode    VARCHAR(10)   NOT NULL,
    UnitPrice   DECIMAL(18,0) NOT NULL CHECK (UnitPrice >= 0),
    Quantity    INT           NOT NULL CHECK (Quantity > 0),
    LineTotal   AS (UnitPrice * Quantity) PERSISTED
);
CREATE INDEX IX_OrderItems_Order ON OrderItems(OrderId);

CREATE TABLE Payments (
    PaymentId      INT IDENTITY PRIMARY KEY,
    OrderId        INT           NOT NULL REFERENCES Orders(OrderId),
    Method         VARCHAR(20)   NOT NULL CHECK (Method IN ('cod','bank','momo','vnpay','card','paypal')),
    Status         VARCHAR(10)   NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending','paid','failed','refunded')),
    Amount         DECIMAL(18,0) NOT NULL CHECK (Amount >= 0),
    TransactionRef VARCHAR(100)  NULL,
    PaidAt         DATETIME2(0)  NULL
);

CREATE TABLE Shipments (
    ShipmentId   INT IDENTITY PRIMARY KEY,
    OrderId      INT           NOT NULL REFERENCES Orders(OrderId),
    StoreId      INT           NOT NULL REFERENCES Stores(StoreId),  -- kho xuất
    Carrier      NVARCHAR(100) NULL,
    TrackingCode VARCHAR(100)  NULL,
    ShippedAt    DATETIME2(0)  NULL,
    DeliveredAt  DATETIME2(0)  NULL
);

/* ========== 6. BỘ SƯU TẬP, LOOKBOOK, NỘI DUNG ========== */
CREATE TABLE Collections (
    CollectionId INT IDENTITY PRIMARY KEY,
    Slug         VARCHAR(200)  NOT NULL UNIQUE,
    Name         NVARCHAR(200) NOT NULL,
    CoverUrl     NVARCHAR(500) NULL,
    ReleasedAt   DATE          NULL
);
CREATE TABLE CollectionProducts (
    CollectionId INT NOT NULL REFERENCES Collections(CollectionId),
    ProductId    INT NOT NULL REFERENCES Products(ProductId),
    SortOrder    INT NOT NULL DEFAULT 0,
    PRIMARY KEY (CollectionId, ProductId)
);
CREATE TABLE Looks (
    LookId       INT IDENTITY PRIMARY KEY,
    CollectionId INT           NOT NULL REFERENCES Collections(CollectionId),
    MediaUrl     NVARCHAR(500) NOT NULL,
    SortOrder    INT           NOT NULL DEFAULT 0
);
CREATE TABLE LookProducts (     -- sản phẩm được gắn trên ảnh lookbook
    LookId    INT NOT NULL REFERENCES Looks(LookId),
    ProductId INT NOT NULL REFERENCES Products(ProductId),
    PRIMARY KEY (LookId, ProductId)
);

CREATE TABLE Pages (            -- giới thiệu, liên hệ, chính sách
    PageId  INT IDENTITY PRIMARY KEY,
    Slug    VARCHAR(200)  NOT NULL,
    Lang    CHAR(2)       NOT NULL CHECK (Lang IN ('vi','en')),
    Title   NVARCHAR(200) NOT NULL,
    Content NVARCHAR(MAX) NOT NULL,
    UNIQUE (Slug, Lang)
);
CREATE TABLE Banners (
    BannerId  INT IDENTITY PRIMARY KEY,
    MediaUrl  NVARCHAR(500) NOT NULL,
    MediaType VARCHAR(10)   NOT NULL CHECK (MediaType IN ('image','video')),
    LinkUrl   NVARCHAR(500) NULL,
    SortOrder INT           NOT NULL DEFAULT 0,
    IsActive  BIT           NOT NULL DEFAULT 1
);
CREATE TABLE NewsletterSubscribers (
    Email        NVARCHAR(255) NOT NULL PRIMARY KEY,
    SubscribedAt DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);

/* ========== 7. BỔ SUNG ========== */
CREATE TABLE OrderStatusHistory (
    HistoryId INT IDENTITY PRIMARY KEY,
    OrderId   INT           NOT NULL REFERENCES Orders(OrderId),
    Status    VARCHAR(15)   NOT NULL
              CHECK (Status IN ('pending','confirmed','shipping','completed','cancelled','returned')),
    ChangedBy INT           NULL REFERENCES Users(UserId),   -- NULL: hệ thống/khách vãng lai
    Note      NVARCHAR(300) NULL,
    ChangedAt DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE InventoryTransactions (   -- lịch sử nhập, xuất, điều chỉnh kho
    TransactionId INT IDENTITY PRIMARY KEY,
    StoreId       INT          NOT NULL,
    VariantId     INT          NOT NULL,
    Quantity      INT          NOT NULL CHECK (Quantity <> 0),  -- dương: nhập, âm: xuất
    Type          VARCHAR(10)  NOT NULL CHECK (Type IN ('import','sale','return','transfer','adjust')),
    OrderId       INT          NULL REFERENCES Orders(OrderId),
    CreatedBy     INT          NULL REFERENCES Users(UserId),
    CreatedAt     DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    FOREIGN KEY (StoreId, VariantId) REFERENCES Inventory(StoreId, VariantId)
);

CREATE TABLE Returns (                 -- yêu cầu đổi/trả
    ReturnId  INT IDENTITY PRIMARY KEY,
    OrderId   INT           NOT NULL REFERENCES Orders(OrderId),
    Type      VARCHAR(10)   NOT NULL CHECK (Type IN ('exchange','refund')),
    Reason    NVARCHAR(500) NOT NULL,
    Status    VARCHAR(10)   NOT NULL DEFAULT 'requested'
              CHECK (Status IN ('requested','approved','rejected','completed')),
    CreatedAt DATETIME2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
CREATE TABLE ReturnItems (
    ReturnId    INT NOT NULL REFERENCES Returns(ReturnId),
    OrderItemId INT NOT NULL REFERENCES OrderItems(OrderItemId),
    Quantity    INT NOT NULL CHECK (Quantity > 0),
    PRIMARY KEY (ReturnId, OrderItemId)
);

CREATE TABLE UserTokens (              -- quên mật khẩu, xác thực email, đăng nhập
    TokenId   INT IDENTITY PRIMARY KEY,
    UserId    INT          NOT NULL REFERENCES Users(UserId),
    Type      VARCHAR(15)  NOT NULL CHECK (Type IN ('reset_password','verify_email','refresh')),
    TokenHash VARCHAR(255) NOT NULL UNIQUE,
    ExpiresAt DATETIME2(0) NOT NULL,
    UsedAt    DATETIME2(0) NULL
);
GO