export interface Empreendimento {
    id?: number;
    nome: string;
    cnpj: string;
    endereco: string;
    ativo: boolean;
    dataCriacao?: string;
}