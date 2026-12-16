using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmployeeOnboarding.API.Migrations
{
    /// <inheritdoc />
    public partial class AddResumeAndATSFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ATSFeedback",
                table: "RegistrationRequests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "ATSScore",
                table: "RegistrationRequests",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ParsedExperience",
                table: "RegistrationRequests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "ParsedSkills",
                table: "RegistrationRequests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<byte[]>(
                name: "ResumeData",
                table: "RegistrationRequests",
                type: "longblob",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ResumeFileName",
                table: "RegistrationRequests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<long>(
                name: "ResumeFileSize",
                table: "RegistrationRequests",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ResumeFileType",
                table: "RegistrationRequests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ATSFeedback",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ATSScore",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ParsedExperience",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ParsedSkills",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ResumeData",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ResumeFileName",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ResumeFileSize",
                table: "RegistrationRequests");

            migrationBuilder.DropColumn(
                name: "ResumeFileType",
                table: "RegistrationRequests");
        }
    }
}
