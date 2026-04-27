import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Empreendimento } from '../empreendimento.model';

@Injectable({
  providedIn: 'root'
})
export class EmpreendimentoService {
  private apiUrl = 'http://localhost:5198/api/Empreendimentos';

  constructor(private http: HttpClient) { }

  getEmpreendimentos(): Observable<Empreendimento[]> {
    return this.http.get<Empreendimento[]>(this.apiUrl);
  }

  // PATCH para /id/inativar
  inativar(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/inativar`, {});
  }
}