import { MOODLE_URL, TOKEN, ws } from "../config";
import { RespostaMoodleMatricula, PayloadRemoverAlunos } from "../types";
import { getIdDisciplinaPeloShortname } from "./curso";
import { getAlunoPorMatricula, getAlunosPorMatriculas } from "./usuario";

export async function addAlunoNaDisciplinaPorMatricula(shortnameDisciplina: string, matricula: string, cargoId: number = 5) {
  const idDisciplina = await getIdDisciplinaPeloShortname(shortnameDisciplina);
  if (!idDisciplina) throw new Error(`Disciplina com shortname "${shortnameDisciplina}" não encontrada`);

  const aluno = await getAlunoPorMatricula(matricula);
  if (!aluno) throw new Error(`Aluno com username "${matricula}" não encontrado`);


  const urlMatricula = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.enrolUser}&moodlewsrestformat=json`;

  const body = new URLSearchParams({
    'enrolments[0][roleid]': cargoId.toString(),
    'enrolments[0][userid]': aluno.id.toString(),
    'enrolments[0][courseid]': idDisciplina.toString(),
  });

  const res = await fetch(urlMatricula, { method: 'POST', body });
  const data = await res.json() as RespostaMoodleMatricula;

  if (data && 'exception' in data) {
    throw new Error(`Erro ao matricular: ${data.message}`);
  }

  return true;
}

export async function addAlunosNaDisciplina(shortnameDisciplina: string, matriculas: string[], cargoId: number = 5) {
  const idDisciplina = await getIdDisciplinaPeloShortname(shortnameDisciplina);
  if (!idDisciplina) throw new Error(`Disciplina com shortname "${shortnameDisciplina}" não encontrada`);

  const alunos = await getAlunosPorMatriculas(matriculas);
  if (!alunos.length) throw new Error(`Nenhum dos usernames informados foi encontrado`);

  const body = new URLSearchParams();
  alunos.forEach((aluno, i) => {
    body.append(`enrolments[${i}][roleid]`, cargoId.toString());
    body.append(`enrolments[${i}][userid]`, aluno.id.toString());
    body.append(`enrolments[${i}][courseid]`, idDisciplina.toString());
  });

  const urlMatricula = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.enrolUser}&moodlewsrestformat=json`;
  const res = await fetch(urlMatricula, { method: 'POST', body });
  const data = await res.json() as RespostaMoodleMatricula;

  if (data && 'exception' in data) {
    throw new Error(`Erro ao matricular: ${data.message}`);
  }

  return alunos.map(u => u.username);
}

/** Remove alunos de uma disciplina pelo shortname e matriculas */
export async function removeAlunos({ shortnameDisciplina, matriculas, cargoId }: PayloadRemoverAlunos) {
  const idDisciplina = await getIdDisciplinaPeloShortname(shortnameDisciplina);
  if (!idDisciplina) throw new Error(`Disciplina com shortname "${shortnameDisciplina}" não encontrada.`);

  const alunos = await getAlunosPorMatriculas(matriculas);
  if (!alunos.length) throw new Error(`Nenhum aluno encontrado para: ${matriculas.join(", ")}`);

  const body = new URLSearchParams();
  alunos.forEach((aluno, i) => {
    body.append(`enrolments[${i}][roleid]`, cargoId.toString());
    body.append(`enrolments[${i}][userid]`, aluno.id.toString());
    body.append(`enrolments[${i}][courseid]`, idDisciplina.toString());
  });

  const urlRemocao = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.unenrolUser}&moodlewsrestformat=json`;
  const res = await fetch(urlRemocao, { method: "POST", body });
  const data = await res.json();

  if (data?.exception) throw new Error(`Erro ao remover alunos: ${data.message}`);

  return alunos.map((u) => u.username);
}
