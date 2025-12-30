using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataModel.Migrations
{
    /// <inheritdoc />
    public partial class AddPolicyPdf : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PdfContentType",
                table: "PrivacyPolicies",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<byte[]>(
                name: "PdfData",
                table: "PrivacyPolicies",
                type: "bytea",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PdfFileName",
                table: "PrivacyPolicies",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PdfContentType",
                table: "PrivacyPolicies");

            migrationBuilder.DropColumn(
                name: "PdfData",
                table: "PrivacyPolicies");

            migrationBuilder.DropColumn(
                name: "PdfFileName",
                table: "PrivacyPolicies");
        }
    }
}
