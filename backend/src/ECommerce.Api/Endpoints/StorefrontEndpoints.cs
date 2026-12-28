using ECommerce.Api.Contracts;
using ECommerce.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Endpoints;

public static class StorefrontEndpoints
{
    public static IEndpointRouteBuilder MapStorefrontEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/storefront");

        group.MapGet("/home", async (AppDbContext db, CancellationToken ct) =>
        {
            var banners = await db.Banners
                .AsNoTracking()
                .Where(b => b.IsActive)
                .OrderBy(b => b.SortOrder)
                .ThenBy(b => b.BannerId)
                .Select(b => new StorefrontBannerDto(b.BannerId, b.MediaUrl, b.MediaType, b.LinkUrl))
                .ToListAsync(ct);

            var categories = await LoadCategoriesAsync(db, ct);

            var products = await db.Products
                .AsNoTracking()
                .Where(p => p.Status == "active")
                .Include(p => p.SubCategory)
                    .ThenInclude(sc => sc.Category)
                .Include(p => p.Translations)
                .Include(p => p.Images)
                .Include(p => p.Variants)
                    .ThenInclude(v => v.Inventories)
                .OrderByDescending(p => p.PublishedAt ?? DateTime.MinValue)
                .ThenByDescending(p => p.ProductId)
                .Take(12)
                .ToListAsync(ct);

            var featured = products.Select(MapProductCard).ToList();

            return Results.Ok(new StorefrontHomeDto(banners, categories, featured));
        });

        group.MapGet("/categories", async (AppDbContext db, CancellationToken ct) =>
        {
            var categories = await LoadCategoriesAsync(db, ct);
            return Results.Ok(categories);
        });

        group.MapGet("/products", async (
            string? categorySlug,
            string? subCategorySlug,
            string? search,
            string? sort,
            AppDbContext db,
            CancellationToken ct) =>
        {
            var query = db.Products
                .AsNoTracking()
                .Where(p => p.Status == "active")
                .Include(p => p.SubCategory)
                    .ThenInclude(sc => sc.Category)
                .Include(p => p.Translations)
                .Include(p => p.Images)
                .Include(p => p.Variants)
                    .ThenInclude(v => v.Inventories)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(categorySlug))
            {
                var catSlug = categorySlug.Trim().ToLowerInvariant();
                query = query.Where(p => p.SubCategory.Category.Slug == catSlug);
            }

            if (!string.IsNullOrWhiteSpace(subCategorySlug))
            {
                var subSlug = subCategorySlug.Trim().ToLowerInvariant();
                query = query.Where(p => p.SubCategory.Slug == subSlug);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(p =>
                    p.StyleCode.Contains(term) ||
                    (p.ColorName != null && p.ColorName.Contains(term)) ||
                    p.Translations.Any(t => t.Name.Contains(term)));
            }

            query = sort switch
            {
                "price_asc" => query.OrderBy(p => p.SalePrice ?? p.Price).ThenByDescending(p => p.ProductId),
                "price_desc" => query.OrderByDescending(p => p.SalePrice ?? p.Price).ThenByDescending(p => p.ProductId),
                _ => query.OrderByDescending(p => p.PublishedAt ?? DateTime.MinValue).ThenByDescending(p => p.ProductId)
            };

            var products = await query.ToListAsync(ct);
            return Results.Ok(products.Select(MapProductCard).ToList());
        });

        group.MapGet("/products/{slug}", async (string slug, AppDbContext db, CancellationToken ct) =>
        {
            var normalizedSlug = slug.Trim().ToLowerInvariant();

            var product = await db.Products
                .AsNoTracking()
                .Where(p => p.Slug == normalizedSlug && p.Status == "active")
                .Include(p => p.SubCategory)
                    .ThenInclude(sc => sc.Category)
                        .ThenInclude(c => c.Translations)
                .Include(p => p.Translations)
                .Include(p => p.Images)
                .Include(p => p.Variants)
                    .ThenInclude(v => v.Size)
                .Include(p => p.Variants)
                    .ThenInclude(v => v.Inventories)
                .FirstOrDefaultAsync(ct);

            if (product is null)
            {
                return Results.NotFound(new { message = "Không tìm thấy sản phẩm." });
            }

            var siblingColors = await db.Products
                .AsNoTracking()
                .Where(p => p.StyleCode == product.StyleCode && p.Status == "active")
                .Include(p => p.Images)
                .OrderBy(p => p.ProductId)
                .ToListAsync(ct);

            var vi = product.Translations.FirstOrDefault(t => t.Lang == "vi");
            var en = product.Translations.FirstOrDefault(t => t.Lang == "en");
            var catVi = product.SubCategory.Category.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name
                ?? product.SubCategory.Category.Slug;

            var detail = new StorefrontProductDetailDto(
                product.ProductId,
                product.StyleCode,
                product.Slug,
                product.ColorName,
                product.Price,
                product.SalePrice,
                vi?.Name ?? product.Slug,
                vi?.Description,
                en?.Name ?? product.Slug,
                en?.Description,
                product.SubCategory.Category.Slug,
                catVi,
                product.SubCategory.Slug,
                product.SubCategory.NameVi,
                product.Images
                    .OrderBy(i => i.SortOrder)
                    .ThenBy(i => i.ImageId)
                    .Select(i => i.Url)
                    .ToList(),
                siblingColors.Select(c => new StorefrontColorOptionDto(
                    c.ProductId,
                    c.Slug,
                    c.ColorName,
                    c.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).FirstOrDefault())).ToList(),
                product.Variants
                    .OrderBy(v => v.Size.SortOrder)
                    .ThenBy(v => v.VariantId)
                    .Select(v => new StorefrontSizeOptionDto(
                        v.VariantId,
                        v.SizeId,
                        v.Size.Code,
                        v.Sku,
                        v.Inventories.Sum(i => Math.Max(0, i.OnHand - i.Reserved))))
                    .ToList());

            return Results.Ok(detail);
        });

        return app;
    }

    private static async Task<IReadOnlyList<StorefrontCategoryDto>> LoadCategoriesAsync(AppDbContext db, CancellationToken ct)
    {
        var categories = await db.Categories
            .AsNoTracking()
            .Include(c => c.Translations)
            .Include(c => c.SubCategories)
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.CategoryId)
            .ToListAsync(ct);

        return categories.Select(c => new StorefrontCategoryDto(
            c.CategoryId,
            c.Slug,
            c.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? c.Slug,
            c.Translations.FirstOrDefault(t => t.Lang == "en")?.Name ?? c.Slug,
            c.SubCategories
                .OrderBy(sc => sc.SortOrder)
                .ThenBy(sc => sc.SubCategoryId)
                .Select(sc => new StorefrontSubCategoryDto(sc.SubCategoryId, sc.Slug, sc.NameVi, sc.NameEn))
                .ToList())).ToList();
    }

    private static StorefrontProductCardDto MapProductCard(Entities.Product p)
    {
        var orderedImages = p.Images.OrderBy(i => i.SortOrder).ThenBy(i => i.ImageId).ToList();
        var primaryImage = orderedImages.FirstOrDefault()?.Url;
        var hoverImage = orderedImages.Skip(1).FirstOrDefault()?.Url;

        return new StorefrontProductCardDto(
            p.ProductId,
            p.StyleCode,
            p.Slug,
            p.ColorName,
            p.Price,
            p.SalePrice,
            p.Translations.FirstOrDefault(t => t.Lang == "vi")?.Name ?? p.Slug,
            p.Translations.FirstOrDefault(t => t.Lang == "en")?.Name ?? p.Slug,
            p.SubCategory.Category.Slug,
            p.SubCategory.Slug,
            p.SubCategory.NameVi,
            primaryImage,
            hoverImage,
            p.Variants.SelectMany(v => v.Inventories).Sum(i => Math.Max(0, i.OnHand - i.Reserved)));
    }
}
