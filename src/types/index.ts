export type MoodleDisciplina = {
  id: number;
  shortname: string;
  [key: string]: any; 
}

export type RespostaMoodleDisciplina = {
  courses: MoodleDisciplina[];
}

export type MoodleAluno = {
  id: number;
  username: string;
  userfullname?: string; 
  [key:string]: any; 
}

export type RespostaMoodleAluno = MoodleAluno[];

export type MoodleItemNota = {
  itemname: string | null; 
  graderaw: number | null; 
  [key: string]: any; 
}

export type MoodleNotaAluno = {
  courseid: number; 
  userid: number; 
  userfullname: string; 
  gradeitems: MoodleItemNota[]; 
}

export type RespostaMoodleNotas = {
  usergrades: MoodleNotaAluno[]; 
}

export type RespostaMoodleErro = {
  exception: string; 
  errorcode: string; 
  message: string; 
}


export type RespostaMoodleMatricula = null | [] | RespostaMoodleErro;


export type PayloadRemoverAlunos = {
  shortnameDisciplina: string;
  matriculas: string[];
  cargoId: number;
}

export interface ItemNotaProcessado {
  etapa: string | null;
  nota: number | null;
}


export interface NotaProcessada {
  matricula: string | null;
  notas: ItemNotaProcessado[];
}
