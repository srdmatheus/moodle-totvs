import { MOODLE_URL, TOKEN, ws } from "../config";
import { RespostaMoodleAluno } from "../types";

export async function getAlunoPorMatricula(matricula: string) {
  const url = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.getUsersByField}&moodlewsrestformat=json&field=username&values[0]=${encodeURIComponent(matricula)}`;
  const res = await fetch(url);
  const data = await res.json() as RespostaMoodleAluno;
  return data?.[0] || null;
}

export async function getAlunosPorCampoMultiplos(campo: string, valores: (string | number)[]) {
  if (!Array.isArray(valores) || valores.length === 0) return [];
  const base = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.getUsersByField}&moodlewsrestformat=json&field=${encodeURIComponent(campo)}`;

  const params = valores.map((v, i) => `&values[${i}]=${encodeURIComponent(String(v))}`).join('');
  const url = base + params;
  const res = await fetch(url);
  const data = await res.json() as RespostaMoodleAluno;
  return data || [];
}

export async function getAlunosPorMatriculas(matriculas: string[]) {
  if (!Array.isArray(matriculas) || matriculas.length === 0) return [];
  const base = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.getUsersByField}&moodlewsrestformat=json&field=username`;
  const params = matriculas.map((u, i) => `&values[${i}]=${encodeURIComponent(u)}`).join('');
  const res = await fetch(base + params);
  const data = await res.json() as RespostaMoodleAluno;
  return data || [];
}
