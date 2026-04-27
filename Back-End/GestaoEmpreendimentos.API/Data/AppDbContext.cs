using Microsoft.EntityFrameworkCore;
using GestaoEmpreendimentos.API.Models;

namespace GestaoEmpreendimentos.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Empreendimento> Empreendimentos { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            modelBuilder.Entity<Empreendimento>()
                .HasIndex(e => e.CNPJ)
                .IsUnique();
        }
    }
}