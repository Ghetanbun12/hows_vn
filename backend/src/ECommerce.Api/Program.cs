using ECommerce.Api.Contracts;
using ECommerce.Api.Data;
using ECommerce.Api.Endpoints;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

LoadDotEnv();

var builder = WebApplication.CreateBuilder(args);

var beHost = builder.Configuration["BE_HOST"] ?? "localhost";
var bePort = builder.Configuration["BE_PORT"] ?? "5234";
var beUrl = NormalizeUrl(builder.Configuration["BE_URL"], beHost, bePort);
builder.WebHost.UseUrls(beUrl);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Missing connection string 'DefaultConnection'. Set ConnectionStrings__DefaultConnection.");
}

var feHost = builder.Configuration["FE_HOST"] ?? "localhost";
var fePort = builder.Configuration["FE_PORT"] ?? "5173";
var feUrlRaw = builder.Configuration["FE_URL"];
var allowedOrigins = string.IsNullOrWhiteSpace(feUrlRaw)
    ? [NormalizeUrl(null, feHost, fePort)]
    : feUrlRaw
        .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(origin => NormalizeUrl(origin, feHost, fePort))
        .ToArray();

var configuredUploadDir = builder.Configuration["UPLOAD_DIR"];
var uploadRootPath = string.IsNullOrWhiteSpace(configuredUploadDir)
    ? Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "uploads")
    : Path.IsPathRooted(configuredUploadDir)
        ? configuredUploadDir
        : Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, configuredUploadDir));

Directory.CreateDirectory(uploadRootPath);

builder.Services.AddSingleton(new UploadStorageOptions(
    uploadRootPath,
    builder.Configuration["PUBLIC_BASE_URL"]));

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod());
});
builder.Services.AddHealthChecks();

var app = builder.Build();

app.UseStaticFiles();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadRootPath),
    RequestPath = "/uploads"
});
app.UseCors("Frontend");
app.MapHealthChecks("/health");
app.MapStorefrontEndpoints();
app.MapAdminCatalogEndpoints();
app.MapAdminInventoryEndpoints();

app.Run();

static void LoadDotEnv()
{
    var dir = new DirectoryInfo(Directory.GetCurrentDirectory());
    string? envFile = null;

    for (var i = 0; i < 6 && dir is not null; i++, dir = dir.Parent)
    {
        var candidate = Path.Combine(dir.FullName, ".env");
        if (File.Exists(candidate))
        {
            envFile = candidate;
            break;
        }
    }

    if (envFile is null)
    {
        return;
    }

    foreach (var rawLine in File.ReadAllLines(envFile))
    {
        var line = rawLine.Trim();
        if (line.Length == 0 || line.StartsWith('#'))
        {
            continue;
        }

        var separatorIndex = line.IndexOf('=');
        if (separatorIndex <= 0)
        {
            continue;
        }

        var key = line[..separatorIndex].Trim();
        var value = line[(separatorIndex + 1)..].Trim().Trim('"').Trim('\'');

        if (Environment.GetEnvironmentVariable(key) is null)
        {
            Environment.SetEnvironmentVariable(key, value);
        }
    }
}

static string NormalizeUrl(string? rawUrl, string fallbackHost, string fallbackPort)
{
    if (string.IsNullOrWhiteSpace(rawUrl))
    {
        return $"http://{fallbackHost}:{fallbackPort}";
    }

    var trimmed = rawUrl.Trim().TrimEnd('/');
    var withScheme = trimmed.Contains("://", StringComparison.Ordinal)
        ? trimmed
        : $"http://{trimmed}";

    if (Uri.TryCreate(withScheme, UriKind.Absolute, out var uri) && uri.IsDefaultPort && !string.IsNullOrWhiteSpace(fallbackPort))
    {
        return $"{uri.Scheme}://{uri.Host}:{fallbackPort}{uri.AbsolutePath.TrimEnd('/')}";
    }

    return withScheme;
}
