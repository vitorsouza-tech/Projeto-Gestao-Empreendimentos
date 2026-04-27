import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router'; 
import { EmpreendimentoService } from './services/empreendimento.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet], 
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  constructor(private service: EmpreendimentoService) {}

  // Essa função é obrigatória porque usamos o "implements OnInit" ali em cima
  ngOnInit(): void {
    console.log('AppComponent iniciado e pronto para carregar as rotas.');
  }
}