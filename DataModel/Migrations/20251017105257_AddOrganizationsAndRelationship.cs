using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class AddOrganizationsAndRelationship : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Vessels");

            // DELETAR todos os registros existentes de Representative para evitar problemas de FK
            migrationBuilder.Sql("DELETE FROM Representative;");

            migrationBuilder.AddColumn<long>(
                name: "OrganizationId",
                table: "Representative",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.CreateTable(
                name: "Organizations",
                columns: table => new
                {
                    Id = table.Column<long>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    LegalName = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    AlternateName = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    TaxNumber = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    IdSao = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Organizations", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Representative_CitizenId",
                table: "Representative",
                column: "CitizenId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Representative_Email",
                table: "Representative",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Representative_Name",
                table: "Representative",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Representative_OrganizationId",
                table: "Representative",
                column: "OrganizationId");

            migrationBuilder.CreateIndex(
                name: "IX_Organizations_IdSao",
                table: "Organizations",
                column: "IdSao",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Organizations_TaxNumber",
                table: "Organizations",
                column: "TaxNumber",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Representative_Organizations_OrganizationId",
                table: "Representative",
                column: "OrganizationId",
                principalTable: "Organizations",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Representative_Organizations_OrganizationId",
                table: "Representative");

            migrationBuilder.DropTable(
                name: "Organizations");

            migrationBuilder.DropIndex(
                name: "IX_Representative_CitizenId",
                table: "Representative");

            migrationBuilder.DropIndex(
                name: "IX_Representative_Email",
                table: "Representative");

            migrationBuilder.DropIndex(
                name: "IX_Representative_Name",
                table: "Representative");

            migrationBuilder.DropIndex(
                name: "IX_Representative_OrganizationId",
                table: "Representative");

            migrationBuilder.DropColumn(
                name: "OrganizationId",
                table: "Representative");

            migrationBuilder.CreateTable(
                name: "Vessels",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    VesselTypeId = table.Column<int>(type: "INTEGER", nullable: false),
                    ImoNumber = table.Column<string>(type: "TEXT", nullable: false),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Operator = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Vessels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Vessels_VesselTypes_VesselTypeId",
                        column: x => x.VesselTypeId,
                        principalTable: "VesselTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Vessels_VesselTypeId",
                table: "Vessels",
                column: "VesselTypeId");
        }
    }
}
