import { MOODLE_URL, TOKEN, ws, ETAPAS } from "../config";
import { RespostaMoodleNotas, NotaProcessada, ItemNotaProcessado } from "../types";
import { getIdDisciplinaPeloShortname } from "./curso";
import { getAlunosPorCampoMultiplos } from "./usuario";

export async function getNotasAlunosPorIdDisciplina(idDisciplina: number) {
  const url = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.getGrades}&moodlewsrestformat=json&courseid=${idDisciplina}`;
  const res = await fetch(url);
  const data = await res.json() as RespostaMoodleNotas;
  return data.usergrades || [];
}

export async function getNotasPorDisciplina(shortname: string) {
  const idDisciplina = await getIdDisciplinaPeloShortname(shortname);
  if (!idDisciplina) throw new Error(`Disciplina com shortname "${shortname}" não encontrada`);

  const notasDosAlunos = await getNotasAlunosPorIdDisciplina(idDisciplina);

  const idsDosAlunos = Array.from(new Set(notasDosAlunos.map(ug => ug.userid)));

  const alunos = await getAlunosPorCampoMultiplos('id', idsDosAlunos);

  const mapaDeAlunos = new Map<number, string>(alunos.map(aluno => [aluno.id, aluno.username]));

  return notasDosAlunos.map((ug): NotaProcessada => ({
    matricula: mapaDeAlunos.get(ug.userid) || ug.userfullname || null,
    notas: (ug.gradeitems || [])
      .filter(item =>
        ETAPAS.includes(item.itemname?.toLowerCase() || ''))
      .map((item): ItemNotaProcessado => ({
        etapa: item.itemname,
        nota: item.graderaw,
      })),
  }));
}
