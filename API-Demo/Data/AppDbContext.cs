using Microsoft.EntityFrameworkCore;
using API_Demo.Models;

namespace API_Demo.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> opts) : base(opts) { }

        public DbSet<Student> Students
        {
            get; set;
        }
    }
}

// Run the following command to create the database:
// 1-  Add-Migration InitialCreate -o Data\Migrations
// 2-  Update-Database
