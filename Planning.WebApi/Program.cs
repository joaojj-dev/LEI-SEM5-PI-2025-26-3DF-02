using Planning.WebApi.Algorithms;
using Planning.WebApi.HttpClients;
using Planning.WebApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// Configure Swagger/OpenAPI for API documentation
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "Planning API",
        Version = "v1",
        Description = "A dedicated back-end module that provides planning and scheduling algorithms through a REST-based API. " +
                      "This module consumes information from existing back-end modules to compute operational plans dynamically " +
                      "without persisting data.",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact
        {
            Name = "Absantee Team",
            Email = "team@absantee.com"
        }
    });
    
    // Enable XML comments for better API documentation
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        options.IncludeXmlComments(xmlPath);
    }
});

// Read external API base URLs from configuration/environment with sensible defaults
var staffApiBase = builder.Configuration["ExternalApis:StaffApi"] ??
                   (builder.Environment.IsDevelopment() ? "http://localhost:5005/api/staff/" : "http://backend:80/api/staff/");
var resourceApiBase = builder.Configuration["ExternalApis:ResourceApi"] ??
                      (builder.Environment.IsDevelopment() ? "http://localhost:5005/api/physicalresource/" : "http://backend:80/api/physicalresource/");

// Configure HttpClients to consume backend endpoints
builder.Services.AddHttpClient<IStaffApiClient, StaffApiClient>(client =>
{
    client.BaseAddress = new Uri(staffApiBase);
    client.Timeout = TimeSpan.FromSeconds(30);
});
builder.Services.AddHttpClient<IResourceApiClient, ResourceApiClient>(client =>
{
    client.BaseAddress = new Uri(resourceApiBase);
    client.Timeout = TimeSpan.FromSeconds(30);
});

// Configure HttpClient for PlanningService
builder.Services.AddHttpClient<IPlanningService, PlanningService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(60);
});

// Register application services
builder.Services.AddScoped<ISchedulingAlgorithm, SchedulingAlgorithm>();

// Add CORS if needed
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.WebHost.ConfigureKestrel(options =>
{
    //options.ListenLocalhost(5005);
    options.ListenLocalhost(80);
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Planning API v1");
        options.RoutePrefix = string.Empty; // Swagger UI na raiz
    });
}

//app.UseHttpsRedirection();
app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

app.Run();
