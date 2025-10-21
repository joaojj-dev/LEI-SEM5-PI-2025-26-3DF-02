using Application.IService;
using Application.Service;
using Microsoft.EntityFrameworkCore;
using Application.Services;
using Application.Services.Organization;
using Application.Services.Representative;
using Application.Services.Staff;
using Application.Services.StorageArea;
using Application.Services.VesselType;
using Application.Services.PhysicalResource;
using DataModel.Repository;
using DataModel.Mapper;
using Domain.Factory;
using Domain.IRepository;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddDbContext<AbsanteeContext>(opt =>
    opt.UseSqlite(builder.Configuration.GetConnectionString("AbsanteeDatabase"))
);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddScoped<IVesselTypeRepository, VesselTypeRepository>();

// ===============================
// 🔹 Colaborator Services
// ===============================
builder.Services.AddScoped<IColaboratorRepository, ColaboratorRepository>();
builder.Services.AddTransient<IColaboratorFactory, ColaboratorFactory>();
builder.Services.AddTransient<ColaboratorMapper>();
builder.Services.AddScoped<ColaboratorService>();

// ===============================
// 🔹 VesselType Services
// ===============================
builder.Services.AddScoped<IVesselTypeFactory, VesselTypeFactory>();
builder.Services.AddScoped<IVesselTypeService, VesselTypeService>();

// ===============================
// 🔹 Dock Services
// ===============================
builder.Services.AddScoped<IDockRepository, DockRepository>();
builder.Services.AddTransient<IDockFactory, DockFactory>();
builder.Services.AddScoped<IDockService, DockService>();

// ===============================
// 🔹 Vessel Services
// ===============================
builder.Services.AddScoped<IVesselRepository, VesselRepository>();
builder.Services.AddScoped<IVesselFactory, VesselFactory>();
builder.Services.AddScoped<IVesselService, VesselService>();

// ===============================
// 🔹 StorageArea Services
// ===============================
builder.Services.AddScoped<IStorageAreaRepository, StorageAreaRepository>();
builder.Services.AddScoped<IStorageAreaService, StorageAreaService>();
builder.Services.AddTransient<IStorageAreaFactory, StorageAreaFactory>();

// ===============================
// 🔹 Representative Services
// ===============================
builder.Services.AddScoped<IRepresentativeService, RepresentativeService>();
builder.Services.AddScoped<IRepresentativeRepository, RepresentativeRepository>();
builder.Services.AddScoped<IOrganizationRepository, OrganizationRepository>();
builder.Services.AddScoped<IOrganizationService, OrganizationService>();

// ===============================
// 🔹 Staff Services
// ===============================
builder.Services.AddScoped<IStaffService, StaffService>();
builder.Services.AddScoped<IStaffRepository, StaffRepository>();
builder.Services.AddTransient<IStaffFactory, StaffFactory>();

builder.Services.AddScoped<IVesselVisitNotificationRepository, VesselVisitNotificationRepository>();
builder.Services.AddScoped<IVesselVisitNotificationService, VesselVisitNotificationService>();
builder.Services.AddTransient<IVesselVisitNotificationFactory, VesselVisitNotificationFactory>();

// Register Qualification dependencies
builder.Services.AddScoped<Domain.IRepository.IQualificationRepository, DataModel.Repository.QualificationRepository>();
builder.Services.AddTransient<Domain.Factory.IQualificationFactory, Domain.Factory.QualificationFactory>();
builder.Services.AddScoped<Application.Services.Qualification.IQualificationService, Application.Services.Qualification.QualificationService>();

// ===============================
// 🔹 PhysicalResource Services
// ===============================
builder.Services.AddScoped<IPhysicalResourceRepository, PhysicalResourceRepository>();
builder.Services.AddTransient<Domain.Factory.IPhysicalResourceFactory, Domain.Factory.PhysicalResourceFactory>();
builder.Services.AddTransient<Application.Mappers.PhysicalResourceMapper>();
builder.Services.AddScoped<IPhysicalResourceService, PhysicalResourceService>();

var app = builder.Build();

// Apply migrations automatically on startup (optional, useful for dev)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
    db.Database.Migrate();
}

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
