using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using QuestPDF.Markdown;
using PdfGenerator.Api.Models;

namespace PdfGenerator.Api.Services;

public interface IPdfDocumentService
{
    byte[] GeneratePdf(GeneratePdfRequest request);
}

public class PdfDocumentService : IPdfDocumentService
{
    public byte[] GeneratePdf(GeneratePdfRequest request) =>
        Document.Create(c => c.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(2, Unit.Centimetre);
            page.DefaultTextStyle(x => x.FontSize(12));

            page.Header()
                .Text(request.Title)
                .SemiBold().FontSize(20).FontColor(Colors.Blue.Medium);

            page.Content()
                .PaddingVertical(1, Unit.Centimetre)
                .Markdown(request.Content);

            page.Footer()
                .AlignCenter()
                .Text(txt =>
                {
                    txt.Span("Page ");
                    txt.CurrentPageNumber();
                    txt.Span(" of ");
                    txt.TotalPages();
                });
        }))
        .GeneratePdf();
}
