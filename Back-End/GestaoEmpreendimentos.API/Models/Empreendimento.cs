using System;
using System.ComponentModel.DataAnnotations;

namespace GestaoEmpreendimentos.API.Models
{
    public class Empreendimento
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MinLength(3)]
        public string Nome { get; set; } = string.Empty;

        [Required]
        public string CNPJ { get; set; } = string.Empty;

        public string Endereco { get; set; } = string.Empty;

        public bool Ativo { get; set; } = true;

        public DateTime DataCriacao { get; set; } = DateTime.Now;
    }
}