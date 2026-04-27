using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GestaoEmpreendimentos.API.Data;
using GestaoEmpreendimentos.API.Models;

namespace GestaoEmpreendimentos.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmpreendimentosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public EmpreendimentosController(AppDbContext context)
        {
            _context = context;
        }

        // --- DASHBOARD ---
        [HttpGet("dashboard/stats")]
        public async Task<ActionResult> GetDashboardStats()
        {
            var ativos = await _context.Empreendimentos.CountAsync(e => e.Ativo);
            var inativos = await _context.Empreendimentos.CountAsync(e => !e.Ativo);

            return Ok(new 
            { 
                totalAtivos = ativos, 
                totalInativos = inativos,
                percentualAtivos = ativos > 0 ? (double)ativos / (ativos + inativos) * 100 : 0
            });
        }

        // --- LISTAGEM GERAL ---
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Empreendimento>>> GetEmpreendimentos()
        {
            return await _context.Empreendimentos.ToListAsync();
        }

        // --- BUSCA POR ID  ---
        [HttpGet("{id}")]
        public async Task<ActionResult<Empreendimento>> GetEmpreendimento(int id)
        {
            var empreendimento = await _context.Empreendimentos.FindAsync(id);
            if (empreendimento == null) return NotFound();
            return empreendimento;
        }

        // --- CADASTRO (POST) ---
        [HttpPost]
        public async Task<ActionResult<Empreendimento>> PostEmpreendimento(Empreendimento empreendimento)
        {
            // REGRA: Não pode existir CNPJ duplicado
            var cnpjExiste = await _context.Empreendimentos
                .AnyAsync(e => e.CNPJ == empreendimento.CNPJ);

            if (cnpjExiste)
            {
                return BadRequest("Já existe um empreendimento cadastrado com este CNPJ.");
            }

            // REGRA: Todo empreendimento começa como Ativo e com data atual
            empreendimento.Ativo = true;
            empreendimento.DataCriacao = DateTime.Now;

            _context.Empreendimentos.Add(empreendimento);
            await _context.SaveChangesAsync();

            Console.WriteLine($"[LOG] {DateTime.Now}: Novo empreendimento cadastrado: {empreendimento.Nome}");

            return CreatedAtAction(nameof(GetEmpreendimento), new { id = empreendimento.Id }, empreendimento);
        }

        // --- EDIÇÃO (PUT) ---
        [HttpPut("{id}")]
        public async Task<IActionResult> PutEmpreendimento(int id, Empreendimento empreendimento)
        {
            if (id != empreendimento.Id) return BadRequest();

            var existente = await _context.Empreendimentos.AsNoTracking().FirstOrDefaultAsync(e => e.Id == id);
            if (existente == null) return NotFound();

            if (!existente.Ativo)
            {
                return BadRequest("Não é possível editar um empreendimento inativo.");
            }

            _context.Entry(empreendimento).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            Console.WriteLine($"[LOG] {DateTime.Now}: SUCESSO - Empreendimento ID {empreendimento.Id} atualizado.");
            return NoContent();
        }

        // --- INATIVAR (PATCH) ---
        [HttpPatch("{id}/inativar")]
        public async Task<IActionResult> Inativar(int id)
        {
            var empreendimento = await _context.Empreendimentos.FindAsync(id);
            if (empreendimento == null) return NotFound();

            empreendimento.Ativo = false;
            await _context.SaveChangesAsync();

            Console.WriteLine($"[LOG] {DateTime.Now}: STATUS - ID: {id} foi INATIVADO.");

            return Ok(new { mensagem = "Empreendimento inativado com sucesso!" });
        }
    }
}