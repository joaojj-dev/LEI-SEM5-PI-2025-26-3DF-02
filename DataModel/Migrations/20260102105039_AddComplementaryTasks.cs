using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class AddComplementaryTasks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ComplementaryTaskCategories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Code = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    DefaultDuration = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ComplementaryTaskCategories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ComplementaryTasks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    CategoryId = table.Column<int>(type: "integer", nullable: false),
                    VesselVisitId = table.Column<int>(type: "integer", nullable: false),
                    ResponsibleTeam = table.Column<string>(type: "text", nullable: false),
                    StartTime = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EndTime = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    IsSuspending = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ComplementaryTasks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ComplementaryTasks_ComplementaryTaskCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "ComplementaryTaskCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ComplementaryTasks_VesselVisitNotifications_VesselVisitId",
                        column: x => x.VesselVisitId,
                        principalTable: "VesselVisitNotifications",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PrivacyPolicies_IsArchived",
                table: "PrivacyPolicies",
                column: "IsArchived");

            migrationBuilder.CreateIndex(
                name: "IX_ComplementaryTasks_CategoryId",
                table: "ComplementaryTasks",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_ComplementaryTasks_VesselVisitId",
                table: "ComplementaryTasks",
                column: "VesselVisitId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ComplementaryTasks");

            migrationBuilder.DropTable(
                name: "ComplementaryTaskCategories");

            migrationBuilder.DropIndex(
                name: "IX_PrivacyPolicies_IsArchived",
                table: "PrivacyPolicies");
        }
    }
}
