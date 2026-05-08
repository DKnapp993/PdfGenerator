using QuestPDF.Infrastructure;
using PdfGenerator.Api.Services;
using Scalar.AspNetCore;

// Must be called before any PDF generation
QuestPDF.Settings.License = LicenseType.Community;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddScoped<IPdfDocumentService, PdfDocumentService>();
builder.Services.AddOpenApi();

var app = builder.Build();

app.MapOpenApi();               // /openapi/v1.json
app.MapScalarApiReference();    // /scalar/v1

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok("healthy"));
app.MapControllers();
app.MapFallbackToFile("index.html");

app.Run();
