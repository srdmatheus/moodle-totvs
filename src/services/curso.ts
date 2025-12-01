import { MOODLE_URL, TOKEN, ws } from "../config";
import { RespostaMoodleDisciplina } from "../types"; 

export async function getIdDisciplinaPeloShortname(shortname: string) {
  const url = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=${ws.getCourseByShortname}&moodlewsrestformat=json&field=shortname&value=${encodeURIComponent(shortname)}`;
  const res = await fetch(url);
  const data = await res.json() as RespostaMoodleDisciplina;
  return data.courses?.[0]?.id || null;
}

export async function duplicaDisciplina(idDisciplinaOrigem: string, idDisciplinaNovo: string) {
  const urlGet = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=core_course_get_courses_by_field&moodlewsrestformat=json&field=shortname&value=${encodeURIComponent(idDisciplinaOrigem)}`;
  const resGet = await fetch(urlGet);
  const dataGet = await resGet.json();

  if (!dataGet.courses || dataGet.courses.length === 0) {
    throw new Error(`Curso com shortname "${idDisciplinaOrigem}" não encontrado`);
  }

  const original = dataGet.courses[0];

  const newFullname = `${original.fullname} (Cópia)`;
  const categoryId = original.categoryid;

  const urlDup = `${MOODLE_URL}?wstoken=${TOKEN}&wsfunction=core_course_duplicate_course&moodlewsrestformat=json`;

  const body = new URLSearchParams({
    courseid: original.id.toString(),
    fullname: newFullname,
    shortname: idDisciplinaNovo,
    categoryid: categoryId.toString(),
    visible: "1",
  });


  const resDup = await fetch(urlDup, { method: "POST", body });
  const dataDup = await resDup.json();

  if (dataDup?.exception) {
    throw new Error(`Erro ao duplicar curso: ${dataDup.message}`);
  }

  return dataDup;
}
