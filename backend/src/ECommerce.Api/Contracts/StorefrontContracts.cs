namespace ECommerce.Api.Contracts;

public record StorefrontBannerDto(
    int BannerId,
    string MediaUrl,
    string MediaType,
    string? LinkUrl);

public record StorefrontSubCategoryDto(
    int SubCategoryId,
    string Slug,
    string NameVi,
    string NameEn);

public record StorefrontCategoryDto(
    int CategoryId,
    string Slug,
    string NameVi,
    string NameEn,
    IReadOnlyList<StorefrontSubCategoryDto> SubCategories);

public record StorefrontProductCardDto(
    int ProductId,
    string StyleCode,
    string Slug,
    string? ColorName,
    decimal Price,
    decimal? SalePrice,
    string NameVi,
    string NameEn,
    string CategorySlug,
    string SubCategorySlug,
    string SubCategoryNameVi,
    string? PrimaryImageUrl,
    string? HoverImageUrl,
    int TotalAvailable);

public record StorefrontHomeDto(
    IReadOnlyList<StorefrontBannerDto> Banners,
    IReadOnlyList<StorefrontCategoryDto> Categories,
    IReadOnlyList<StorefrontProductCardDto> FeaturedProducts);

public record StorefrontColorOptionDto(
    int ProductId,
    string Slug,
    string? ColorName,
    string? PrimaryImageUrl);

public record StorefrontSizeOptionDto(
    int VariantId,
    int SizeId,
    string SizeCode,
    string Sku,
    int Available);

public record StorefrontProductDetailDto(
    int ProductId,
    string StyleCode,
    string Slug,
    string? ColorName,
    decimal Price,
    decimal? SalePrice,
    string NameVi,
    string? DescriptionVi,
    string NameEn,
    string? DescriptionEn,
    string CategorySlug,
    string CategoryNameVi,
    string SubCategorySlug,
    string SubCategoryNameVi,
    IReadOnlyList<string> Images,
    IReadOnlyList<StorefrontColorOptionDto> Colors,
    IReadOnlyList<StorefrontSizeOptionDto> Sizes);
