namespace ECommerce.Api.Contracts;

public record SubCategoryDto(
    int SubCategoryId,
    int CategoryId,
    string Slug,
    string NameVi,
    string NameEn,
    int SortOrder);

public record CategoryDto(
    int CategoryId,
    string Slug,
    int SortOrder,
    string NameVi,
    string NameEn,
    IReadOnlyList<SubCategoryDto> SubCategories);

public record SaveCategoryRequest(
    string Slug,
    int SortOrder,
    string NameVi,
    string NameEn);

public record SaveSubCategoryRequest(
    int CategoryId,
    string Slug,
    string NameVi,
    string NameEn,
    int SortOrder);

public record SizeDto(int SizeId, string Code, int SortOrder);

public record SaveSizeRequest(string Code, int SortOrder);

public record StoreDto(int StoreId, string Name, string Address, string CountryCode, string Type);

public record SaveStoreRequest(string Name, string Address, string CountryCode, string Type);

public record ProductImageDto(int ImageId, int ProductId, string Url, int SortOrder);

public record SaveProductImageRequest(string Url, int SortOrder);

public record ProductVariantInventoryDto(
    int StoreId,
    string StoreName,
    int OnHand,
    int Reserved);

public record ProductVariantDto(
    int VariantId,
    int ProductId,
    int SizeId,
    string SizeCode,
    string Sku,
    int TotalOnHand,
    int TotalReserved,
    IReadOnlyList<ProductVariantInventoryDto> Inventories);

public record SaveProductVariantRequest(int SizeId, string Sku);

public record ProductListItemDto(
    int ProductId,
    int SubCategoryId,
    string SubCategoryNameVi,
    string StyleCode,
    string Slug,
    string? ColorName,
    decimal Price,
    decimal? SalePrice,
    string Status,
    DateTime? PublishedAt,
    string NameVi,
    string NameEn,
    string? PrimaryImageUrl,
    int VariantCount,
    int TotalOnHand);

public record ProductDetailDto(
    int ProductId,
    int SubCategoryId,
    string StyleCode,
    string Slug,
    string? ColorName,
    decimal Price,
    decimal? SalePrice,
    string Status,
    DateTime? PublishedAt,
    string NameVi,
    string? DescriptionVi,
    string NameEn,
    string? DescriptionEn,
    IReadOnlyList<ProductVariantDto> Variants,
    IReadOnlyList<ProductImageDto> Images);

public record SaveProductRequest(
    int SubCategoryId,
    string StyleCode,
    string Slug,
    string? ColorName,
    decimal Price,
    decimal? SalePrice,
    string Status,
    DateTime? PublishedAt,
    string NameVi,
    string? DescriptionVi,
    string NameEn,
    string? DescriptionEn);

public record InventoryItemDto(
    int StoreId,
    string StoreName,
    string StoreType,
    int VariantId,
    string Sku,
    int ProductId,
    string ProductNameVi,
    string StyleCode,
    string? ColorName,
    string SizeCode,
    int OnHand,
    int Reserved,
    int Available);

public record UpsertInventoryRequest(
    int StoreId,
    int VariantId,
    int OnHand,
    string? Note);

public sealed record UploadStorageOptions(
    string RootPath,
    string? PublicBaseUrl);
