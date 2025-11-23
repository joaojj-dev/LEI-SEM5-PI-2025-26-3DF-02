using Planning.WebApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// Add HttpContextAccessor to allow services to read incoming request headers (Authorization forwarding)
builder.Services.AddHttpContextAccessor();

// Configure Swagger/OpenAPI for API documentation
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "Planning API",
        Version = "v1",
        Description = "Planning and scheduling module with Prolog integration",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact
        {
            Name = "Absantee Team",
            Email = "team@absantee.com"
        }
    });

    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        options.IncludeXmlComments(xmlPath);
    }
});

// Configure HttpClient for PlanningService (comunicação com backends externos + Prolog)
builder.Services.AddHttpClient<IPlanningService, PlanningService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(60);
});

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// REMOVIDO: builder.WebHost.ConfigureKestrel(...) - Deixar Docker gerir portas

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Planning API v1");
        options.RoutePrefix = string.Empty;
    });
}

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

app.Run();