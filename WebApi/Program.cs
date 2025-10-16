using Microsoft.EntityFrameworkCore;

using Application.Services;
using Application.Services.VesselType;
using DataModel.Repository;
using DataModel.Mapper;
using Domain.Factory;
using Domain.IRepository;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

builder.Services.AddDbContext<AbsanteeContext>(opt =>
    // opt.UseInMemoryDatabase("AbsanteeList")
    // opt.UseSqlite("Data Source=AbsanteeDatabase.sqlite")
    opt.UseSqlite(Host.CreateApplicationBuilder().Configuration.GetConnectionString("AbsanteeDatabase"))
);

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IVesselTypeRepository, VesselTypeRepository>();


// ===============================
// 🔹 Colaborator Services
// ===============================
builder.Services.AddTransient<IColaboratorRepository, ColaboratorRepository>();
builder.Services.AddTransient<IColaboratorFactory, ColaboratorFactory>();
builder.Services.AddTransient<ColaboratorMapper>();
builder.Services.AddTransient<ColaboratorService>();

// ===============================
// 🔹 VesselType Services
// ===============================
builder.Services.AddTransient<IVesselTypeRepository, VesselTypeRepository>();
builder.Services.AddTransient<IVesselTypeFactory, VesselTypeFactory>();
builder.Services.AddTransient<IVesselTypeService, VesselTypeService>();

// ===============================
// 🔹 Dock Services
// ===============================
builder.Services.AddTransient<IDockRepository, DockRepository>();
builder.Services.AddTransient<IDockFactory, DockFactory>();
builder.Services.AddTransient<IDockService, DockService>();

// ===============================
// 🚢 Vessel Services (adicionados agora)
// ===============================
/*builder.Services.AddScoped<IVesselRepository, VesselRepository>();
builder.Services.AddScoped<IVesselFactory, VesselFactory>();
builder.Services.AddScoped<IVesselService, VesselService>();*/

// StorageArea services
builder.Services.AddTransient<IStorageAreaRepository, StorageAreaRepository>();
builder.Services.AddTransient<IStorageAreaService, StorageAreaService>();
builder.Services.AddScoped<IStorageAreaFactory, StorageAreaFactory>();
// ===============================
// 🔹 Representative Services
// ===============================
builder.Services.AddScoped<Application.Services.Representative.IRepresentativeService, Application.Services.Representative.RepresentativeService>();
builder.Services.AddScoped<Domain.IRepository.IRepresentativeRepository, DataModel.Repository.RepresentativeRepository>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();

public partial class Program { }
