import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // Adicionado ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { EmpreendimentoService } from '../../services/empreendimento.service';
import { Empreendimento } from '../../empreendimento.model';

@Component({
  selector: 'app-listagem',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listagem.component.html'
})
export class ListagemComponent implements OnInit {
  listaEmpreendimentos: Empreendimento[] = [];
  loading: boolean = true;
  termoBusca: string = '';

  // Injetamos o cdr para forçar a atualização da tela
  constructor(
    private service: EmpreendimentoService,
    private cdr: ChangeDetectorRef 
  ) {}

  get listaFiltrada() {
    if (!this.listaEmpreendimentos) return [];
    return this.listaEmpreendimentos.filter(emp => {
      const nome = emp.nome || (emp as any).Nome || '';
      return nome.toLowerCase().includes(this.termoBusca.toLowerCase());
    });
  }

  get totalAtivos() {
    return this.listaEmpreendimentos.filter(e => (e as any).ativo === true || (e as any).Ativo === true).length;
  }

  get totalInativos() {
    return this.listaEmpreendimentos.filter(e => (e as any).ativo === false || (e as any).Ativo === false).length;
  }

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados() {
    this.loading = true;
    console.log('Buscando dados na API...');

    this.service.getEmpreendimentos().subscribe({
      next: (dados) => {
        console.log('Dados recebidos:', dados);
        this.listaEmpreendimentos = dados;
        this.loading = false;
        this.cdr.detectChanges(); // FORÇA A TELA A ATUALIZAR
      },
      error: (err) => {
        console.error('Erro na API:', err);
        this.loading = false;
        this.cdr.detectChanges(); // FORÇA A TELA A ATUALIZAR MESMO NO ERRO
      }
    });
  }

  alterarStatus(emp: Empreendimento) {
    const id = emp.id || (emp as any).Id; // Pega o ID mesmo se for maiúsculo
    
    if (confirm(`Deseja realmente alterar o status?`)) {
      this.service.inativar(id).subscribe({
        next: () => {
          // Inverte o status localmente para refletir na tela
          if (emp.ativo !== undefined) emp.ativo = !emp.ativo;
          if ((emp as any).Ativo !== undefined) (emp as any).Ativo = !(emp as any).Ativo;

          this.listaEmpreendimentos = [...this.listaEmpreendimentos];
          this.cdr.detectChanges(); 
          alert('Status atualizado com sucesso!');
        },
        error: (err) => alert('Erro ao comunicar com a API.')
      });
    }
  }
}