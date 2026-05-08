using Microsoft.AspNetCore.Mvc;
using PdfGenerator.Api.Models;
using PdfGenerator.Api.Services;

namespace PdfGenerator.Api.Controllers;

[ApiController]
[Route("api/pdf")]
public class PdfController(IPdfDocumentService pdfService) : ControllerBase
{
    [HttpPost("generate")]
    [Produces("application/pdf")]
    [ProducesResponseType(typeof(FileResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult Generate([FromBody] GeneratePdfRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Content))
            return BadRequest("Title and Content are required.");

        return File(pdfService.GeneratePdf(request), "application/pdf", "document.pdf");
    }
}
