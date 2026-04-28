import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpreendimentoService } from '../../services/empreendimento.service';
import { Empreendimento } from '../../empreendimento.model';

@Component({
  selector: 'app-listagem',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listagem.component.html',
  styleUrls: ['./listagem.component.css'] // Garanta que o CSS esteja vinculado aqui
})
export class ListagemComponent implements OnInit {
  listaEmpreendimentos: Empreendimento[] = [];
  listaFiltrada: Empreendimento[] = [];
  loading: boolean = true;
  termoBusca: string = '';

  constructor(
    private service: EmpreendimentoService,
    private cdr: ChangeDetectorRef 
  ) {}

  // Getters para os cards de resumo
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
    this.service.getEmpreendimentos().subscribe({
      next: (dados) => {
        this.listaEmpreendimentos = dados;
        this.aplicarFiltro();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro na API:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // A MÁGICA ESTÁ AQUI: Recriamos a lista do zero para o Angular perceber
  aplicarFiltro() {
    const termo = this.termoBusca?.toLowerCase() || '';
    
    // Filtramos e atribuímos o resultado a uma NOVA listaFiltrada
    const novaLista = this.listaEmpreendimentos.filter(emp => {
      const nome = (emp.nome || (emp as any).Nome || '').toLowerCase();
      return nome.includes(termo);
    });

    // O pulo do gato: o Angular só "acorda" se você der um novo array completo pra ele
    this.listaFiltrada = [...novaLista]; 
    this.cdr.detectChanges();
  }

  aoDigitar(event: any) {
    this.termoBusca = event.target.value;
    this.aplicarFiltro();
  }

  alterarStatus(emp: Empreendimento) {
    const id = emp.id || (emp as any).Id; 
    
    if (confirm(`Deseja realmente alterar o status?`)) {
      this.service.inativar(id).subscribe({
        next: () => {
          // 1. Atualiza o status no objeto (muda na memória)
          if (emp.ativo !== undefined) emp.ativo = !emp.ativo;
          if ((emp as any).Ativo !== undefined) (emp as any).Ativo = !(emp as any).Ativo;

          // 2. Rodamos o filtro de novo. 
          // Como o aplicarFiltro() agora cria um NOVO array ([...novaLista]), 
          // a tabela vai atualizar NA HORA sem precisar de F5.
          this.aplicarFiltro(); 
          
          alert('Status atualizado com sucesso!');
        },
        error: (err) => alert('Erro ao comunicar com a API.')
      });
    }
  }
}