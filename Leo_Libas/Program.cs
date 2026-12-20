using Leo_Libas.Extensions;

Directory.CreateDirectory(Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"));

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services
.AddPresentation(builder.Configuration)
.AddInfrastructure(builder.Configuration);

var app = builder.Build();

const int angularPort = 4200;
if (builder.Environment.IsDevelopment())
{
    await builder.StartAngularIfNeeded(angularPort);
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

if (app.Environment.IsDevelopment())
{
    app.MapWhen(
        ctx => !ctx.Request.Path.StartsWithSegments("/api"),
        angular =>
        {
            angular.UseSpa(spa =>
            {
                spa.Options.SourcePath = "AdminApp";
                spa.UseProxyToSpaDevelopmentServer($"http://localhost:{angularPort}");
            });
        });
}

app.MapFallbackToFile("index.html");

app.Run();
